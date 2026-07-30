from datetime import datetime
import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from app.models.user import UserRole


class UserBase(BaseModel):
    """Base shared user attributes."""
    email: EmailStr = Field(..., description="User corporate email address", example="analyst.l1@sentinelsoc.io")
    full_name: str = Field(..., min_length=2, max_length=255, description="Full name of analyst", example="Alex Rivera")
    role: UserRole = Field(default=UserRole.SOC_ANALYST_L1, description="SOC Role Assignment")
    is_active: bool = Field(default=True, description="Account active status flag")


class UserCreate(UserBase):
    """Schema for registering or creating a new SOC user."""
    password: str = Field(..., min_length=8, max_length=128, description="Plaintext password", example="Secur3P@ssw0rd2026!")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "email": "analyst.l1@sentinelsoc.io",
                "full_name": "Alex Rivera",
                "role": "SOC_ANALYST_L1",
                "is_active": True,
                "password": "Secur3P@ssw0rd2026!"
            }
        }
    )


class UserUpdate(BaseModel):
    """Schema for updating an existing user's profile."""
    email: Optional[EmailStr] = None
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(None, min_length=8, max_length=128)


class UserResponse(UserBase):
    """Sanitized HTTP JSON response schema for user entities."""
    id: uuid.UUID
    is_superuser: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
