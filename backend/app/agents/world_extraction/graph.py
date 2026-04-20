"""LangGraph World Extraction pipeline — Autonomous Multi-Agent System.

Pipeline trích xuất dữ liệu từ tiểu thuyết và trả về cho service layer.
Agent KHÔNG lưu Firestore — service nhận GraphOutputState và xử lý persistence.

Pipeline chạy hoàn toàn autonomous — KHÔNG có HITL interruption.

Graph architecture:
    START
      → supervisor_node          (Taxonomy Architect: detect lang, arc, quotas, categories)
      → fan_out_extractors()     (Send API: 5 parallel extractor nodes)
        ↘ npc_extractor          (NPCExtractorState → extracted_entities)
        ↘ location_extractor     (LocationExtractorState → extracted_entities)
        ↘ item_extractor         (ItemExtractorState → extracted_entities)
        ↘ martial_art_extractor  (MartialArtExtractorState → extracted_entities)
        ↘ rule_extractor         (RuleExtractorState → world_rules)
      → checker_node             (quota check, smart retry)
        ↩ [extractor nodes]      (fan-back chỉ tới nodes còn thiếu quota)
        ↘ event_agent            (Global Causal Graph — auto-gen events)
      → event_agent → END

Smart Retry:
    Checker KHÔNG route về supervisor khi retry.
    Thay vào đó, checker Send trực tiếp tới từng extractor node còn thiếu,
    kèm `already_extracted` để tránh duplicate extraction.

ARCHITECTURAL NOTE:
- NO Relationship Graph Agent — dynamic relationships (friend, enemy, lover)
  are time-dependent and handled by "Player Graph Init System" at runtime.
- Relation Seeds (immutable lore like family ties) stored as NPC attributes.
- "Extractor" naming: LangGraph agent nodes, phân biệt với Celery/Redis workers (phase sau).

GraphOutputState (cho service layer):
    - approved_entities: entities có confidence >= 0.7
    - needs_review: entities cần admin curate
    - world_rules: inject vào system prompt của agents
    - events: causal graph timeline
    - entity_registry: {ref_id: type} map
    - category_list: taxonomy categories
    - needs_review_count: int
"""
from __future__ import annotations
import logging

from langgraph.graph import StateGraph, START, END
from langgraph.types import Send
from langgraph.checkpoint.memory import InMemorySaver

# Sentinel: phân biệt checkpointer=None (Studio tự inject) vs default (InMemorySaver)
_USE_INMEMORY = object()

from app.agents.world_extraction.schemas.states import (
    GraphInputState,
    OverallState,
    GraphOutputState,
    NPCExtractorState,
    LocationExtractorState,
    ItemExtractorState,
    MartialArtExtractorState,
    RuleExtractorState,
)
from app.agents.world_extraction.nodes.supervisor import supervisor_node
from app.agents.world_extraction.nodes.extractors import (
    npc_extractor_node,
    location_extractor_node,
    item_extractor_node,
    martial_art_extractor_node,
    rule_extractor_node,
)
from app.agents.world_extraction.nodes.checker import checker_node
from app.agents.world_extraction.nodes.event import event_node

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Fan-out function — gửi ExtractorState tới 5 extractor nodes song song
# ---------------------------------------------------------------------------

