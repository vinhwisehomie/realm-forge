"""Firedantic ORM models cho World Store.

Cấu trúc Firestore (Flat Sub-collections):
    /worlds/{world_id}/
        → WorldSource (root document)
        categories/{slug}         → WorldCategory
        npcs/{ref_id}             → WorldNPC
        locations/{ref_id}        → WorldLocation
        items/{ref_id}            → WorldItem
        martial_arts/{ref_id}     → WorldMartialArt
        world_rules/{rule_id}     → WorldRuleDoc
        events/{event_id}         → WorldEventDoc

Tất cả sub-collection models dùng SubModel (không phải Model gốc)
vì chúng là nested documents bên trong /worlds/{world_id}/.
"""
from __future__ import annotations

from typing import Optional
from firedantic import Model, SubModel
from app.models.base import BaseDocument


# ---------------------------------------------------------------------------
# Root Document
# ---------------------------------------------------------------------------

class WorldSource(BaseDocument):
    """Document gốc đại diện cho một World (tiểu thuyết + arc).

    status lifecycle: uploading → draft → active
    Admin activate qua POST /worlds/{world_id}/activate.
    """

    __collection__ = "worlds"

    world_id: str
    target_novel: str
    target_arc: str
    status: str = "draft"          # uploading | draft | active
    entity_count: int = 0
    rule_count: int = 0
    event_count: int = 0
    category_list: list[str] = []


# ---------------------------------------------------------------------------
# Sub-collection — Taxonomy Categories
# ---------------------------------------------------------------------------

class WorldCategory(SubModel):
    """Taxonomy category lưu trong worlds/{world_id}/categories/{slug}."""

    __collection__ = "categories"

    name: str
    slug: str


# ---------------------------------------------------------------------------
# Sub-collection — NPC
# ---------------------------------------------------------------------------

class WorldNPC(SubModel):
    """NPC entity lưu trong worlds/{world_id}/npcs/{ref_id}."""

    __collection__ = "npcs"

    ref_id: str
    name: str
    description: str = ""
    faction: str = ""
    power_level: str = ""
    role: str = ""
    relation_seeds: list[str] = []
    confidence_score: float = 1.0
    needs_review: bool = False


# ---------------------------------------------------------------------------
# Sub-collection — Location
# ---------------------------------------------------------------------------

class WorldLocation(SubModel):
    """Location entity lưu trong worlds/{world_id}/locations/{ref_id}."""

    __collection__ = "locations"

    ref_id: str
    name: str
    description: str = ""
    region: str = ""
    significance: str = ""
    confidence_score: float = 1.0
    needs_review: bool = False


# ---------------------------------------------------------------------------
# Sub-collection — Item
# ---------------------------------------------------------------------------

class WorldItem(SubModel):
    """Item entity lưu trong worlds/{world_id}/items/{ref_id}."""

    __collection__ = "items"

    ref_id: str
    name: str
    description: str = ""
    item_category: str = ""
    properties: list[str] = []
    confidence_score: float = 1.0
    needs_review: bool = False


# ---------------------------------------------------------------------------
# Sub-collection — MartialArt
# ---------------------------------------------------------------------------

class WorldMartialArt(SubModel):
    """MartialArt entity lưu trong worlds/{world_id}/martial_arts/{ref_id}."""

    __collection__ = "martial_arts"

    ref_id: str
    name: str
    description: str = ""
    martial_category: str = ""
    tier: str = ""
    prerequisites: str = ""
    confidence_score: float = 1.0
    needs_review: bool = False


# ---------------------------------------------------------------------------
# Sub-collection — World Rules
# ---------------------------------------------------------------------------

class WorldRuleDoc(SubModel):
    """World rule lưu trong worlds/{world_id}/world_rules/{rule_id}."""

    __collection__ = "world_rules"

    rule_id: str
    name: str
    rule_category: str = ""
    description: str = ""
    effects: list[str] = []
    confidence_score: float = 1.0


# ---------------------------------------------------------------------------
# Sub-collection — Events
# ---------------------------------------------------------------------------

class WorldEventDoc(SubModel):
    """Causal event lưu trong worlds/{world_id}/events/{event_id}."""

    __collection__ = "events"

    event_id: str
    name: str
    description: str = ""
    participants: list[str] = []
    causes: list[str] = []
    outcomes: list[str] = []
    arc: str = ""
    confidence_score: float = 1.0
