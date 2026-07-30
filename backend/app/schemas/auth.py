from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LoginRequest(BaseModel):
    """Schema for username/password authentication requests."""
    username: EmailStr = Field(..., description="User corporate email", example="analyst.l1@sentinelsoc.io")
    password: str = Field(..., description="User password", example="Secur3P@ssw0rd2026!")


class Token(BaseModel):
    """Bearer token response model returned upon successful authentication."""
    access_token: str = Field(..., description="JWT Access Token")
    refresh_token: str = Field(..., description="JWT Refresh Token")
    token_type: str = Field(default="bearer", description="Token Authorization Type")
    expires_in_seconds: int = Field(..., description="Access token lifetime in seconds")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "token_type": "bearer",
                "expires_in_seconds": 3600
            }
        }
    )


class RefreshTokenRequest(BaseModel):
    """Schema for requesting a new access token using a refresh token."""
    refresh_token: str = Field(..., description="Valid refresh JWT")


class TokenPayload(BaseModel):
    """Decoded JWT Token Claims Payload."""
    sub: Optional[str] = None
    type: Optional[str] = None
    exp: Optional[int] = None


class PasswordResetRequest(BaseModel):
    """Schema for initiating a password reset request."""
    email: EmailStr = Field(..., description="User corporate email")
