"""Checker node — đánh giá kết quả extraction, quyết định retry hay tiếp tục.

Dùng Command để vừa update state vừa route.

Smart Retry (không qua supervisor):
  - Checker tự tính node nào còn thiếu → Send trực tiếp tới extractor node đó
  - Truyền `already_extracted` (entities đã extract của đúng type) để tránh duplicate
  - `quota` trong retry = số lượng còn thiếu (không phải quota gốc)

Pipeline chạy autonomous — KHÔNG có HITL interruption.
Sau khi checker xong:
  - Thiếu quota VÀ còn retry → fan-back Send tới đúng extractor nodes thiếu
  - Đủ quota HOẶC hết retry → phân loại entities → chuyển tới event_agent
"""
from __future__ import annotations
import logging
from collections import Counter
from typing import Literal

from langgraph.types import Command, Send

from app.agents.world_extraction.schemas.states import (
    CheckerState,
    NPCExtractorState,
    LocationExtractorState,
    ItemExtractorState,
    MartialArtExtractorState,
    RuleExtractorState,
)
from app.agents.world_extraction.schemas.entities import (
    AnyEntityDoc, NPCDoc, LocationDoc, ItemDoc, MartialArtDoc, WorldRule,
)

logger = logging.getLogger(__name__)

CONFIDENCE_THRESHOLD = 0.7

# Map entity_type → (ExtractorState class, node name)
_EXTRACTOR_NODE_MAP: dict[str, tuple[type, str]] = {
    "npc":          (NPCExtractorState,        "npc_extractor"),
    "location":     (LocationExtractorState,   "location_extractor"),
    "item":         (ItemExtractorState,       "item_extractor"),
    "martial_art":  (MartialArtExtractorState, "martial_art_extractor"),
}

# Model map để reconstruct entity với needs_review=True
_MODEL_MAP: dict[str, type] = {
    "npc":          NPCDoc,
    "location":     LocationDoc,
    "item":         ItemDoc,
    "martial_art":  MartialArtDoc,
}


def checker_node(
    state: CheckerState,
) -> Command[Literal["npc_extractor", "location_extractor", "item_extractor",
                     "martial_art_extractor", "rule_extractor", "event_agent"]]:
    """So sánh extracted entities với quotas, quyết định retry hoặc tiếp tục.

    Smart Retry Logic:
    1. Đếm entities theo type
    2. Nếu thiếu quota VÀ còn retry budget:
       - Send trực tiếp tới từng extractor node còn thiếu
       - Truyền already_extracted = entities đã có của đúng type
       - Truyền quota = chỉ số lượng còn thiếu
    3. Đủ quota HOẶC hết retry → phân loại approved/needs_review → event_agent
    """
    extracted = state["extracted_entities"]
    world_rules = state["world_rules"]
    quotas = state["quotas"]
    retry_count = state["retry_count"]
    max_retries = state["max_retries"]

    # Quota targets (tách entity quotas và rule quota)
    entity_quotas = {k: v for k, v in quotas.items() if k != "rule"}
    rule_quota = quotas.get("rule", 0)

    # Đếm số lượng hiện tại
    type_counts = Counter(getattr(e, "type", "unknown") for e in extracted)
    rule_count = len(world_rules)

    logger.info(
        "Checker: entity_counts=%s rule_count=%d | quotas=%s rule_quota=%d | retry=%d/%d",
        dict(type_counts), rule_count, entity_quotas, rule_quota, retry_count, max_retries,
    )

    # Tính toán phần còn thiếu
    missing_entities = {
        etype: required - type_counts.get(etype, 0)
        for etype, required in entity_quotas.items()
        if type_counts.get(etype, 0) < required
    }
    missing_rule_count = max(0, rule_quota - rule_count)

    has_missing = bool(missing_entities) or missing_rule_count > 0

    # --- Smart Retry: fan-back chỉ tới extractors còn thiếu ---
    if has_missing and retry_count < max_retries:
        sends = []

        for etype, needed in missing_entities.items():
            state_class, node_name = _EXTRACTOR_NODE_MAP[etype]
            # Lấy entities đã extract của đúng type để tránh duplicate
            already = [e for e in extracted if getattr(e, "type", "") == etype]
            extractor_state = state_class(
                target_novel=state["target_novel"],
                target_arc=state["target_arc"],
                input_language=state["input_language"],
                quota=needed,
                entity_registry=state["entity_registry"],
                already_extracted=already,
            )
            logger.info(
                "Checker retry: sending %s (need=%d, already=%d)",
                node_name, needed, len(already),
            )
            sends.append(Send(node_name, extractor_state))

        if missing_rule_count > 0:
            already_rules = list(world_rules)
            rule_state = RuleExtractorState(
                target_novel=state["target_novel"],
                target_arc=state["target_arc"],
                input_language=state["input_language"],
                quota=missing_rule_count,
                entity_registry=state["entity_registry"],
                already_extracted=already_rules,
            )
            logger.info(
                "Checker retry: sending rule_extractor (need=%d, already=%d)",
                missing_rule_count, len(already_rules),
            )
            sends.append(Send("rule_extractor", rule_state))

        missing_summary = {**missing_entities}
        if missing_rule_count:
            missing_summary["rule"] = missing_rule_count
        logger.info(
            "Checker: RETRY %d/%d — missing: %s → fan-back to %d extractor(s)",
            retry_count + 1, max_retries, missing_summary, len(sends),
        )
        return Command(
            update={"retry_count": retry_count + 1},
            goto=sends,
        )

    # --- Đủ quota hoặc hết retry → phân loại → event_agent ---
    if has_missing:
        logger.warning(
            "Checker: max retries (%d) reached, proceeding with partial results.", max_retries
        )
    else:
        logger.info("Checker: all quotas met.")

    approved: list[AnyEntityDoc] = []
    needs_review: list[AnyEntityDoc] = []

    for entity in extracted:
        score = getattr(entity, "confidence_score", 0.0)
        if score >= CONFIDENCE_THRESHOLD:
            approved.append(entity)
        else:
            entity_dict = entity.model_dump()
            entity_dict["needs_review"] = True
            model_cls = _MODEL_MAP.get(entity_dict.get("type", "npc"), NPCDoc)
            needs_review.append(model_cls(**entity_dict))

    logger.info(
        "Checker: approved=%d needs_review=%d world_rules=%d → forwarding to event_agent",
        len(approved), len(needs_review), len(world_rules),
    )

    return Command(
        update={
            "approved_entities": approved,
            "needs_review": needs_review,
            "needs_review_count": len(needs_review),
        },
        goto="event_agent",
    )
