"""Supervisor node (Taxonomy Architect) — phân tích tiểu thuyết và thiết lập extraction context.

Là node đầu tiên trong pipeline. Nhận target_novel từ GraphInputState và
tự suy luận: ngôn ngữ, arc mục tiêu, quotas, max_retries, category_list.

Pipeline chạy hoàn toàn autonomous — KHÔNG có HITL interruption.
"""

from __future__ import annotations
import logging

from app.agents.world_extraction.llm import build_structured_llm
from app.agents.world_extraction.schemas.states import OverallState
from app.agents.world_extraction.schemas.outputs import SupervisorOutput
from app.agents.world_extraction.prompts import SUPERVISOR_SYSTEM_PROMPT, SUPERVISOR_HUMAN_PROMPT
from langchain_core.messages import SystemMessage, HumanMessage

logger = logging.getLogger(__name__)

# Singleton structured LLM — temperature thấp để output có cấu trúc nhất quán
_supervisor_llm = build_structured_llm(SupervisorOutput, temperature=0.3)

_DEFAULT_QUOTAS = {"npc": 15, "location": 5, "item": 8, "martial_art": 5, "rule": 6}
_DEFAULT_CATEGORIES = [
    "nhân vật", "địa điểm", "vũ khí/vật phẩm",
    "võ công/công pháp", "hệ thống tu luyện", "gia tộc/tổ chức",
]


async def supervisor_node(state: OverallState) -> dict:
    """Phân tích tiểu thuyết và thiết lập extraction parameters.

    Input (đọc từ OverallState):
        - target_novel: str — tên tiểu thuyết do user cung cấp

    Output (ghi vào OverallState):
        - input_language: str
        - target_arc: str
        - max_retries: int
        - quotas: dict[str, int]
        - category_list: list[str]
        - extracted_entities: [] — khởi tạo rỗng
        - entity_registry: {} — khởi tạo rỗng
        - retry_count: 0
        - needs_review_count: 0
    """
    target_novel = state["target_novel"]
    logger.info("Supervisor analyzing novel: %s", target_novel)

    human_content = SUPERVISOR_HUMAN_PROMPT.format(target_novel=target_novel)

    try:
        result: SupervisorOutput = await _supervisor_llm.ainvoke([
            SystemMessage(content=SUPERVISOR_SYSTEM_PROMPT),
            HumanMessage(content=human_content),
        ])
        quotas = result.quotas.model_dump()
    except Exception as e:
        logger.warning("Supervisor LLM error: %s — using defaults", e)
        result = SupervisorOutput(category_list=_DEFAULT_CATEGORIES)
        quotas = _DEFAULT_QUOTAS

    logger.info(
        "Supervisor result: lang=%s arc=%s quotas=%s categories=%s",
        result.input_language,
        result.target_arc,
        quotas,
        result.category_list,
    )

    return {
        "input_language": result.input_language,
        "target_arc": result.target_arc,
        "max_retries": result.max_retries,
        "quotas": quotas,
        "category_list": result.category_list,
        # Khởi tạo các fields accumulated
        "extracted_entities": [],
        "entity_registry": {},
        "retry_count": 0,
        "needs_review": [],
        "approved_entities": [],
        "events": [],
        "needs_review_count": 0,
    }
