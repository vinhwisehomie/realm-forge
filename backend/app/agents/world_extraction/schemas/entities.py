"""Pydantic models cho World Store entities và World Rules của RealmForge.

World Extraction trích xuất 3 loại dữ liệu:
  1. Entities (NPC, Location, Item, MartialArt) — lưu vào Firestore bởi service
  2. WorldRules — bộ quy tắc thế giới, inject vào system prompt của agents
  3. Events — causal graph, sự kiện trong timeline của arc

WorldRule KHÔNG phải entity — không lưu như entity trong Firestore.
Service layer quyết định cách persist chúng.

ARCHITECTURAL NOTE: Không có RelationshipDoc.
Dynamic relationships (friend, enemy, lover) là time-dependent và sẽ được
xử lý bởi "Player Graph Init System" ở runtime dựa trên Causal Events.
"""
from __future__ import annotations
from typing import Literal
from pydantic import BaseModel, Field


EntityType = Literal["npc", "location", "item", "martial_art"]


# ---------------------------------------------------------------------------
# Base Entity — shared fields cho tất cả 4 loại thực thể
# ---------------------------------------------------------------------------

class EntityDoc(BaseModel):
    """Base model chung cho tất cả thực thể trong World Store."""

    ref_id: str = Field(
        description="Unique reference ID. Format: {prefix}_{slug}. "
                    "Ví dụ: npc_tieu_viem, loc_wutan_mountain"
    )
    name: str = Field(
        description="Tên thực thể theo ngôn ngữ output của tiểu thuyết"
    )
    type: EntityType
    description: str = Field(
        description="Mô tả ngắn gọn về thực thể này"
    )
    confidence_score: float = Field(
        ge=0.0,
        le=1.0,
        description="Độ tự tin của LLM (0.0–1.0). < 0.7 → needs_review=True"
    )
    needs_review: bool = Field(
        default=False,
        description="True nếu confidence_score < 0.7 — admin review qua UI"
    )


# ---------------------------------------------------------------------------
# NPC — Nhân vật trong tiểu thuyết
# ---------------------------------------------------------------------------

class NPCDoc(EntityDoc):
    """Nhân vật (NPC) trong tiểu thuyết."""

    type: Literal["npc"] = "npc"
    faction: str = Field(
        default="",
        description="Phe phái hoặc gia tộc. Ví dụ: Tiêu gia, Liên Minh Thất Sắc"
    )
    power_level: str = Field(
        default="",
        description="Cấp độ sức mạnh. Ví dụ: Đấu Giả, Đấu Vương, Đấu Tổ"
    )
    role: str = Field(
        default="",
        description="Vai trò: protagonist | antagonist | supporting | minor"
    )
    relation_seeds: list[str] = Field(
        default_factory=list,
        description=(
            "Immutable background lore — quan hệ bất biến (huyết thống, nguồn gốc). "
            "Chỉ lưu lore cố định, KHÔNG lưu dynamic relationships. "
            "Ví dụ: ['con trai của npc_tieu_tran', 'hôn ước với npc_na_lan_yan_ran']"
        )
    )


# ---------------------------------------------------------------------------
# Location — Địa điểm trong tiểu thuyết
# ---------------------------------------------------------------------------

class LocationDoc(EntityDoc):
    """Địa điểm trong tiểu thuyết."""

    type: Literal["location"] = "location"
    region: str = Field(
        default="",
        description="Vùng / khu vực lớn hơn chứa địa điểm này"
    )
    significance: str = Field(
        default="",
        description="Vai trò của địa điểm trong tiểu thuyết"
    )


# ---------------------------------------------------------------------------
# Item — Vật phẩm / Bảo vật trong tiểu thuyết
# ---------------------------------------------------------------------------

class ItemDoc(EntityDoc):
    """Vật phẩm / Bảo vật trong tiểu thuyết."""

    type: Literal["item"] = "item"
    item_category: str = Field(
        default="",
        description="Danh mục: thuốc | vũ khí | bảo vật | tài liệu | dụng cụ luyện công"
    )
    properties: list[str] = Field(
        default_factory=list,
        description="Đặc tính của vật phẩm. Ví dụ: ['kích hoạt đột phá', 'hiếm có']"
    )


# ---------------------------------------------------------------------------
# MartialArt — Võ công / Công pháp trong tiểu thuyết
# ---------------------------------------------------------------------------

