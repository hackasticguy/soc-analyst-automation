from app.models.incident import IncidentSeverity
from app.schemas.threat_intel import RiskScoreDetail


class RiskEngineService:
    """Calculates unified incident risk scores (0-100) using multi-variable SOC matrix."""

    SEVERITY_WEIGHTS = {
        IncidentSeverity.LOW: 15,
        IncidentSeverity.MEDIUM: 40,
        IncidentSeverity.HIGH: 75,
        IncidentSeverity.CRITICAL: 95,
    }

    @classmethod
    def calculate_risk_score(
        cls,
        severity: IncidentSeverity,
        ioc_reputation_score: int = 50,
        asset_criticality: float = 1.2,
        mitre_count: int = 2,
        ai_confidence: float = 0.9,
    ) -> RiskScoreDetail:
        base_score = cls.SEVERITY_WEIGHTS.get(severity, 50)
        
        # Weighted formula
        intel_impact = int(ioc_reputation_score * 0.25)
        mitre_impact = min(mitre_count * 5, 15)
        
        raw_score = (base_score + intel_impact + mitre_impact) * asset_criticality * ai_confidence
        composite = min(max(int(raw_score), 0), 100)

        if composite >= 85:
            level = "CRITICAL"
        elif composite >= 65:
            level = "HIGH"
        elif composite >= 35:
            level = "MEDIUM"
        else:
            level = "LOW"

        return RiskScoreDetail(
            composite_risk_score=composite,
            threat_severity_weight=round(base_score / 100.0, 2),
            asset_criticality_multiplier=asset_criticality,
            ioc_reputation_impact=intel_impact,
            risk_level=level,
        )
