from typing import Optional

from pydantic import Field

from app.models.base import BaseDocument


class User(BaseDocument):
    """
    Firedantic model representing a user profile stored in Firestore.

    Timestamps (created_at, updated_at) and the is_active soft-delete flag
    are inherited from BaseDocument — do NOT redefine them here.
    """

    __collection__ = "users"

    uid: str = Field(description="Firebase Auth UID")
    email: str = Field(description="User's email address from Firebase Auth")
    display_name: Optional[str] = Field(
        default=None,
        description="User-chosen display name. May be set during onboarding.",
    )
    phone_number: Optional[str] = Field(
        default=None,
        description="E.164-formatted phone number, populated from Firebase Auth.",
    )

    @classmethod
    def get_by_uid(cls, uid: str) -> Optional["User"]:
        """Lookup a user by their Firebase Auth UID. Returns None if not found."""
        results = cls.find(uid=uid)
        return results[0] if results else None

    @classmethod
    def get_by_email(cls, email: str) -> Optional["User"]:
        """Lookup a user by email address. Returns None if not found."""
        results = cls.find(email=email)
        return results[0] if results else None
