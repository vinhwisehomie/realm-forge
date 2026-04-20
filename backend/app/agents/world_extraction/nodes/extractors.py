"""Entity extractor nodes — fan-out parallel extraction.

5 node riêng biệt, mỗi node chịu trách nhiệm đúng một entity type:
  - npc_extractor_node       → extracted_entities (NPCDoc)
  - location_extractor_node  → extracted_entities (LocationDoc)
  - item_extractor_node      → extracted_entities (ItemDoc)
  - martial_art_extractor_node → extracted_entities (MartialArtDoc)
  - rule_extractor_node      → world_rules (WorldRule, tách biệt entities)

Tất cả nodes nhận state có field `already_extracted` — danh sách entities/rules
đã extract từ lần trước (nếu được retry bởi checker). LLM sẽ dùng thông tin này
để tránh extract trùng lặp.

Structured Output Pattern:
    Dùng `build_structured_llm(Schema)` thay vì json.loads() thủ công.
    LLM trả về Pydantic object trực tiếp. Business logic (normalize ref_id,
    set needs_review) vẫn được áp dụng post-LLM vì đây là domain logic, không phải parsing.

Naming Convention:
    Các hàm này là LangGraph AGENT NODES, không phải Celery/Redis workers.
    "Extractor" phân biệt với distributed worker infrastructure sẽ dùng sau.
"""
from __future__ import annotations
import logging
from typing import Any

from langchain_core.messages import SystemMessage, HumanMessage
from slugify import slugify

from app.agents.world_extraction.llm import build_structured_llm
from app.agents.world_extraction.schemas.states import (
    NPCExtractorState,
    LocationExtractorState,
    ItemExtractorState,
    MartialArtExtractorState,
    RuleExtractorState,
)
from app.agents.world_extraction.schemas.entities import (
    NPCDoc, LocationDoc, ItemDoc, MartialArtDoc,
    AnyEntityDoc, WorldRule,
)
from app.agents.world_extraction.schemas.outputs import (
    NPCListOutput,
    LocationListOutput,
    ItemListOutput,
    MartialArtListOutput,
    WorldRuleListOutput,
)
from app.agents.world_extraction.prompts import (
    NPC_EXTRACTOR_SYSTEM_PROMPT, NPC_EXTRACTOR_HUMAN_PROMPT,
    LOCATION_EXTRACTOR_SYSTEM_PROMPT, LOCATION_EXTRACTOR_HUMAN_PROMPT,
    ITEM_EXTRACTOR_SYSTEM_PROMPT, ITEM_EXTRACTOR_HUMAN_PROMPT,
    MARTIAL_ART_EXTRACTOR_SYSTEM_PROMPT, MARTIAL_ART_EXTRACTOR_HUMAN_PROMPT,
    WORLD_RULE_EXTRACTOR_SYSTEM_PROMPT, WORLD_RULE_EXTRACTOR_HUMAN_PROMPT,
)

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Module-level structured LLM singletons — mỗi type một schema riêng
# LangChain sẽ return Pydantic object trực tiếp, không cần json.loads()
# ---------------------------------------------------------------------------
_npc_llm = build_structured_llm(NPCListOutput)
_location_llm = build_structured_llm(LocationListOutput)
_item_llm = build_structured_llm(ItemListOutput)
_martial_art_llm = build_structured_llm(MartialArtListOutput)
_rule_llm = build_structured_llm(WorldRuleListOutput)


# ===========================================================================
# Public Extractor Node Functions
# ===========================================================================

async def npc_extractor_node(state: NPCExtractorState) -> dict:
    """Extract NPC entities từ tiểu thuyết.

    Input (NPCExtractorState):
        - target_novel, target_arc, input_language, quota
        - entity_registry: tất cả ref_ids đã tồn tại
        - already_extracted: NPCs đã extract → truyền vào prompt tránh duplicate

    Output → OverallState qua append reducer:
        {"extracted_entities": [NPCDoc, ...], "entity_registry": {new_ref_ids}}
    """
    logger.info(
        "NPC extractor: novel=%s arc=%s quota=%d already=%d",
        state["target_novel"], state["target_arc"],
        state["quota"], len(state["already_extracted"]),
    )
    already_names = _names_from_entities(state["already_extracted"])
    return await _extract_entities(
        entity_type="npc",
        structured_llm=_npc_llm,
        model_class=NPCDoc,
        ref_prefix="npc",
        system_prompt=NPC_EXTRACTOR_SYSTEM_PROMPT,
        human_prompt_template=NPC_EXTRACTOR_HUMAN_PROMPT,
        state=state,
        already_names=already_names,
    )


