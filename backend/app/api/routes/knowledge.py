"""
app/api/routes/knowledge.py

WRITE-ONLY routes for knowledge base management (documents, Q&A items, etc.).
File uploads are handled via Cloud Storage; processing is queued in Celery.
All business logic is delegated to KnowledgeService.

NOTE: No GET endpoints — frontend reads data directly from Firestore
via real-time listeners (onSnapshot).
"""

from fastapi import APIRouter, Depends, File, UploadFile, status

from app.core.security import get_current_user
from app.schemas.base import IDResponse

router = APIRouter(prefix="/knowledge", tags=["knowledge"])

# ❌ NO GET endpoints — frontend reads via Firestore onSnapshot


@router.post("/upload", response_model=IDResponse, status_code=status.HTTP_202_ACCEPTED)
def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    """
    Upload a document for processing.
    The file is stored in Cloud Storage and a Celery task is queued for ingestion.
    Returns the knowledge item ID immediately (processing is async).
    Frontend will see status updates via Firestore real-time listener.
    """
    from app.services.knowledge_service import KnowledgeService
    item_id = KnowledgeService.upload_and_queue(current_user["uid"], file)
    return IDResponse(id=item_id)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_knowledge_item(item_id: str, current_user: dict = Depends(get_current_user)):
    """Soft-delete a knowledge item."""
    from app.services.knowledge_service import KnowledgeService
    KnowledgeService.soft_delete(current_user["uid"], item_id)
