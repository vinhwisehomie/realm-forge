"""Output schemas cho LangChain `with_structured_output()`.

Mỗi LLM call trong world_extraction pipeline trả về một trong các schema sau.
LangChain tự parse response thành Pydantic object — không cần json.loads() thủ công.

Naming convention:
    - List schemas: {EntityType}ListOutput — dùng cho extractor nodes (fan-out)
    - Single schemas: {Node}Output — dùng cho supervisor, event, v.v.
"""
from __future__ import annotations

from pydantic import BaseModel, Field

from app.agents.world_extraction.schemas.entities import (
    NPCDoc,
    LocationDoc,
    ItemDoc,
    MartialArtDoc,
    WorldRule,
    EventDoc,
)


# ---------------------------------------------------------------------------
# Entity List Outputs — dùng cho các extractor nodes
# ---------------------------------------------------------------------------

class NPCListOutput(BaseModel):
    """Danh sách NPC entities được extract bởi LLM."""
    items: list[NPCDoc] = Field(
        default_factory=list,
        description="Danh sách NPC entities trích xuất từ tiểu thuyết.",
    )


class LocationListOutput(BaseModel):
    """Danh sách Location entities được extract bởi LLM."""
    items: list[LocationDoc] = Field(
        default_factory=list,
        description="Danh sách địa điểm trích xuất từ tiểu thuyết.",
    )


class ItemListOutput(BaseModel):
    """Danh sách Item entities được extract bởi LLM."""
    items: list[ItemDoc] = Field(
        default_factory=list,
        description="Danh sách vật phẩm/bảo vật trích xuất từ tiểu thuyết.",
    )


class MartialArtListOutput(BaseModel):
    """Danh sách MartialArt entities được extract bởi LLM."""
    items: list[MartialArtDoc] = Field(
        default_factory=list,
        description="Danh sách võ công/công pháp trích xuất từ tiểu thuyết.",
    )


class WorldRuleListOutput(BaseModel):
    """Danh sách WorldRules được extract bởi LLM."""
    items: list[WorldRule] = Field(
        default_factory=list,
        description="Danh sách quy tắc/hệ thống thế giới trích xuất từ tiểu thuyết.",
    )


class EventListOutput(BaseModel):
    """Danh sách EventDoc được generate bởi event agent."""
    items: list[EventDoc] = Field(
        default_factory=list,
        description="Danh sách sự kiện causal được generate từ timeline của arc.",
    )


# ---------------------------------------------------------------------------
# Supervisor Output — kết quả phân tích của supervisor node
# ---------------------------------------------------------------------------

class SupervisorQuotas(BaseModel):
    """Số lượng entities cần extract cho từng loại."""
    npc: int = Field(default=15, description="Số NPC cần extract")
    location: int = Field(default=5, description="Số địa điểm cần extract")
    item: int = Field(default=8, description="Số vật phẩm cần extract")
    martial_art: int = Field(default=5, description="Số võ công cần extract")
    rule: int = Field(default=6, description="Số world rules cần extract")


class SupervisorOutput(BaseModel):
    """Kết quả phân tích tiểu thuyết của supervisor node."""
    input_language: str = Field(
        default="vi",
        description="Ngôn ngữ gốc của tiểu thuyết. Ví dụ: 'vi', 'zh', 'en'",
    )
    target_arc: str = Field(
        default="Arc 1",
        description="Arc mục tiêu cần extract. Ví dụ: 'Arc 1 - Wutan Mountain'",
    )
    max_retries: int = Field(
        default=3,
        description="Số lần retry tối đa cho extraction pipeline",
    )
    quotas: SupervisorQuotas = Field(
        default_factory=SupervisorQuotas,
        description="Số lượng entities cần extract cho từng loại",
    )
    category_list: list[str] = Field(
        default_factory=list,
        description="Danh mục entities chính có trong tiểu thuyết",
    )
    arc_summary: str = Field(
        default="",
        description="Tóm tắt ngắn gọn về arc mục tiêu",
    )