async def location_extractor_node(state: LocationExtractorState) -> dict:
    """Extract Location entities từ tiểu thuyết."""
    logger.info(
        "Location extractor: novel=%s arc=%s quota=%d already=%d",
        state["target_novel"], state["target_arc"],
        state["quota"], len(state["already_extracted"]),
    )
    already_names = _names_from_entities(state["already_extracted"])
    return await _extract_entities(
        entity_type="location",
        structured_llm=_location_llm,
        model_class=LocationDoc,
        ref_prefix="loc",
        system_prompt=LOCATION_EXTRACTOR_SYSTEM_PROMPT,
        human_prompt_template=LOCATION_EXTRACTOR_HUMAN_PROMPT,
        state=state,
        already_names=already_names,
    )


async def item_extractor_node(state: ItemExtractorState) -> dict:
    """Extract Item entities từ tiểu thuyết."""
    logger.info(
        "Item extractor: novel=%s arc=%s quota=%d already=%d",
        state["target_novel"], state["target_arc"],
        state["quota"], len(state["already_extracted"]),
    )
    already_names = _names_from_entities(state["already_extracted"])
    return await _extract_entities(
        entity_type="item",
        structured_llm=_item_llm,
        model_class=ItemDoc,
        ref_prefix="item",
        system_prompt=ITEM_EXTRACTOR_SYSTEM_PROMPT,
        human_prompt_template=ITEM_EXTRACTOR_HUMAN_PROMPT,
        state=state,
        already_names=already_names,
    )


async def martial_art_extractor_node(state: MartialArtExtractorState) -> dict:
    """Extract MartialArt entities từ tiểu thuyết."""
    logger.info(
        "MartialArt extractor: novel=%s arc=%s quota=%d already=%d",
        state["target_novel"], state["target_arc"],
        state["quota"], len(state["already_extracted"]),
    )
    already_names = _names_from_entities(state["already_extracted"])
    return await _extract_entities(
        entity_type="martial_art",
        structured_llm=_martial_art_llm,
        model_class=MartialArtDoc,
        ref_prefix="martial",
        system_prompt=MARTIAL_ART_EXTRACTOR_SYSTEM_PROMPT,
        human_prompt_template=MARTIAL_ART_EXTRACTOR_HUMAN_PROMPT,
        state=state,
        already_names=already_names,
    )


async def rule_extractor_node(state: RuleExtractorState) -> dict:
    """Extract WorldRule — tách biệt với entity extraction.

    Output → OverallState qua append reducer:
        {"world_rules": [WorldRule, ...]}
    """
    logger.info(
        "Rule extractor: novel=%s arc=%s quota=%d already=%d",
        state["target_novel"], state["target_arc"],
        state["quota"], len(state["already_extracted"]),
    )
    already_names = [r.name for r in state["already_extracted"]]
    return await _extract_rules(state=state, already_names=already_names)


# ===========================================================================
# Private Helpers
# ===========================================================================

async def _extract_entities(
    entity_type: str,
    structured_llm: Any,
    model_class: type,
    ref_prefix: str,
    system_prompt: str,
    human_prompt_template: str,
    state: dict,
    already_names: list[str],
) -> dict:
    """Shared logic cho entity extraction (NPC, Location, Item, MartialArt).

    Dùng `structured_llm` (already bound với schema) — LLM trả về Pydantic object
    có field `.items: list[EntityDoc]` trực tiếp, không cần json.loads().

    Business logic vẫn được áp dụng sau khi nhận output:
      - `_normalize_ref_id`: đảm bảo ref_id không trùng
      - `needs_review`: set True nếu confidence_score < 0.7
      - `type`: override về đúng literal (tránh LLM trả về subtype)
    """
    target_novel = state["target_novel"]
    target_arc = state["target_arc"]
    input_language = state["input_language"]
    quota = state["quota"]
    entity_registry = state["entity_registry"]

    arc_slug = _arc_to_slug(target_arc)
    existing_ref_ids = list(entity_registry.keys())[:50]
    already_extracted_hint = ", ".join(already_names) if already_names else "none"

    human_content = human_prompt_template.format(
        target_novel=target_novel,
        target_arc=target_arc,
        input_language=input_language,
        quota=quota,
        arc_slug=arc_slug,
        existing_ref_ids=", ".join(existing_ref_ids) if existing_ref_ids else "none",
        already_extracted=already_extracted_hint,
    )

    try:
        result = await structured_llm.ainvoke([
            SystemMessage(content=system_prompt),
            HumanMessage(content=human_content),
        ])
        raw_entities = result.items  # list[EntityDoc] — Pydantic objects
    except Exception as e:
        logger.warning("[%s] extractor LLM error: %s", entity_type, e)
        return {"extracted_entities": [], "entity_registry": {}}

    entities: list[AnyEntityDoc] = []
    new_registry: dict[str, str] = {}

    for entity in raw_entities:
        try:
            entity_dict = entity.model_dump()
            entity_dict = _normalize_ref_id(entity_dict, ref_prefix, entity_registry, new_registry)
            entity_dict["needs_review"] = entity_dict.get("confidence_score", 0.7) < 0.7
            # Ghi đè type về đúng literal — LLM đôi khi trả về subtype
            entity_dict["type"] = entity_type
            final_entity = model_class(**entity_dict)
            entities.append(final_entity)
            new_registry[final_entity.ref_id] = entity_type
        except Exception as e:
            logger.warning("[%s] extractor entity error: %s | data: %s", entity_type, e, entity)
            continue

    logger.info("[%s] extractor: extracted %d entities (retry quota=%d)", entity_type, len(entities), quota)
    return {
        "extracted_entities": entities,
        "entity_registry": new_registry,
    }


