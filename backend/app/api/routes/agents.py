"""
app/api/routes/agents.py

WRITE-ONLY routes for agent configuration management.
All business logic is delegated to AgentService.

NOTE: No GET endpoints — frontend reads data directly from Firestore
via real-time listeners (onSnapshot).
"""

from fastapi import APIRouter, Depends, status

from app.core.security import get_current_user
from app.schemas.agent import AgentConfigCreate, AgentConfigUpdate
from app.schemas.base import IDResponse, StatusResponse

router = APIRouter(prefix="/agents", tags=["agents"])

# ❌ NO GET endpoints — frontend reads via Firestore onSnapshot


@router.post("/", response_model=IDResponse, status_code=status.HTTP_201_CREATED)
def create_agent(
    payload: AgentConfigCreate,
    current_user: dict = Depends(get_current_user),
):
    """Create a new agent config for the current user."""
    from app.services.agent_service import AgentService
    return AgentService.create(current_user["uid"], payload)


@router.patch("/{agent_id}", response_model=StatusResponse)
def update_agent(
    agent_id: str,
    payload: AgentConfigUpdate,
    current_user: dict = Depends(get_current_user),
):
    """Partially update an agent config."""
    from app.services.agent_service import AgentService
    return AgentService.update(current_user["uid"], agent_id, payload)


@router.delete("/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent(agent_id: str, current_user: dict = Depends(get_current_user)):
    """Soft-delete an agent config."""
    from app.services.agent_service import AgentService
    AgentService.soft_delete(current_user["uid"], agent_id)
