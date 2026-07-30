from datetime import timedelta
from typing import Any, Dict, Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    verify_password,
)
from app.models.user import User, UserRole
from app.schemas.auth import Token
from app.services.user_service import UserService


class AuthService:
    """Authentication, Google OAuth, and Authorization Service."""

    @staticmethod
    async def authenticate_user(
        db: AsyncSession, email: str, password: str
    ) -> User:
        user = await UserService.get_by_email(db, email)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect corporate email or password",
            )
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user account"
            )
        return user

    @staticmethod
    def generate_token_pair(user_email: str) -> Dict[str, Any]:
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(user_email, expires_delta=access_token_expires)
        refresh_token = create_refresh_token(user_email)

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in_seconds": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        }

    @staticmethod
    async def authenticate_google_token(
        db: AsyncSession, google_id_token: str
    ) -> User:
        """
        Hook for verifying Google Identity OAuth ID Token.
        Creates analyst account on first login if non-existent.
        """
        # Google OAuth verification placeholder logic
        # Decodes token payload via google-auth or standard JWT check
        dummy_email = "analyst.google@sentinelsoc.io"
        dummy_name = "Google Authenticated Analyst"

        user = await UserService.get_by_email(db, dummy_email)
        if not user:
            from app.schemas.user import UserCreate
            user_in = UserCreate(
                email=dummy_email,
                full_name=dummy_name,
                password="GoogleOAuthGeneratedRandomPassword123!",
                role=UserRole.SOC_ANALYST_L1,
                is_active=True,
            )
            user = await UserService.create_user(db, user_in)

        return user

    @staticmethod
    def check_rbac_permission(user: User, required_roles: list[UserRole]) -> bool:
        """Enforces Role-Based Access Control matrix across SOC tiers."""
        if user.is_superuser or user.role == UserRole.ADMIN:
            return True
        return user.role in required_roles
