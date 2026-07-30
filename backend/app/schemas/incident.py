from datetime import datetime
import uuid
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.models.incident import IncidentSeverity, IncidentStatus
from app.schemas.artifact import ArtifactResponse


class IncidentBase(BaseModel):
    """Base Security Incident Schema."""
    title: str = Field(..., min_length=3, max_length=255, example="SSH Brute Force Attack Detected")
    severity: IncidentSeverity = Field(default=IncidentSeverity.MEDIUM, example=IncidentSeverity.HIGH)
    category: str = Field(..., min_length=2, max_length=100, example="Unauthorized Access / Brute Force")
    description: str = Field(..., min_length=5, example="Multiple failed SSH login attempts detected from unknown IP within 30s")
    source_ip: Optional[str] = Field(None, example="192.168.1.45")
    destination_ip: Optional[str] = Field(None, example="10.0.0.12")
    affected_host: Optional[str] = Field(None, example="prod-auth-service-01")
    affected_user: Optional[str] = Field(None, example="root")


class IncidentCreate(IncidentBase):
    """Schema for ingesting a new security incident from SIEM/EDR or simulation."""
    raw_logs: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="Raw telemetry logs array")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "title": "SSH Brute Force Attack Detected",
                "severity": "HIGH",
                "category": "Authentication",
                "description": "500 failed root SSH logins from IP 185.220.101.5",
                "source_ip": "185.220.101.5",
                "destination_ip": "10.0.0.12",
                "affected_host": "prod-auth-service-01",
                "affected_user": "root",
                "raw_logs": [{"timestamp": "2026-07-28T02:00:00Z", "event": "FAILED_LOGIN", "ip": "185.220.101.5"}]
            }
        }
    )


class IncidentStatusUpdate(BaseModel):
    """Schema for updating an incident's triage status or adding analyst notes."""
    status: IncidentStatus = Field(..., example=IncidentStatus.INVESTIGATING)
    notes: Optional[str] = Field(None, example="Escalating to L2 for host isolation check.")


class IncidentUpdate(BaseModel):
    """Schema for general incident modification."""
    title: Optional[str] = None
    severity: Optional[IncidentSeverity] = None
    status: Optional[IncidentStatus] = None
    category: Optional[str] = None
    description: Optional[str] = None
    notes: Optional[str] = None


class IncidentResponse(IncidentBase):
    """Complete Incident Detail Response Model including Gemini AI triage output."""
    id: uuid.UUID
    incident_code: str
    status: IncidentStatus
    raw_logs: List[Dict[str, Any]]
    ai_triage: Optional[Dict[str, Any]] = None
    playbook_steps: List[Dict[str, Any]] = Field(default_factory=list)
    notes: Optional[str] = None
    artifacts: List[ArtifactResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IncidentListResponse(BaseModel):
    """Paginated list container for Incident Stream UI views."""
    total: int
    data: List[IncidentResponse]


class AttackSimulationRequest(BaseModel):
    """Schema for triggering automated cyber attack simulations."""
    attack_type: str = Field(
        ...,
        description="Type of attack to simulate",
        example="SSH_BRUTE_FORCE",
    )