async def _extract_rules(state: dict, already_names: list[str]) -> dict:
    """Shared logic cho WorldRule extraction.

    Dùng `_rule_llm` (structured output WorldRuleListOutput) —
    trả về `.items: list[WorldRule]` trực tiếp.
    """
    target_novel = state["target_novel"]
    target_arc = state["target_arc"]
    input_language = state["input_language"]
    quota = state["quota"]
    entity_registry = state["entity_registry"]

    arc_slug = _arc_to_slug(target_arc)
    existing_ref_ids = list(entity_registry.keys())[:50]
    already_extracted_hint = ", ".join(already_names) if already_names else "none"

    human_content = WORLD_RULE_EXTRACTOR_HUMAN_PROMPT.format(
        target_novel=target_novel,
        target_arc=target_arc,
        input_language=input_language,
        quota=quota,
        arc_slug=arc_slug,
        existing_ref_ids=", ".join(existing_ref_ids) if existing_ref_ids else "none",
        already_extracted=already_extracted_hint,
    )

    try:
        result = await _rule_llm.ainvoke([
            SystemMessage(content=WORLD_RULE_EXTRACTOR_SYSTEM_PROMPT),
            HumanMessage(content=human_content),
        ])
        raw_rules = result.items  # list[WorldRule] — Pydantic objects
    except Exception as e:
        logger.warning("[rule] extractor LLM error: %s", e)
        return {"world_rules": []}

    rules: list[WorldRule] = []
    for rule in raw_rules:
        try:
            rule_dict = rule.model_dump()
            # Validate / auto-generate rule_id nếu LLM không tuân thủ format
            rule_id = rule_dict.get("rule_id", "")
            if not rule_id or not rule_id.startswith("rule"):
                rule_dict["rule_id"] = f"rule_{slugify(rule_dict.get('name', 'unknown'), separator='_')}"
            rules.append(WorldRule(**rule_dict))
        except Exception as e:
            logger.warning("[rule] extractor rule error: %s | data: %s", e, rule)
            continue

    logger.info("[rule] extractor: extracted %d world rules", len(rules))
    return {"world_rules": rules}


# ===========================================================================
# Utility Functions
# ===========================================================================

def _names_from_entities(entities: list) -> list[str]:
    """Lấy danh sách tên từ list entities đã extract."""
    return [getattr(e, "name", "") for e in entities if getattr(e, "name", "")]


def _arc_to_slug(target_arc: str) -> str:
    """'Arc 1 - Wutan Mountain' → 'arc_1_wutan_mountain'."""
    return slugify(target_arc, separator="_")


def _normalize_ref_id(
    raw: dict[str, Any],
    prefix: str,
    existing: dict[str, str],
    new_registry: dict[str, str],
) -> dict[str, Any]:
    """Đảm bảo ref_id hợp lệ và không trùng với bất kỳ registry nào."""
    ref_id = raw.get("ref_id", "")

    if not ref_id or not ref_id.startswith(prefix):
        name = raw.get("name", "unknown")
        ref_id = f"{prefix}_{slugify(name, separator='_')}"

    base_ref_id = ref_id
    counter = 1
    while ref_id in existing or ref_id in new_registry:
        ref_id = f"{base_ref_id}_{counter}"
        counter += 1

    raw["ref_id"] = ref_id
    return raw
