from pydantic import BaseModel, ConfigDict
from typing import Optional, Generic, TypeVar, List

T = TypeVar("T")

class BaseRequest(BaseModel):
    model_config = ConfigDict(extra='ignore')

class BaseResponse(BaseModel):
    pass

class PaginatedResponse(BaseResponse, Generic[T]):
    items: List[T]
    total: int
    page: int
    size: int
