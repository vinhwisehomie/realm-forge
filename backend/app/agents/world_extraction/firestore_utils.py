"""Firestore utilities cho World Store — SERVICE LAYER ONLY.

File này được dùng bởi SERVICE LAYER (FastAPI routes/services),
KHÔNG được gọi từ agent pipeline.

Pattern:
    1. Agent invoke graph → nhận GraphOutputState
    2. Service nhận GraphOutputState
    3. Service gọi các hàm ở đây để persist lên Firestore

Firestore Flat Collection Structure:
    /worlds/{world_id}/                  ← World Document (status: draft/active)
        categories/{category_slug}       ← Taxonomy categories
        npcs/{ref_id}                    ← NPC entities
        locations/{ref_id}               ← Location entities
        items/{ref_id}                   ← Item entities
        martial_arts/{ref_id}            ← MartialArt entities
        events/{event_id}               ← Causal events
        world_rules/{rule_id}           ← World rules (world knowledge)

Tất cả connections dùng string Ref IDs (e.g., npc_hai_ba_dong).
"""
from __future__ import annotations
import logging
from typing import TYPE_CHECKING

from firebase_admin import firestore as firebase_firestore
from slugify import slugify

if TYPE_CHECKING:
    from app.agents.world_extraction.schemas.entities import (
        AnyEntityDoc, WorldRule, EventDoc,
    )

logger = logging.getLogger(__name__)

# Map entity type → Firestore sub-collection name
_ENTITY_COLLECTION_MAP = {
    "npc": "npcs",
    "location": "locations",
    "item": "items",
    "martial_art": "martial_arts",
}


def get_firestore_client():
    """Lấy Firestore client."""
    return firebase_firestore.client()


def get_world_id(target_novel: str, target_arc: str) -> str:
    """Tạo world_id duy nhất từ novel + arc.

    Example:
        "Đấu Phá Thương Khung" + "Arc 1 - Wutan Mountain"
        → "dau_pha_thuong_khung__arc_1_wutan_mountain"
    """
    novel_slug = slugify(target_novel, separator="_")
    arc_slug = slugify(target_arc, separator="_")
    return f"{novel_slug}__{arc_slug}"


async def upload_entities_batch(
    world_id: str,
    entities: "list[AnyEntityDoc]",
    batch_size: int = 500,
) -> None:
    """Batch write entities lên Firestore (idempotent upsert).

    Gọi bởi service layer sau khi agent pipeline hoàn thành.
    """
    if not entities:
        return

    db = get_firestore_client()
    world_ref = db.collection("worlds").document(world_id)

    # Nhóm theo type
    grouped: dict[str, list] = {}
    for entity in entities:
        etype = getattr(entity, "type", "npc")
        grouped.setdefault(etype, []).append(entity)

    for entity_type, entity_list in grouped.items():
        collection_name = _ENTITY_COLLECTION_MAP.get(entity_type, f"{entity_type}s")
        col_ref = world_ref.collection(collection_name)

        for i in range(0, len(entity_list), batch_size):
            chunk = entity_list[i : i + batch_size]
            batch = db.batch()
            for entity in chunk:
                batch.set(col_ref.document(entity.ref_id), entity.model_dump(), merge=True)
            batch.commit()

        logger.info(
            "Uploaded %d %s → worlds/%s/%s",
            len(entity_list), entity_type, world_id, collection_name,
        )


async def upload_world_rules_batch(
    world_id: str,
    rules: "list[WorldRule]",
    batch_size: int = 500,
) -> None:
    """Batch write world rules lên Firestore.

    World rules được lưu trong sub-collection riêng biệt — không phải entities.
    Service có thể quyết định cách dùng chúng (inject system prompt, cache, v.v.)
    """
    if not rules:
        return

    db = get_firestore_client()
    col_ref = db.collection("worlds").document(world_id).collection("world_rules")

    for i in range(0, len(rules), batch_size):
        chunk = rules[i : i + batch_size]
        batch = db.batch()
        for rule in chunk:
            batch.set(col_ref.document(rule.rule_id), rule.model_dump(), merge=True)
        batch.commit()

    logger.info("Uploaded %d world_rules → worlds/%s/world_rules", len(rules), world_id)


async def upload_events_batch(
    world_id: str,
    events: "list[EventDoc]",
    batch_size: int = 500,
) -> None:
    """Batch write causal events lên Firestore.

    Events là Global Causal Graph — sự kiện trong timeline của arc.
    Dùng bởi Player Graph Init System để suy luận dynamic relationships.
    """
    if not events:
        return

    db = get_firestore_client()
    col_ref = db.collection("worlds").document(world_id).collection("events")

    for i in range(0, len(events), batch_size):
        chunk = events[i : i + batch_size]
        batch = db.batch()
        for event in chunk:
            batch.set(col_ref.document(event.event_id), event.model_dump(), merge=True)
        batch.commit()

    logger.info("Uploaded %d events → worlds/%s/events", len(events), world_id)


async def upload_categories(
    world_id: str,
    category_list: list[str],
) -> None:
    """Lưu taxonomy categories lên Firestore.

    Categories là metadata mô tả cấu trúc thế giới,
    được Supervisor (Taxonomy Architect) xác định.
    """
    if not category_list:
        return

    db = get_firestore_client()
    col_ref = db.collection("worlds").document(world_id).collection("categories")

    batch = db.batch()
    for cat in category_list:
        cat_slug = slugify(cat, separator="_")
        batch.set(col_ref.document(cat_slug), {
            "name": cat,
            "slug": cat_slug,
        }, merge=True)
    batch.commit()

    logger.info("Uploaded %d categories → worlds/%s/categories", len(category_list), world_id)


async def set_world_metadata(
    world_id: str,
    target_novel: str,
    target_arc: str,
    status: str = "draft",
    entity_count: int = 0,
    rule_count: int = 0,
    event_count: int = 0,
    category_list: list[str] | None = None,
) -> None:
    """Ghi metadata của world document.

    World được tạo với status "draft" mặc định.
    Chuyển sang "active" qua activate_world().
    """
    db = get_firestore_client()
    data = {
        "world_id": world_id,
        "target_novel": target_novel,
        "target_arc": target_arc,
        "status": status,
        "entity_count": entity_count,
        "rule_count": rule_count,
        "event_count": event_count,
    }
    if category_list is not None:
        data["category_list"] = category_list

    db.collection("worlds").document(world_id).set(data, merge=True)
    logger.info("World metadata set: %s status=%s", world_id, status)


async def activate_world(world_id: str) -> bool:
    """Chuyển world status từ 'draft' → 'active'.

    Returns:
        True nếu activate thành công, False nếu world không tồn tại
        hoặc không ở trạng thái draft.
    """
    db = get_firestore_client()
    world_ref = db.collection("worlds").document(world_id)
    doc = world_ref.get()

    if not doc.exists:
        logger.warning("activate_world: world %s not found", world_id)
        return False

    current_status = doc.to_dict().get("status", "")
    if current_status != "draft":
        logger.warning(
            "activate_world: world %s status is '%s', expected 'draft'",
            world_id, current_status,
        )
        return False

    world_ref.update({"status": "active"})
    logger.info("World activated: %s (draft → active)", world_id)
    return True
