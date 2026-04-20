"""World Source Service — quản lý World Store trên Firestore.

Pattern:
    1. Agent invoke graph → nhận GraphOutputState
    2. Route/Service nhận GraphOutputState
    3. WorldSourceService persist data lên Firestore thông qua Firedantic ORM

Không gọi Firebase Admin SDK trực tiếp trong service này.
Mọi I/O Firestore đều thông qua Firedantic Models (WorldSource, WorldNPC, ...).

Firestore Structure:
    /worlds/{world_id}/                   ← WorldSource
        categories/{slug}                 ← WorldCategory
        npcs/{ref_id}                     ← WorldNPC
        locations/{ref_id}                ← WorldLocation
        items/{ref_id}                    ← WorldItem
        martial_arts/{ref_id}             ← WorldMartialArt
        world_rules/{rule_id}             ← WorldRuleDoc
        events/{event_id}                 ← WorldEventDoc
"""
from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Optional

from slugify import slugify

from app.models.world_source import (
    WorldSource,
    WorldCategory,
    WorldNPC,
    WorldLocation,
    WorldItem,
    WorldMartialArt,
    WorldRuleDoc,
    WorldEventDoc,
)

if TYPE_CHECKING:
    from app.agents.world_extraction.schemas.entities import (
        AnyEntityDoc,
        WorldRule,
        EventDoc,
    )

logger = logging.getLogger(__name__)

# Map entity type → Firedantic SubModel class
_ENTITY_MODEL_MAP = {
    "npc": WorldNPC,
    "location": WorldLocation,
    "item": WorldItem,
    "martial_art": WorldMartialArt,
}


