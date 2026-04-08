"""
app/models/base.py

Base Firedantic document model.
All domain-specific models should inherit from BaseDocument instead of
directly from firedantic.Model. This ensures consistent timestamp handling
and provides shared utility methods across the entire codebase.
"""

from datetime import datetime, timezone
from typing import Any, Optional

from firedantic import Model
from pydantic import Field


def _utcnow() -> datetime:
    """Return current UTC time (timezone-aware)."""
    return datetime.now(tz=timezone.utc)


class BaseDocument(Model):
    """
    Abstract base class for all Firedantic (Firestore) models.

    Provides:
    - created_at / updated_at timestamps (UTC, timezone-aware)
    - is_active soft-delete flag
    - to_dict() helper for serialisation
    - update() helper that auto-stamps updated_at

    Usage:
        class AgentConfig(BaseDocument):
            __collection__ = "agent_configs"
            user_id: str
            ...
    """

    # ------------------------------------------------------------------ #
    # NOTE: __collection__ MUST be overridden in every concrete subclass. #
    # Leaving it blank raises an error at runtime.                        #
    # ------------------------------------------------------------------ #
    __collection__: str = ""  # type: ignore[assignment]

    created_at: datetime = Field(
        default_factory=_utcnow,
        description="UTC timestamp when the document was first created.",
    )
    updated_at: Optional[datetime] = Field(
        default=None,
        description="UTC timestamp of the last modification. None until the first update.",
    )
    is_active: bool = Field(
        default=True,
        description="Soft-delete flag. False = logically deleted.",
    )

    # ------------------------------------------------------------------ #
    # Helpers                                                              #
    # ------------------------------------------------------------------ #

    def stamp_updated(self) -> None:
        """Set updated_at to the current UTC time. Call before save()."""
        self.updated_at = _utcnow()

    def update_fields(self, **kwargs: Any) -> None:
        """
        Bulk-update arbitrary fields, then stamp updated_at and persist.

        Example:
            agent.update_fields(display_name="New Name", is_active=False)
        """
        for field, value in kwargs.items():
            if hasattr(self, field):
                setattr(self, field, value)
        self.stamp_updated()
        self.save()

    def soft_delete(self) -> None:
        """Mark the document as inactive (soft delete) and persist."""
        self.is_active = False
        self.stamp_updated()
        self.save()

    def to_dict(self) -> dict[str, Any]:
        """Return a plain dict representation suitable for JSON serialisation."""
        return self.model_dump()

    class Config:
        # Allow population of fields by both alias and original name.
        populate_by_name = True
        # Ensure datetime objects are serialised in ISO 8601 format.
        json_encoders = {datetime: lambda dt: dt.isoformat()}
