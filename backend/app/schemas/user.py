from pydantic import BaseModel
from app.schemas.base import BaseRequest, BaseResponse
from typing import Optional
from datetime import datetime

class UserCreate(BaseRequest):
    email: str
    display_name: str = ""

class UserUpdate(BaseRequest):
    display_name: Optional[str] = None
    photo_url: Optional[str] = None

class UserOut(BaseResponse):
    id: str
    uid: str
    email: str
    display_name: str
    role: str
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True