class WorldSourceService:
    """Service xử lý toàn bộ lifecycle của World Store trên Firestore.

    Sử dụng Firedantic ORM — không dùng Firebase Admin SDK trực tiếp.
    """

    @staticmethod
    def get_world_id(target_novel: str, target_arc: str) -> str:
        """Tạo world_id duy nhất từ novel slug + arc slug.

        Example:
            "Đấu Phá Thương Khung" + "Arc 1 - Wutan Mountain"
            → "dau_pha_thuong_khung__arc_1_wutan_mountain"
        """
        novel_slug = slugify(target_novel, separator="_")
        arc_slug = slugify(target_arc, separator="_")
        return f"{novel_slug}__{arc_slug}"

    # ------------------------------------------------------------------
    # World Metadata
    # ------------------------------------------------------------------

    @staticmethod
    async def set_world_metadata(
        world_id: str,
        target_novel: str,
        target_arc: str,
        status: str = "draft",
        entity_count: int = 0,
        rule_count: int = 0,
        event_count: int = 0,
        category_list: Optional[list[str]] = None,
    ) -> WorldSource:
        """Upsert world document. Dùng find() để check existence trước khi save.

        lifecycle status: uploading → draft → active
        """
        # Tìm existing world
        worlds = WorldSource.find({"world_id": world_id})
        existing: Optional[WorldSource] = None
        for w in worlds:
            existing = w
            break

        if existing:
            existing.target_novel = target_novel
            existing.target_arc = target_arc
            existing.status = status
            existing.entity_count = entity_count
            existing.rule_count = rule_count
            existing.event_count = event_count
            if category_list is not None:
                existing.category_list = category_list
            existing.save()
            logger.info("WorldSource updated: %s status=%s", world_id, status)
            return existing

        # Tạo mới nếu chưa tồn tại
        world = WorldSource(
            id=world_id,
            world_id=world_id,
            target_novel=target_novel,
            target_arc=target_arc,
            status=status,
            entity_count=entity_count,
            rule_count=rule_count,
            event_count=event_count,
            category_list=category_list or [],
        )
        world.save()
        logger.info("WorldSource created: %s status=%s", world_id, status)
        return world

    @staticmethod
    async def get_world(world_id: str) -> Optional[WorldSource]:
        """Lấy WorldSource document theo world_id."""
        worlds = WorldSource.find({"world_id": world_id})
        for w in worlds:
            return w
        return None

    @staticmethod
    async def activate_world(world_id: str) -> bool:
        """Chuyển world status từ 'draft' → 'active'.

        Returns:
            True nếu activate thành công.
            False nếu world không tồn tại hoặc không ở trạng thái draft.
        """
        world = await WorldSourceService.get_world(world_id)
        if not world:
            logger.warning("activate_world: world %s not found", world_id)
            return False

        if world.status != "draft":
            logger.warning(
                "activate_world: world %s status='%s', expected 'draft'",
                world_id, world.status,
            )
            return False

        world.status = "active"
        world.save()
        logger.info("World activated: %s (draft → active)", world_id)
        return True

    # ------------------------------------------------------------------
    # Categories
    # ------------------------------------------------------------------

    @staticmethod
    async def upload_categories(
        world: WorldSource,
        category_list: list[str],
    ) -> None:
        """Lưu taxonomy categories vào sub-collection categories/.

        Dùng WorldCategory SubModel thông qua world.collection().
        """
        if not category_list:
            return

        for cat in category_list:
            cat_slug = slugify(cat, separator="_")
            # Firedantic SubModel: khởi tạo với parent ref rồi save
            category = WorldCategory(
                id=cat_slug,
                name=cat,
                slug=cat_slug,
            )
            world.collection(WorldCategory).document(cat_slug).set(
                category.model_dump(exclude={"id"})
            )

        logger.info(
            "Uploaded %d categories → worlds/%s/categories",
            len(category_list), world.world_id,
        )

    # ------------------------------------------------------------------
    # Entities (NPC / Location / Item / MartialArt)
    # ------------------------------------------------------------------

    @staticmethod
    async def upload_entities_batch(
        world: WorldSource,
        entities: list[AnyEntityDoc],
    ) -> None:
        """Upsert danh sách entities lên Firestore sub-collections.

        Mỗi entity type → sub-collection tương ứng (npcs/, locations/, ...).
        Sử dụng Firedantic SubModel để ghi document.
        """
        if not entities:
            return

        # Nhóm entities theo type
        grouped: dict[str, list] = {}
        for entity in entities:
            etype = getattr(entity, "type", "npc")
            grouped.setdefault(etype, []).append(entity)

        for entity_type, entity_list in grouped.items():
            ModelClass = _ENTITY_MODEL_MAP.get(entity_type)
            if ModelClass is None:
                logger.warning("Unknown entity type '%s', skipping.", entity_type)
                continue

            sub_col = world.collection(ModelClass)

            for entity in entity_list:
                data = entity.model_dump()
                # Dùng ref_id làm document id
                sub_col.document(entity.ref_id).set(data, merge=True)

            logger.info(
                "Uploaded %d %s → worlds/%s/%s",
                len(entity_list), entity_type, world.world_id,
                ModelClass.__collection__,
            )

    # ------------------------------------------------------------------
    # World Rules
    # ------------------------------------------------------------------

    @staticmethod
    async def upload_world_rules_batch(
        world: WorldSource,
        rules: list[WorldRule],
    ) -> None:
        """Upsert world rules lên sub-collection world_rules/.

        World rules là tri thức nền của thế giới — inject vào system prompt agents.
        """
        if not rules:
            return

        sub_col = world.collection(WorldRuleDoc)
        for rule in rules:
            data = rule.model_dump()
            sub_col.document(rule.rule_id).set(data, merge=True)

        logger.info(
            "Uploaded %d world_rules → worlds/%s/world_rules",
            len(rules), world.world_id,
        )

    # ------------------------------------------------------------------
    # Events
    # ------------------------------------------------------------------

    @staticmethod
    async def upload_events_batch(
        world: WorldSource,
        events: list[EventDoc],
    ) -> None:
        """Upsert causal events lên sub-collection events/.

        Events tạo thành Global Causal Graph — dùng bởi Player Graph Init System.
        """
        if not events:
            return

        sub_col = world.collection(WorldEventDoc)
        for event in events:
            data = event.model_dump()
            sub_col.document(event.event_id).set(data, merge=True)

        logger.info(
            "Uploaded %d events → worlds/%s/events",
            len(events), world.world_id,
        )

    # ------------------------------------------------------------------
    # Persist toàn bộ pipeline output (convenience method)
    # ------------------------------------------------------------------

    @staticmethod
    async def persist_extraction_output(
        target_novel: str,
        target_arc: str,
        approved_entities: list[AnyEntityDoc],
        needs_review_entities: list[AnyEntityDoc],
        world_rules: list[WorldRule],
        events: list[EventDoc],
        category_list: list[str],
    ) -> WorldSource:
        """Persist toàn bộ output từ World Extraction pipeline lên Firestore.

        Được gọi bởi FastAPI route sau khi agent graph hoàn thành.

        Flow:
            1. Tạo world_id từ novel + arc
            2. Upsert WorldSource với status="uploading"
            3. Upload entities / world_rules / events / categories
            4. Finalize WorldSource với status="draft"

        Returns:
            WorldSource document đã được persist (status="draft").
        """
        world_id = WorldSourceService.get_world_id(target_novel, target_arc)
        all_entities = list(approved_entities) + list(needs_review_entities)

        # Bước 1: Set trạng thái uploading
        world = await WorldSourceService.set_world_metadata(
            world_id=world_id,
            target_novel=target_novel,
            target_arc=target_arc,
            status="uploading",
            entity_count=len(all_entities),
            rule_count=len(world_rules),
            event_count=len(events),
            category_list=category_list,
        )

        # Bước 2: Upload data
        await WorldSourceService.upload_entities_batch(world, all_entities)
        await WorldSourceService.upload_world_rules_batch(world, world_rules)
        await WorldSourceService.upload_events_batch(world, events)
        await WorldSourceService.upload_categories(world, category_list)

        # Bước 3: Finalize với status="draft"
        world = await WorldSourceService.set_world_metadata(
            world_id=world_id,
            target_novel=target_novel,
            target_arc=target_arc,
            status="draft",
            entity_count=len(all_entities),
            rule_count=len(world_rules),
            event_count=len(events),
            category_list=category_list,
        )

        logger.info("Pipeline persist completed: world=%s (status=draft)", world_id)
        return world


world_source_service = WorldSourceService()