def fan_out_extractors(state: OverallState) -> list[Send]:
    """Fan-out: 5 extractor nodes song song qua Send() API.

    - 4 entity extractors → ghi vào extracted_entities
    - 1 rule extractor    → ghi vào world_rules (tách biệt)

    already_extracted=[] ở lần đầu — chưa có gì để tránh duplicate.
    Khi checker retry, nó tự build Send với already_extracted đã điền.
    """
    quotas = state.get("quotas", {})
    entity_registry = state.get("entity_registry", {})

    sends: list[Send] = []

    # NPC
    npc_quota = quotas.get("npc", 0)
    if npc_quota > 0:
        sends.append(Send("npc_extractor", NPCExtractorState(
            target_novel=state["target_novel"],
            target_arc=state["target_arc"],
            input_language=state["input_language"],
            quota=npc_quota,
            entity_registry=entity_registry,
            already_extracted=[],
        )))
        logger.debug("Fan-out: npc_extractor quota=%d", npc_quota)

    # Location
    location_quota = quotas.get("location", 0)
    if location_quota > 0:
        sends.append(Send("location_extractor", LocationExtractorState(
            target_novel=state["target_novel"],
            target_arc=state["target_arc"],
            input_language=state["input_language"],
            quota=location_quota,
            entity_registry=entity_registry,
            already_extracted=[],
        )))
        logger.debug("Fan-out: location_extractor quota=%d", location_quota)

    # Item
    item_quota = quotas.get("item", 0)
    if item_quota > 0:
        sends.append(Send("item_extractor", ItemExtractorState(
            target_novel=state["target_novel"],
            target_arc=state["target_arc"],
            input_language=state["input_language"],
            quota=item_quota,
            entity_registry=entity_registry,
            already_extracted=[],
        )))
        logger.debug("Fan-out: item_extractor quota=%d", item_quota)

    # MartialArt
    martial_quota = quotas.get("martial_art", 0)
    if martial_quota > 0:
        sends.append(Send("martial_art_extractor", MartialArtExtractorState(
            target_novel=state["target_novel"],
            target_arc=state["target_arc"],
            input_language=state["input_language"],
            quota=martial_quota,
            entity_registry=entity_registry,
            already_extracted=[],
        )))
        logger.debug("Fan-out: martial_art_extractor quota=%d", martial_quota)

    # Rule
    rule_quota = quotas.get("rule", 0)
    if rule_quota > 0:
        sends.append(Send("rule_extractor", RuleExtractorState(
            target_novel=state["target_novel"],
            target_arc=state["target_arc"],
            input_language=state["input_language"],
            quota=rule_quota,
            entity_registry=entity_registry,
            already_extracted=[],
        )))
        logger.debug("Fan-out: rule_extractor quota=%d", rule_quota)

    return sends


# ---------------------------------------------------------------------------
# Build Graph
# ---------------------------------------------------------------------------

def build_extraction_graph(checkpointer=_USE_INMEMORY):
    """Build và compile World Extraction pipeline (autonomous).

    Flow:
        START → supervisor → fan_out_extractors → checker
          checker → [extractor nodes] (smart retry: chỉ nodes thiếu quota)
          checker → event_agent → END

    Không có Firestore upload node — service layer xử lý persistence
    sau khi nhận GraphOutputState từ graph.

    Returns:
        Compiled graph. Invoke với {"target_novel": "..."}.
        Kết quả là GraphOutputState.
    """
    builder = StateGraph(
        OverallState,
        input_schema=GraphInputState,
        output_schema=GraphOutputState,
    )

    # --- Nodes ---
    builder.add_node("supervisor", supervisor_node)
    builder.add_node("npc_extractor", npc_extractor_node)
    builder.add_node("location_extractor", location_extractor_node)
    builder.add_node("item_extractor", item_extractor_node)
    builder.add_node("martial_art_extractor", martial_art_extractor_node)
    builder.add_node("rule_extractor", rule_extractor_node)
    builder.add_node("checker", checker_node)
    builder.add_node("event_agent", event_node)

    # --- Edges ---
    builder.add_edge(START, "supervisor")

    # supervisor → fan_out → 5 extractor nodes (parallel Send)
    builder.add_conditional_edges(
        "supervisor",
        fan_out_extractors,
        ["npc_extractor", "location_extractor", "item_extractor",
         "martial_art_extractor", "rule_extractor"],
    )

    # Fan-in: tất cả extractor nodes → checker
    _extractor_nodes = [
        "npc_extractor",
        "location_extractor",
        "item_extractor",
        "martial_art_extractor",
        "rule_extractor",
    ]
    for node in _extractor_nodes:
        builder.add_edge(node, "checker")

    # checker → extractor nodes (smart retry via Command+Send) OR event_agent
    # Không cần add_conditional_edges — checker dùng Command để tự route

    # event_agent → END (graph hoàn thành, trả GraphOutputState)
    builder.add_edge("event_agent", END)

    # Studio/API mode: checkpointer=None → platform tự inject, không truyền custom
    # Dev/FastAPI mode: checkpointer=_USE_INMEMORY → tự tạo InMemorySaver
    if checkpointer is _USE_INMEMORY:
        checkpointer = InMemorySaver()

    compiled = builder.compile(checkpointer=checkpointer)
    logger.info("World Extraction graph compiled (autonomous, 5 extractor nodes, smart retry)")
    return compiled


# ---------------------------------------------------------------------------
# Singleton instance (dev)
# ---------------------------------------------------------------------------

_graph_instance = None


def get_extraction_graph():
    """Singleton graph instance cho dev."""
    global _graph_instance
    if _graph_instance is None:
        _graph_instance = build_extraction_graph()
    return _graph_instance
