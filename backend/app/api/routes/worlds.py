"""FastAPI router cho World Management — Admin Dashboard APIs.

Endpoints cho Admin curate và quản lý World Store:
- POST /worlds/{world_id}/activate — chuyển status "draft" → "active"
- PATCH /worlds/{world_id}/entities/{ref_id} — edit entity
- DELETE /worlds/{world_id}/entities/{ref_id} — xóa entity
- PATCH /worlds/{world_id}/events/{event_id} — edit event
- DELETE /worlds/{world_id}/events/{event_id} — xóa event

NOTE: Không có GET endpoints (per api-guidelines.md).
Frontend đọc data trực tiếp từ Firestore qua real-time SDK.
"""
from __future__ import annotations
import logging
from typing import Any

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from app.agents.world_extraction.firestore_utils import (
    activate_world,
    get_firestore_client,
)

logger = logging.getLogger(__name__)
router = APIRouter()


# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------

class ActivateWorldResponse(BaseModel):
    world_id: str
    status: str = "active"
    message: str


class UpdateEntityRequest(BaseModel):
    """Partial update cho entity — chỉ gửi fields cần thay đổi."""
    updates: dict[str, Any] = Field(
        ...,
        description="Key-value pairs of fields to update. Ví dụ: {'name': 'New Name', 'description': 'Updated desc'}",
    )


class UpdateEventRequest(BaseModel):
    """Partial update cho event — chỉ gửi fields cần thay đổi."""
    updates: dict[str, Any] = Field(
        ...,
        description="Key-value pairs of fields to update.",
    )


class MutationResponse(BaseModel):
    success: bool
    message: str


# Map entity type prefix → Firestore collection name
_PREFIX_COLLECTION_MAP = {
    "npc": "npcs",
    "loc": "locations",
    "item": "items",
    "martial": "martial_arts",
}


def _resolve_entity_collection(ref_id: str) -> str:
    """Xác định Firestore collection từ ref_id prefix.

    Ví dụ: npc_tieu_viem → "npcs", loc_wutan → "locations"
    """
    for prefix, collection in _PREFIX_COLLECTION_MAP.items():
        if ref_id.startswith(f"{prefix}_"):
            return collection
    raise ValueError(f"Cannot determine collection for ref_id: {ref_id}")


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post(
    "/{world_id}/activate",
    response_model=ActivateWorldResponse,
    summary="Activate world (draft → active)",
    description="Chuyển world status từ 'draft' sang 'active'. Chỉ hoạt động với world ở trạng thái draft.",
)
async def activate_world_endpoint(world_id: str) -> ActivateWorldResponse:
    success = await activate_world(world_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Không thể activate world '{world_id}'. Kiểm tra world tồn tại và ở trạng thái 'draft'.",
        )
    return ActivateWorldResponse(
        world_id=world_id,
        status="active",
        message=f"World '{world_id}' đã được activate thành công.",
    )


@router.patch(
    "/{world_id}/entities/{ref_id}",
    response_model=MutationResponse,
    summary="Admin edit entity",
    description="Partial update một entity trong world. Admin có thể sửa name, description, và các fields khác.",
)
async def update_entity(
    world_id: str,
    ref_id: str,
    request: UpdateEntityRequest,
) -> MutationResponse:
    try:
        collection_name = _resolve_entity_collection(ref_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    db = get_firestore_client()
    doc_ref = (
        db.collection("worlds")
        .document(world_id)
        .collection(collection_name)
        .document(ref_id)
    )

    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(
            status_code=404,
            detail=f"Entity '{ref_id}' không tồn tại trong worlds/{world_id}/{collection_name}.",
        )

    # Filter out protected fields
    protected = {"ref_id", "type"}
    safe_updates = {k: v for k, v in request.updates.items() if k not in protected}

    if not safe_updates:
        raise HTTPException(status_code=400, detail="Không có fields hợp lệ để update.")

    doc_ref.update(safe_updates)
    logger.info("Entity updated: worlds/%s/%s/%s — fields: %s", world_id, collection_name, ref_id, list(safe_updates.keys()))

    return MutationResponse(
        success=True,
        message=f"Entity '{ref_id}' đã được cập nhật.",
    )


@router.delete(
    "/{world_id}/entities/{ref_id}",
    response_model=MutationResponse,
    summary="Admin xóa entity",
    description="Xóa một entity khỏi world.",
)
async def delete_entity(
    world_id: str,
    ref_id: str,
) -> MutationResponse:
    try:
        collection_name = _resolve_entity_collection(ref_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    db = get_firestore_client()
    doc_ref = (
        db.collection("worlds")
        .document(world_id)
        .collection(collection_name)
        .document(ref_id)
    )

    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(
            status_code=404,
            detail=f"Entity '{ref_id}' không tồn tại trong worlds/{world_id}/{collection_name}.",
        )

    doc_ref.delete()
    logger.info("Entity deleted: worlds/%s/%s/%s", world_id, collection_name, ref_id)

    return MutationResponse(
        success=True,
        message=f"Entity '{ref_id}' đã bị xóa.",
    )


@router.patch(
    "/{world_id}/events/{event_id}",
    response_model=MutationResponse,
    summary="Admin edit event",
    description="Partial update một event trong world.",
)
async def update_event(
    world_id: str,
    event_id: str,
    request: UpdateEventRequest,
) -> MutationResponse:
    db = get_firestore_client()
    doc_ref = (
        db.collection("worlds")
        .document(world_id)
        .collection("events")
        .document(event_id)
    )

    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(
            status_code=404,
            detail=f"Event '{event_id}' không tồn tại trong worlds/{world_id}/events.",
        )

    # Filter out protected fields
    protected = {"event_id"}
    safe_updates = {k: v for k, v in request.updates.items() if k not in protected}

    if not safe_updates:
        raise HTTPException(status_code=400, detail="Không có fields hợp lệ để update.")

    doc_ref.update(safe_updates)
    logger.info("Event updated: worlds/%s/events/%s — fields: %s", world_id, event_id, list(safe_updates.keys()))

    return MutationResponse(
        success=True,
        message=f"Event '{event_id}' đã được cập nhật.",
    )


@router.delete(
    "/{world_id}/events/{event_id}",
    response_model=MutationResponse,
    summary="Admin xóa event",
    description="Xóa một event khỏi world.",
)
async def delete_event(
    world_id: str,
    event_id: str,
) -> MutationResponse:
    db = get_firestore_client()
    doc_ref = (
        db.collection("worlds")
        .document(world_id)
        .collection("events")
        .document(event_id)
    )

    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(
            status_code=404,
            detail=f"Event '{event_id}' không tồn tại trong worlds/{world_id}/events.",
        )

    doc_ref.delete()
    logger.info("Event deleted: worlds/%s/events/%s", world_id, event_id)

    return MutationResponse(
        success=True,
        message=f"Event '{event_id}' đã bị xóa.",
    )
