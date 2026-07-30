import enum
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import DateTime, Enum, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base


class IncidentSeverity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class IncidentStatus(str, enum.Enum):
    NEW = "NEW"
    TRIAGED = "TRIAGED"
    INVESTIGATING = "INVESTIGATING"
    CONTAINED = "CONTAINED"
    RESOLVED = "RESOLVED"
    FALSE_POSITIVE = "FALSE_POSITIVE"


class Incident(Base):
    """
    Core Security Incident Entity in SentinelSOC.
    Stores threat telemetry, SIEM alert data, Gemini AI triage outputs, and playbook steps.
    """
    __tablename__ = "incidents"

    incident_code: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    severity: Mapped[IncidentSeverity] = mapped_column(
        Enum(IncidentSeverity, name="incident_severity_enum"),
        default=IncidentSeverity.MEDIUM,
        nullable=False,
        index=True,
    )
    status: Mapped[IncidentStatus] = mapped_column(
        Enum(IncidentStatus, name="incident_status_enum"),
        default=IncidentStatus.NEW,
        nullable=False,
        index=True,
    )
    source_ip: Mapped[Optional[str]] = mapped_column(String(45), nullable=True, index=True)
    destination_ip: Mapped[Optional[str]] = mapped_column(String(45), nullable=True)
    affected_host: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, index=True)
    affected_user: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    # JSON Storage for raw telemetry & Gemini AI investigation output
    raw_logs: Mapped[List[Dict[str, Any]]] = mapped_column(JSONB, default=list, nullable=False)
    ai_triage: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONB, nullable=True)
    playbook_steps: Mapped[List[Dict[str, Any]]] = mapped_column(JSONB, default=list, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    artifacts: Mapped[List["Artifact"]] = relationship("Artifact", back_populates="incident", cascade="all, delete-orphan")


class ArtifactType(str, enum.Enum):
    IP_ADDRESS = "IP_ADDRESS"
    DOMAIN = "DOMAIN"
    URL = "URL"
    FILE_HASH_SHA256 = "FILE_HASH_SHA256"
    USER_ACCOUNT = "USER_ACCOUNT"
    PROCESS_NAME = "PROCESS_NAME"


class Artifact(Base):
    """
    IOC (Indicator of Compromise) Artifact linked to a specific Security Incident.
    """
    __tablename__ = "artifacts"

    incident_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    type: Mapped[ArtifactType] = mapped_column(
        Enum(ArtifactType, name="artifact_type_enum"), nullable=False
    )
    value: Mapped[str] = mapped_column(String(500), nullable=False, index=True)
    reputation_score: Mapped[Optional[int]] = mapped_column(nullable=True)
    reputation_provider: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    enrichment_details: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONB, nullable=True)

    incident: Mapped["Incident"] = relationship("Incident", back_populates="artifacts")
