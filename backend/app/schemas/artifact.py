from datetime import datetime
import uuid
from typing import Any, Dict, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.models.incident import ArtifactType


class ArtifactBase(BaseModel):
    """Base Indicator of Compromise (IOC) Artifact Schema."""
    type: ArtifactType = Field(..., description="IOC Type Classification")
    value: str = Field(..., min_length=1, max_length=500, description="IOC String Value (IP, Domain, Hash)", example="185.220.101.5")


class ArtifactCreate(ArtifactBase):
    """Schema for attaching a new IOC Artifact to an Incident."""
    incident_id: uuid.UUID = Field(..., description="Associated Incident UUID")


class ArtifactResponse(ArtifactBase):
    """Schema for returning enriched IOC artifact details."""
    id: uuid.UUID
    incident_id: uuid.UUID
    reputation_score: Optional[int] = Field(None, ge=0, le=100, description="Maliciousness Score (0-100)")
    reputation_provider: Optional[str] = Field(None, description="Enrichment provider (e.g., VirusTotal, AbuseIPDB)")
    enrichment_details: Optional[Dict[str, Any]] = Field(None, description="Raw provider JSON payload")
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IOCEnrichmentRequest(BaseModel):
    """Schema for requesting real-time threat intelligence lookup for an IOC."""
    artifact_type: ArtifactType
    value: str = Field(..., min_length=1, max_length=500)
