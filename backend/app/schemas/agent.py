"""
app/schemas/agent.py

Request schemas for the Agents domain (write operations only).

NOTE: No Response schemas needed — frontend reads agent data directly
from Firestore via real-time listeners (onSnapshot).
"""

from typing import Optional
from pydantic import Field
from app.schemas.base import BaseRequest


class AgentConfigCreate(BaseRequest):
    agent_type: str = Field(..., pattern="^(chat|voice|analyst|growth)$")
    display_name: str = Field(..., min_length=1, max_length=100)
    config: dict = Field(default_factory=dict)


class AgentConfigUpdate(BaseRequest):
    display_name: Optional[str] = Field(None, min_length=1, max_length=100)
    is_active: Optional[bool] = None
    config: Optional[dict] = None
