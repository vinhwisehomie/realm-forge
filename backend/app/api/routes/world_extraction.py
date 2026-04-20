"""FastAPI router cho World Extraction pipeline.

Flow (autonomous — KHÔNG có HITL):
    POST /extract/start
        → Agent invoke graph (async background)
        → Graph return GraphOutputState (entities + rules + events)
        → Service persist lên Firestore (status: "draft")
    GET /extract/status/{job_id}
        → Poll trạng thái background job

ARCHITECTURAL NOTE:
- Pipeline chạy hoàn toàn autonomous — NO human-in-the-loop interruption
- World được tạo với status "draft"
- Admin dùng POST /worlds/{world_id}/activate để chuyển sang "active"
- GET endpoints chỉ cho job status polling (in-memory), KHÔNG phải Firestore data
  (per api-guidelines.md: frontend đọc Firestore trực tiếp)
"""
from __future__ import annotations
import logging
import uuid
from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException, status
from pydantic import BaseModel, Field

from app.agents.world_extraction.graph import get_extraction_graph
from app.services.world_source_service import WorldSourceService

logger = logging.getLogger(__name__)
router = APIRouter()

_job_status: dict[str, dict[str, Any]] = {}


# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------

class StartExtractionRequest(BaseModel):
    target_novel: str = Field(
        ...,
        min_length=1,
        max_length=200,
        examples=["Đấu Phá Thương Khung"],
        description="Tên tiểu thuyết. Pipeline tự detect ngôn ngữ và xác định arc 1.",
    )


class StartExtractionResponse(BaseModel):
    job_id: str
    status: str = "running"
    message: str


class PipelineStatusResponse(BaseModel):
    job_id: str
    status: str  # "running" | "completed" | "failed"
    target_novel: str
    progress: dict[str, Any] = Field(default_factory=dict)
    error: str | None = None


class PipelineResultResponse(BaseModel):
    job_id: str
    status: str
    world_id: str
    entity_count: int
    needs_review_count: int
    world_rule_count: int
    event_count: int
    category_list: list[str]
    entity_registry: dict[str, str]


# ---------------------------------------------------------------------------
# Background task — agent + service persistence
# ---------------------------------------------------------------------------

async def _run_pipeline(job_id: str, target_novel: str) -> None:
    """Chạy agent pipeline (autonomous), sau đó service persist lên Firestore.

    Pipeline flow:
        supervisor → workers (parallel) → checker → event_agent → END
    Toàn bộ chạy autonomous — KHÔNG có HITL interruption.
    World được tạo với status "draft".
    """
    config = {"configurable": {"thread_id": job_id}}
    graph = get_extraction_graph()

    _job_status[job_id] = {
        "status": "running",
        "target_novel": target_novel,
        "result": None,
        "error": None,
    }

    try:
        # --- Phase 1: Agent extraction (autonomous) ---
        logger.info("Pipeline [%s] starting: novel=%s", job_id, target_novel)
        output = await graph.ainvoke(
            {"target_novel": target_novel},
            config=config,
        )
        # output là GraphOutputState:
        # {approved_entities, needs_review, world_rules, events,
        #  entity_registry, category_list, needs_review_count}

        # --- Phase 2: Service persist lên Firestore ---
        # Lấy target_arc từ graph checkpointed state
        snapshot = await graph.aget_state(config)
        target_arc = snapshot.values.get("target_arc", "Arc 1")
        category_list = output.get("category_list", [])
        world_rules = output.get("world_rules", [])
        events = output.get("events", [])
        approved_entities = list(output.get("approved_entities", []))
        needs_review_entities = list(output.get("needs_review", []))

        # Delegate toàn bộ Firestore persistence cho WorldSourceService
        world = await WorldSourceService.persist_extraction_output(
            target_novel=target_novel,
            target_arc=target_arc,
            approved_entities=approved_entities,
            needs_review_entities=needs_review_entities,
            world_rules=world_rules,
            events=events,
            category_list=category_list,
        )

        all_entity_count = len(approved_entities) + len(needs_review_entities)
        _job_status[job_id].update({
            "status": "completed",
            "result": {
                "world_id": world.world_id,
                "entity_count": all_entity_count - output.get("needs_review_count", 0),
                "needs_review_count": output.get("needs_review_count", 0),
                "world_rule_count": len(world_rules),
                "event_count": len(events),
                "category_list": category_list,
                "entity_registry": output.get("entity_registry", {}),
            },
        })
        logger.info("Pipeline [%s] completed: world=%s (status=draft)", job_id, world.world_id)

    except Exception as e:
        logger.error("Pipeline [%s] failed: %s", job_id, e, exc_info=True)
        _job_status[job_id].update({"status": "failed", "error": str(e)})


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post(
    "/start",
    response_model=StartExtractionResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Khởi chạy World Extraction Pipeline (Autonomous)",
    description=(
        "Trigger background job để trích xuất World Store từ tiểu thuyết. "
        "Pipeline chạy hoàn toàn tự động, không cần human-in-the-loop. "
        "World được tạo với status 'draft'."
    ),
)
async def start_extraction(
    request: StartExtractionRequest,
    background_tasks: BackgroundTasks,
) -> StartExtractionResponse:
    job_id = str(uuid.uuid4())
    background_tasks.add_task(_run_pipeline, job_id, request.target_novel)
    return StartExtractionResponse(
        job_id=job_id,
        status="running",
        message=(
            f"Pipeline đã khởi chạy cho '{request.target_novel}'. "
            f"Dùng job_id để poll trạng thái."
        ),
    )


@router.get(
    "/status/{job_id}",
    response_model=PipelineStatusResponse,
    summary="Poll trạng thái extraction job",
    description="Kiểm tra trạng thái background extraction job. Đây là job status polling, không phải Firestore data.",
)
async def get_extraction_status(job_id: str) -> PipelineStatusResponse:
    job = _job_status.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' không tồn tại.")

    progress = {}
    if result := job.get("result"):
        progress = {
            "entity_count": result.get("entity_count", 0),
            "world_rule_count": result.get("world_rule_count", 0),
            "event_count": result.get("event_count", 0),
        }

    return PipelineStatusResponse(
        job_id=job_id,
        status=job["status"],
        target_novel=job["target_novel"],
        progress=progress,
        error=job.get("error"),
    )
