from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class RiskScoreDetail(BaseModel):
    """Detailed risk scoring matrix breakdown."""
    composite_risk_score: int = Field(..., ge=0, le=100, description="Overall incident risk score (0-100)", example=88)
    threat_severity_weight: float = Field(..., example=0.35)
    asset_criticality_multiplier: float = Field(..., example=1.5)
    ioc_reputation_impact: int = Field(..., example=25)
    risk_level: str = Field(..., example="CRITICAL")


class IPEnrichmentResponse(BaseModel):
    """Response payload for IP threat intelligence query."""
    ip_address: str = Field(..., example="185.220.101.5")
    abuse_confidence_score: int = Field(..., ge=0, le=100, example=98)
    country_code: str = Field(..., example="RU")
    country_name: str = Field(..., example="Russian Federation")
    isp: str = Field(..., example="TOR Exit Node Network")
    domain_names: List[str] = Field(default_factory=list)
    total_reports: int = Field(default=0)
    is_whitelisted: bool = Field(default=False)


class DomainEnrichmentResponse(BaseModel):
    """Response payload for Domain threat intelligence query."""
    domain: str = Field(..., example="malicious-phish-domain.com")
    threat_classification: str = Field(..., example="Phishing / C2 Server")
    reputation_score: int = Field(..., ge=0, le=100, example=92)
    created_date: Optional[str] = None
    registrar: Optional[str] = None
    ip_resolutions: List[str] = Field(default_factory=list)


class HashEnrichmentResponse(BaseModel):
    """Response payload for Sha256 File Hash threat intelligence query."""
    sha256: str = Field(..., example="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
    malicious_detections_count: int = Field(..., example=54)
    total_engines_count: int = Field(..., example=72)
    threat_category: str = Field(..., example="Ransomware / LockBit 3.0")
    file_type: Optional[str] = Field(None, example="Win32 EXE")


class ThreatIntelQuery(BaseModel):
    """Unified threat query request schema."""
    ioc_type: str = Field(..., example="IP_ADDRESS")
    value: str = Field(..., example="185.220.101.5")
