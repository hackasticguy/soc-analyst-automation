from datetime import datetime
import uuid
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class MitreAttackMapping(BaseModel):
    """MITRE ATT&CK Framework Mapping Model."""
    tactic_id: str = Field(..., example="TA0001", description="MITRE Tactic ID")
    tactic_name: str = Field(..., example="Initial Access", description="Tactic Name")
    technique_id: str = Field(..., example="T1078", description="MITRE Technique ID")
    technique_name: str = Field(..., example="Valid Accounts", description="Technique Name")
    confidence_score: float = Field(..., ge=0.0, le=1.0, example=0.95, description="AI Confidence Level")


class AITriageReport(BaseModel):
    """Gemini 3.6 Flash Automated Security Incident Triage Output Schema."""
    incident_id: uuid.UUID
    threat_actor_type: str = Field(..., example="APT / Automated Botnet")
    attack_summary: str = Field(..., example="Correlated SSH brute force attempts with suspicious credential stuffing pattern.")
    confidence_score: float = Field(..., ge=0.0, le=1.0, example=0.92)
    mitre_mappings: List[MitreAttackMapping] = Field(default_factory=list)
    recommended_actions: List[str] = Field(default_factory=list, example=["Block Source IP 185.220.101.5", "Force password reset for 'root' user"])
    root_cause_analysis: str = Field(..., example="Exposed SSH port on public subnet without IP rate-limiting.")
    analyzed_at: datetime


class InvestigateRequest(BaseModel):
    """Request to trigger Gemini AI automated investigation on an incident."""
    incident_id: uuid.UUID = Field(..., description="UUID of incident to investigate")


class PlaybookStepExecute(BaseModel):
    """Request schema for executing a specific SOAR playbook step."""
    incident_id: uuid.UUID
    step_id: str = Field(..., example="STEP-101", description="ID of step to execute")


class TimelineEvent(BaseModel):
    """Chronological event representation in incident investigation timeline."""
    event_id: str
    timestamp: datetime
    source: str = Field(..., example="SIEM / Firewall")
    event_type: str = Field(..., example="CONNECTION_FAILED")
    description: str
    severity: str = Field(default="INFO")
    metadata: Optional[Dict[str, Any]] = None


class CopilotQueryRequest(BaseModel):
    """Schema for interacting with SentinelSOC AI Copilot Analyst."""
    user_query: str = Field(..., min_length=2, example="Explain why IP 185.220.101.5 is considered malicious and suggest firewall rule.")
    incident_id: Optional[uuid.UUID] = Field(None, description="Optional associated incident context")


class CopilotQueryResponse(BaseModel):
    """Response returned by SentinelSOC AI Copilot."""
    response_text: str
    suggested_actions: List[str] = Field(default_factory=list)
    referenced_iocs: List[str] = Field(default_factory=list)