class MartialArtDoc(EntityDoc):
    """Võ công / Công pháp trong tiểu thuyết."""

    type: Literal["martial_art"] = "martial_art"
    martial_category: str = Field(
        default="",
        description="Loại: tấn công | phòng thủ | di chuyển | luyện công | hỗn hợp"
    )
    tier: str = Field(
        default="",
        description="Hạng. Ví dụ: Huyền giai, Địa giai, Thiên giai hạ phẩm, Dị giai"
    )
    prerequisites: str = Field(
        default="",
        description="Điều kiện để học được võ công này (nếu có)"
    )


# ---------------------------------------------------------------------------
# WorldRule — Bộ quy tắc/hệ thống của thế giới tiểu thuyết
#
# QUAN TRỌNG: WorldRule KHÔNG phải entity thông thường.
# Nó là tri thức nền về thế giới (world knowledge), dùng để:
#   - Inject vào system prompt của các agents khi hỗ trợ người chơi
#   - Cung cấp context về hệ thống tu luyện, cảnh giới, quy luật xã hội
# Service layer quyết định cách lưu trữ chúng.
# ---------------------------------------------------------------------------

class WorldRule(BaseModel):
    """Quy tắc / Hệ thống của thế giới — world knowledge cho agents."""

    rule_id: str = Field(
        description="Unique ID. Format: rule_{slug}. "
                    "Ví dụ: rule_cap_bac_dau_gia, rule_luat_clan_tieu"
    )
    name: str = Field(
        description="Tên quy tắc/hệ thống theo ngôn ngữ output"
    )
    rule_category: str = Field(
        default="",
        description=(
            "Loại quy tắc:\n"
            "  hệ thống tu luyện | cảnh giới sức mạnh | quy luật thế giới |\n"
            "  tổ chức xã hội | nghề nghiệp | quy tắc giao tranh"
        )
    )
    description: str = Field(
        description="Mô tả đầy đủ về quy tắc này — sẽ được inject vào system prompt của agents"
    )
    effects: list[str] = Field(
        default_factory=list,
        description="Tác động/Ý nghĩa của quy tắc này trong thế giới game"
    )
    confidence_score: float = Field(
        ge=0.0,
        le=1.0,
        description="Độ tự tin của LLM về sự tồn tại của quy tắc này (0.0–1.0)"
    )


# ---------------------------------------------------------------------------
# EventDoc — Sự kiện causal trong timeline của arc
#
# Event Agent auto-generate causal events sử dụng Ref IDs đã trích xuất.
# Xác định: điều gì xảy ra, ai liên quan, tại các thời điểm khác nhau.
#
# ARCHITECTURAL NOTE: Dynamic relationship states (friend, enemy, lover)
# KHÔNG được tạo ở đây. Chúng là time-dependent và được xử lý bởi
# "Player Graph Init System" ở runtime dựa trên các Events.
# ---------------------------------------------------------------------------

class EventDoc(BaseModel):
    """Sự kiện trong causal graph — timeline events cho arc."""

    event_id: str = Field(
        description="Unique ID. Format: evt_{slug}. "
                    "Ví dụ: evt_tieu_viem_bi_phe, evt_thi_dau_clan"
    )
    name: str = Field(
        description="Tên sự kiện theo ngôn ngữ output"
    )
    description: str = Field(
        description="Mô tả chi tiết sự kiện — bao gồm nguyên nhân, diễn biến, kết quả"
    )
    participants: list[str] = Field(
        default_factory=list,
        description="Ref IDs của entities liên quan. Ví dụ: ['npc_tieu_viem', 'loc_wutan_mountain']"
    )
    causes: list[str] = Field(
        default_factory=list,
        description="Event IDs hoặc Ref IDs gây ra sự kiện này (causal chain)"
    )
    outcomes: list[str] = Field(
        default_factory=list,
        description="Hậu quả / thay đổi từ sự kiện này trong thế giới"
    )
    arc: str = Field(
        default="",
        description="Arc slug. Ví dụ: arc_1_wutan_mountain"
    )
    confidence_score: float = Field(
        ge=0.0,
        le=1.0,
        description="Độ tự tin của LLM về sự kiện này (0.0–1.0)"
    )


# ---------------------------------------------------------------------------
# Union type — dùng trong LangGraph state reducers
# ---------------------------------------------------------------------------

AnyEntityDoc = NPCDoc | LocationDoc | ItemDoc | MartialArtDoc
