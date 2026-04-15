from app.models.base import BaseDocument
from typing import Optional
from datetime import datetime

class User(BaseDocument):
    __collection__ = "users"
    
    uid: str
    email: str
    display_name: str = ""
    photo_url: Optional[str] = None
    role: str = "user"
    is_active: bool = True
    last_login: Optional[datetime] = None
