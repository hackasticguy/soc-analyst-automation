from typing import Any
from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.api import deps
from app.models.user import User
from app.schemas.auth import RefreshTokenRequest, Token
from app.schemas.user import UserCreate, UserResponse
from app.services import AuthService, UserService, AuditService

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_analyst(
    user_in: UserCreate, db: AsyncSession = Depends(deps.get_db)
) -> Any:
    """Register a new SOC analyst user account."""
    user = await UserService.create_user(db, user_in)
    await AuditService.log_action(
        db, action="USER_REGISTERED", entity_type="USER", entity_id=str(user.id), actor_user_id=user.id
    )
    return user


@router.post("/login", response_model=Token)
async def login_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(deps.get_db),
) -> Any:
    """OAuth2 compatible token login via AuthService."""
    user = await AuthService.authenticate_user(db, form_data.username, form_data.password)
    tokens = AuthService.generate_token_pair(user.email)
    await AuditService.log_action(
        db, action="USER_LOGIN_SUCCESS", entity_type="USER", entity_id=str(user.id), actor_user_id=user.id
    )
    return tokens


@router.post("/refresh", response_model=Token)
async def refresh_access_token(
    refresh_in: RefreshTokenRequest, db: AsyncSession = Depends(deps.get_db)
) -> Any:
    """Exchange a valid refresh token for a new access token."""
    from jose import jwt, JWTError
    from fastapi import HTTPException
    from app.core.config import settings
    from app.schemas.auth import TokenPayload

    try:
        payload = jwt.decode(refresh_in.refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        token_data = TokenPayload(**payload)
        if token_data.type != "refresh" or not token_data.sub:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token claims")

    user = await UserService.get_by_email(db, token_data.sub)
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User unavailable")

    return AuthService.generate_token_pair(user.email)


@router.get("/me", response_model=UserResponse)
async def read_user_me(current_user: User = Depends(deps.get_current_user)) -> Any:
    """Get current authenticated user profile."""
    return current_user
