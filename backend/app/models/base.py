from firedantic import Model
from typing import Optional
from datetime import datetime

class BaseDocument(Model):
    """
    Base class for all Firedantic Models.
    Các thuộc tính chung cho mọi document có thể định nghĩa ở đây.
    """
    id: Optional[str] = None
    created_at: datetime = datetime.now()
    updated_at: datetime = datetime.now()
    
    class Config:
        arbitrary_types_allowed = True
