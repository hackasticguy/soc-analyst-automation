import uuid
from typing import Any, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.audit import AuditLog
from app.core.logging import logger


class AuditService:
    """Service for recording SOC analyst and system security audit trails."""

    @staticmethod
    async def log_action(
        db: AsyncSession,
        action: str,
        entity_type: str,
        entity_id: Optional[str] = None,
        actor_user_id: Optional[uuid.UUID] = None,
        ip_address: Optional[str] = None,
        details: Optional[Dict[str, Any]] = None,
    ) -> AuditLog:
        audit_entry = AuditLog(
            action=action,
            entity_type=entity_type,
            entity_id=str(entity_id) if entity_id else None,
            actor_user_id=actor_user_id,
            ip_address=ip_address,
            details=details or {},
        )
        db.add(audit_entry)
        await db.commit()
        await db.refresh(audit_entry)
        logger.info(
            "Audit trail recorded",
            action=action,
            entity_type=entity_type,
            actor_user_id=str(actor_user_id) if actor_user_id else "SYSTEM",
        )
        return audit_entry
