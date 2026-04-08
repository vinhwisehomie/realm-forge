"""
app/api/routes/users.py

WRITE-ONLY routes for user profile management.
All business logic is delegated to UserService.

NOTE: No GET endpoints — frontend reads user profile directly from Firestore
via real-time listeners (onSnapshot).
"""

from fastapi import APIRouter, Depends, status

from app.core.security import get_current_user
from app.schemas.base import IDResponse, StatusResponse
from app.schemas.user import UserUpdate

router = APIRouter(prefix="/users", tags=["users"])

# ❌ NO GET endpoints — frontend reads via Firestore onSnapshot


@router.post("/me", response_model=IDResponse, status_code=status.HTTP_201_CREATED)
def ensure_user(current_user: dict = Depends(get_current_user)):
    """
    Ensure the authenticated user has a Firestore profile (upsert).
    Called once on first login. Frontend reads the profile via Firestore real-time.
    """
    from app.services.user_service import UserService
    user = UserService.get_or_create(current_user)
    return IDResponse(id=user.id)


@router.patch("/me", response_model=StatusResponse)
def update_me(
    payload: UserUpdate,
    current_user: dict = Depends(get_current_user),
):
    """Update the authenticated user's profile."""
    from app.services.user_service import UserService
    UserService.update(current_user["uid"], payload)
    return StatusResponse(status="updated", message="Profile updated successfully.")


@router.delete("/me", response_model=StatusResponse, status_code=status.HTTP_200_OK)
def delete_me(current_user: dict = Depends(get_current_user)):
    """Soft-delete the authenticated user's account."""
    from app.services.user_service import UserService
    UserService.soft_delete(current_user["uid"])
    return StatusResponse(status="deleted", message="Account deactivated successfully.")
