"""Event Agent node — extract Global Causal Graph sử dụng Ref IDs.

Chạy SAU checker approve entities. Tự động generate causal events
xác định: điều gì xảy ra, ai liên quan, tại các thời điểm khác nhau.

ARCHITECTURAL NOTE:
- KHÔNG dùng relationship data — dynamic relationships chưa được tạo.
- Chỉ dùng entity_registry + approved_entities summaries để generate events.
- Dynamic relationship states (friend, enemy, lover) sẽ được suy luận
  từ Events bởi "Player Graph Init System" ở runtime.
"""
from __future__ import annotations
import logging

from langchain_core.messages import SystemMessage, HumanMessage
from slugify import slugify

from app.agents.world_extraction.llm import build_structured_llm
from app.agents.world_extraction.schemas.states import EventInputState
from app.agents.world_extraction.schemas.entities import EventDoc
from app.agents.world_extraction.schemas.outputs import EventListOutput
from app.agents.world_extraction.prompts import (
    EVENT_SYSTEM_PROMPT,
    EVENT_HUMAN_PROMPT,
    format_entity_registry,
    format_entities_summary,
)

logger = logging.getLogger(__name__)

# Singleton structured LLM cho event generation
_event_llm = build_structured_llm(EventListOutput)


async def event_node(state: EventInputState) -> dict:
    """Extract Global Causal Graph — sự kiện chính trong arc.

    Input (EventInputState — 5 fields):
        - target_novel, target_arc, input_language
        - approved_entities: entities đã pass checker
        - entity_registry: {ref_id: type} map

    Output:
        - events: list[EventDoc] (ghi vào OverallState qua append reducer)
    """
    target_novel = state["target_novel"]
    entity_registry = state["entity_registry"]
    approved_entities = state["approved_entities"]
    target_arc = state["target_arc"]
    input_language = state["input_language"]

    if not entity_registry:
        logger.warning("Event node: empty entity registry, skipping.")
        return {"events": []}

    arc_slug = slugify(target_arc, separator="_")
    registry_text = format_entity_registry(entity_registry)
    entities_summary = format_entities_summary(approved_entities)

    logger.info(
        "Event node: %d registry entries, %d approved entities",
        len(entity_registry), len(approved_entities)
    )

    human_content = EVENT_HUMAN_PROMPT.format(
        target_novel=target_novel,
        target_arc=target_arc,
        arc_slug=arc_slug,
        input_language=input_language,
        entity_registry_text=registry_text,
        approved_entities_summary=entities_summary,
    )

    try:
        result: EventListOutput = await _event_llm.ainvoke([
            SystemMessage(content=EVENT_SYSTEM_PROMPT),
            HumanMessage(content=human_content),
        ])
        raw_events = result.items  # list[EventDoc] — Pydantic objects
    except Exception as e:
        logger.warning("Event node LLM error: %s", e)
        return {"events": []}

    events: list[EventDoc] = []
    for event in raw_events:
        try:
            event_dict = event.model_dump()
            # Validate participants — chỉ giữ valid ref_ids
            event_dict["participants"] = [
                ref for ref in event_dict.get("participants", [])
                if ref in entity_registry
            ]
            # Auto-generate event_id nếu LLM không tuân thủ format
            if not event_dict.get("event_id"):
                name = event_dict.get("name", "unknown")
                event_dict["event_id"] = f"evt_{slugify(name, separator='_')}"

            events.append(EventDoc(**event_dict))
        except Exception as e:
            logger.warning("Event parse error: %s | data: %s", e, event)
            continue

    logger.info("Event node: extracted %d valid events", len(events))
    return {"events": events}
