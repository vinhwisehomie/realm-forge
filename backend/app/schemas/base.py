"""
app/schemas/base.py

Base Pydantic schemas shared across all API request/response models.

Hierarchy:
    BaseRequest  — base for all incoming request bodies (Create, Update, Patch)
    BaseResponse — base for all outgoing response bodies

Shared utility schemas:
    PaginationParams   — query params for list endpoints
    PaginatedResponse  — generic list wrapper with total count
    ErrorResponse      — standard error envelope returned by exception handlers
    IDResponse         — minimal response carrying only the resource ID
    StatusResponse     — minimal response carrying a human-readable status message
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Generic, Optional, TypeVar

from pydantic import BaseModel, ConfigDict, Field

# Generic type variable used by PaginatedResponse[T]
T = TypeVar("T")


# --------------------------------------------------------------------------- #
# Base Request                                                                 #
# --------------------------------------------------------------------------- #


class BaseRequest(BaseModel):
    """
    Root base class for all API request schemas (Create / Update / Patch).

    All concrete request schemas should inherit from this class:

        class AgentConfigCreate(BaseRequest):
            agent_type: str
            display_name: str

    Config:
        - str_strip_whitespace: leading/trailing whitespace is stripped.
        - validate_default: validators run even on default values.
    """

    model_config = ConfigDict(
        str_strip_whitespace=True,
        validate_default=True,
        # Allow extra fields to pass through without error (useful for forward
        # compatibility).  Change to "forbid" for stricter validation.
        extra="ignore",
    )


# --------------------------------------------------------------------------- #
# Base Response                                                                #
# --------------------------------------------------------------------------- #


class BaseResponse(BaseModel):
    """
    Root base class for all API response schemas.

    All concrete response schemas should inherit from this class:

        class AgentConfigResponse(BaseResponse):
            agent_type: str
            display_name: str

    Config:
        - from_attributes: enables construction from ORM / Firedantic objects
          via AgentConfigResponse.model_validate(agent_instance).
        - populate_by_name: allows both field name and alias for construction.
    """

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )


# --------------------------------------------------------------------------- #
# Shared Response Fields mixin                                                 #
# --------------------------------------------------------------------------- #


class TimestampedResponse(BaseResponse):
    """
    Mixin for responses that expose audit timestamps.

    Inherit alongside BaseResponse:
        class AgentConfigResponse(TimestampedResponse):
            ...
    """

    created_at: datetime = Field(description="UTC timestamp when the resource was created.")
    updated_at: Optional[datetime] = Field(
        default=None,
        description="UTC timestamp of the last update, or null if never updated.",
    )


# --------------------------------------------------------------------------- #
# Pagination                                                                   #
# --------------------------------------------------------------------------- #


class PaginationParams(BaseModel):
    """
    Standard query parameters for paginated list endpoints.

    Usage in a route:
        @router.get("/", response_model=PaginatedResponse[AgentConfigResponse])
        def list_agents(
            pagination: PaginationParams = Depends(),
            current_user: dict = Depends(get_current_user),
        ):
            ...
    """

    page: int = Field(default=1, ge=1, description="1-indexed page number.")
    page_size: int = Field(
        default=20, ge=1, le=100, description="Number of items per page (max 100)."
    )

    @property
    def offset(self) -> int:
        """Zero-based offset for Firestore / SQL queries."""
        return (self.page - 1) * self.page_size


class PaginatedResponse(BaseResponse, Generic[T]):
    """
    Generic paginated list response wrapper.

    Usage:
        response_model=PaginatedResponse[AgentConfigResponse]
    """

    items: list[T] = Field(description="List of items for the current page.")
    total: int = Field(description="Total number of matching items across all pages.")
    page: int = Field(description="Current page number (1-indexed).")
    page_size: int = Field(description="Number of items returned per page.")
    has_next: bool = Field(description="True if there is at least one more page.")

    @classmethod
    def build(
        cls,
        items: list[T],
        total: int,
        page: int,
        page_size: int,
    ) -> "PaginatedResponse[T]":
        """Convenience constructor."""
        return cls(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            has_next=(page * page_size) < total,
        )


# --------------------------------------------------------------------------- #
# Standard Error Response                                                      #
# --------------------------------------------------------------------------- #


class ErrorDetail(BaseModel):
    """Single validation error detail."""

    loc: list[str | int] = Field(description="Location path of the error (field name chain).")
    msg: str = Field(description="Human-readable error message.")
    type: str = Field(description="Pydantic error type identifier.")


class ErrorResponse(BaseResponse):
    """
    Standard error envelope.  Returned by global exception handlers in main.py.

    Example:
        {
            "detail": "Maximum of 4 agents allowed per user.",
            "code": "AGENT_LIMIT_EXCEEDED",
            "errors": []
        }
    """

    detail: str = Field(description="Short, human-readable error summary.")
    code: Optional[str] = Field(
        default=None,
        description="Machine-readable error code (UPPER_SNAKE_CASE).",
    )
    errors: list[ErrorDetail] = Field(
        default_factory=list,
        description="Detailed per-field validation errors (filled by 422 handlers).",
    )


# --------------------------------------------------------------------------- #
# Minimal utility responses                                                    #
# --------------------------------------------------------------------------- #


class IDResponse(BaseResponse):
    """
    Minimal response returned after resource creation when the full object
    is not needed — e.g. async creation where the resource is not yet ready.

    Example:
        return IDResponse(id=new_agent.id)
    """

    id: str = Field(description="Unique identifier of the created/affected resource.")


class StatusResponse(BaseResponse):
    """
    Minimal response for operations that only need to communicate success.

    Example:
        return StatusResponse(status="deleted", message="Agent removed successfully.")
    """

    status: str = Field(description="Short status string, e.g. 'ok', 'deleted', 'queued'.")
    message: Optional[str] = Field(
        default=None,
        description="Optional human-readable elaboration of the status.",
    )
    data: Optional[dict[str, Any]] = Field(
        default=None,
        description="Optional arbitrary payload for lightweight ad-hoc responses.",
    )
