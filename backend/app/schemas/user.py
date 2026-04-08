"""
app/schemas/user.py

Request schemas for the Users domain (write operations only).

NOTE: No Response schemas needed — frontend reads user data directly
from Firestore via real-time listeners (onSnapshot).
"""

from typing import Optional
from pydantic import Field
from app.schemas.base import BaseRequest


class UserUpdate(BaseRequest):
    display_name: Optional[str] = Field(None, min_length=1, max_length=100)
    phone_number: Optional[str] = Field(None, description="E.164 format, e.g. +84901234567")
