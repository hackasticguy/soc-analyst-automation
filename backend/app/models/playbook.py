import enum
import uuid
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, Enum, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base


class PlaybookStatus(str, enum.Enum):
    PENDING = "PENDING"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class Playbook(Base):
    """
    Automated Security Orchestration, Automation, and Response (SOAR) Playbook Definition.
    """
    __tablename__ = "playbooks"

    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    attack_vector: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    is_automated: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    steps: Mapped[List[Dict[str, Any]]] = mapped_column(JSONB, default=list, nullable=False)

    executions: Mapped[List["PlaybookExecution"]] = relationship(
        "PlaybookExecution", back_populates="playbook", cascade="all, delete-orphan"
    )


class PlaybookExecution(Base):
    """
    Execution History Log for SOAR Playbook runs against specific incidents.
    """
    __tablename__ = "playbook_executions"

    playbook_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("playbooks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    incident_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    status: Mapped[PlaybookStatus] = mapped_column(
        Enum(PlaybookStatus, name="playbook_status_enum"),
        default=PlaybookStatus.PENDING,
        nullable=False,
    )
    execution_details: Mapped[Dict[str, Any]] = mapped_column(JSONB, default=dict, nullable=False)
    executed_by_user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    playbook: Mapped["Playbook"] = relationship("Playbook", back_populates="executions")
