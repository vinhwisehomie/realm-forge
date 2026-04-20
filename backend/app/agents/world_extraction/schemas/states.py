"""LangGraph state schemas cho World Extraction pipeline.

Multiple Schemas pattern: mỗi node nhận đúng fields cần thiết.

Luồng dữ liệu:
    GraphInputState (1 field) → OverallState → node-specific states → GraphOutputState

Pipeline chạy hoàn toàn autonomous — KHÔNG có HITL interruption.
Agent KHÔNG lưu Firestore — graph return data, service layer xử lý persistence.

Graph flow:
    START → supervisor → fan_out_extractors → checker
      checker → extractor nodes (retry, chỉ nodes còn thiếu quota) OR checker → event_agent → END

Naming Convention:
    - ExtractorState: state cho LangGraph agent extractor nodes
    - "Worker" được dành riêng cho Celery/Redis workers (phase sau)
"""
from __future__ import annotations
import operator
from typing import Annotated
from typing_extensions import TypedDict

from app.agents.world_extraction.schemas.entities import (
    AnyEntityDoc, NPCDoc, LocationDoc, ItemDoc, MartialArtDoc,
    WorldRule, EventDoc,
)


# ---------------------------------------------------------------------------
# Custom reducers
# ---------------------------------------------------------------------------

def merge_registries(left: dict[str, str], right: dict[str, str]) -> dict[str, str]:
    """Merge entity_registry từ các parallel extractors (union, không overwrite)."""
    return {**left, **right}


# ---------------------------------------------------------------------------
# Layer 1: GraphInputState — API → Graph (1 field duy nhất)
# ---------------------------------------------------------------------------

class GraphInputState(TypedDict):
    """Supervisor tự suy luận: ngôn ngữ, arc, quotas, max_retries."""
    target_novel: str


# ---------------------------------------------------------------------------
# Layer 2: OverallState — Full shared checkpoint state
# ---------------------------------------------------------------------------

class OverallState(TypedDict):
    """Full state qua tất cả nodes. KHÔNG đưa trực tiếp vào LLM prompt."""

    # === Input ===
    target_novel: str

    # === Supervisor populate ===
    target_arc: str        # Extraction scope — arc 1 để LLM focus vào đâu
    input_language: str    # "vi" | "zh" | "en"
    max_retries: int
    quotas: dict[str, int] # {"npc": 20, "location": 5, ..., "rule": 8}
    category_list: list[str]  # Taxonomy categories từ Supervisor

    # === Entities (parallel fan-out extractors) ===
    extracted_entities: Annotated[list[AnyEntityDoc], operator.add]
    entity_registry: Annotated[dict[str, str], merge_registries]

    # === World Rules (rule extractor — separate từ entities) ===
    # Dùng inject vào system prompt agents, KHÔNG lưu như entity
    world_rules: Annotated[list[WorldRule], operator.add]

    # === Checker populate ===
    retry_count: int
    approved_entities: list[AnyEntityDoc]
    needs_review: list[AnyEntityDoc]  # confidence < 0.7

    # === Event Agent populate ===
    events: Annotated[list[EventDoc], operator.add]


# ---------------------------------------------------------------------------
# Layer 3: Extractor States — Gửi qua Send() tới từng extractor node
#
# Mỗi extractor có typed state riêng:
#   - Không cần field "entity_type" generic (type được biết tại compile time)
#   - already_extracted: danh sách entities/rules đã có → truyền vào prompt
#     để LLM tránh extract trùng lặp khi được retry bởi checker
# ---------------------------------------------------------------------------

class NPCExtractorState(TypedDict):
    """State cho NPC extractor node."""
    target_novel: str
    target_arc: str
    input_language: str
    quota: int                       # Số NPC cần extract THÊM trong lần này
    entity_registry: dict[str, str]  # Toàn bộ registry để tránh ref_id trùng
    already_extracted: list[NPCDoc]  # NPCs đã có → LLM không extract lại


class LocationExtractorState(TypedDict):
    """State cho Location extractor node."""
    target_novel: str
    target_arc: str
    input_language: str
    quota: int
    entity_registry: dict[str, str]
    already_extracted: list[LocationDoc]


class ItemExtractorState(TypedDict):
    """State cho Item extractor node."""
    target_novel: str
    target_arc: str
    input_language: str
    quota: int
    entity_registry: dict[str, str]
    already_extracted: list[ItemDoc]


class MartialArtExtractorState(TypedDict):
    """State cho MartialArt extractor node."""
    target_novel: str
    target_arc: str
    input_language: str
    quota: int
    entity_registry: dict[str, str]
    already_extracted: list[MartialArtDoc]


class RuleExtractorState(TypedDict):
    """State cho Rule extractor node."""
    target_novel: str
    target_arc: str
    input_language: str
    quota: int
    entity_registry: dict[str, str]
    already_extracted: list[WorldRule]  # Rules đã có → LLM không tạo lại


# ---------------------------------------------------------------------------
# Layer 4: CheckerState — Đánh giá quota, build retry Sends tới extractors
# ---------------------------------------------------------------------------

class CheckerState(TypedDict):
    """State cho checker — đếm entities, quyết định retry hay tiếp tục.

    Cần đủ thông tin để build retry Send tới từng extractor node thiếu quota,
    mà không cần quay lại supervisor.
    """
    # Dữ liệu đã extract (để đếm và phân loại)
    extracted_entities: list[AnyEntityDoc]
    world_rules: list[WorldRule]

    # Quota targets
    quotas: dict[str, int]
    retry_count: int
    max_retries: int

    # Fields cần để build retry ExtractorState
    target_novel: str
    target_arc: str
    input_language: str
    entity_registry: dict[str, str]


# ---------------------------------------------------------------------------
# Layer 5: EventInputState — Cho Event Agent (sau checker approve)
# ---------------------------------------------------------------------------

class EventInputState(TypedDict):
    """State tối giản cho Event Agent — tạo causal graph từ approved entities."""
    target_novel: str
    target_arc: str
    input_language: str
    approved_entities: list[AnyEntityDoc]
    entity_registry: dict[str, str]


# ---------------------------------------------------------------------------
# Layer 6: GraphOutputState — Kết quả trả về cho service layer
# ---------------------------------------------------------------------------

class GraphOutputState(TypedDict):
    """Output đầy đủ cho service layer xử lý persistence.

    Service nhận data này và quyết định:
    - Lưu approved_entities vào Firestore
    - Lưu world_rules vào vị trí phù hợp
    - Lưu events vào vị trí phù hợp
    - Flag needs_review entities cho Admin UI
    """
    approved_entities: list[AnyEntityDoc]    # Entities đã qua checker (confidence >= 0.7)
    needs_review: list[AnyEntityDoc]         # Entities cần admin review
    world_rules: list[WorldRule]             # World rules để inject system prompt
    events: list[EventDoc]                   # Causal events trong timeline
    entity_registry: dict[str, str]          # {ref_id: type} map
    category_list: list[str]                 # Taxonomy categories
    needs_review_count: int
