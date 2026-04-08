# app/schemas/__init__.py
# Re-export commonly used base classes for convenience.
from app.schemas.base import (
    BaseRequest,
    BaseResponse,
    PaginationParams,
    PaginatedResponse,
    ErrorResponse,
    IDResponse,
    StatusResponse,
)

__all__ = [
    "BaseRequest",
    "BaseResponse",
    "PaginationParams",
    "PaginatedResponse",
    "ErrorResponse",
    "IDResponse",
    "StatusResponse",
]
