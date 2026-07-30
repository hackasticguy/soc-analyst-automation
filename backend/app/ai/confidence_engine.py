from typing import Any, Dict, List
from pydantic import BaseModel


class ConfidenceFactors(BaseModel):
    threat_intel_reputation_score: float  # 0 to 100
    mitre_confidence_score: float  # 0 to 100
    ioc_quality_score: float  # 0 to 100
    ai_certainty_score: float  # 0 to 100
    evidence_completeness_score: float  # 0 to 100


class ConfidenceBreakdown(BaseModel):
    composite_confidence_score: float  # 0 to 100
    confidence_level: str  # HIGH / MEDIUM / LOW
    factor_breakdown: ConfidenceFactors
    explanation: str


class ConfidenceEngine:
    """Calculates weighted composite confidence scores (0-100) for AI SOC investigations."""

    WEIGHT_THREAT_INTEL = 0.25
    WEIGHT_MITRE = 0.20
    WEIGHT_IOC_QUALITY = 0.20
    WEIGHT_AI_CERTAINTY = 0.20
    WEIGHT_EVIDENCE = 0.15

    @classmethod
    def calculate_confidence(
        cls,
        threat_intel_reputation: float = 85.0,
        mitre_mappings: List[Dict[str, Any]] = None,
        extracted_iocs_count: int = 2,
        ai_model_confidence: float = 0.90,
        has_raw_logs: bool = True,
    ) -> ConfidenceBreakdown:
        """Computes weighted composite score and explanation."""
        # AI certainty (0.0 to 1.0 -> 0 to 100)
        ai_certainty_score = ai_model_confidence * 100.0 if ai_model_confidence <= 1.0 else ai_model_confidence

        # MITRE confidence
        mitre_score = 50.0
        if mitre_mappings:
            scores = [m.get("confidence_score", 0.8) for m in mitre_mappings]
            avg_mitre = (sum(scores) / len(scores)) if scores else 0.8
            mitre_score = avg_mitre * 100.0 if avg_mitre <= 1.0 else avg_mitre

        # IOC quality score
        ioc_quality_score = min(extracted_iocs_count * 25.0, 100.0)

        # Evidence completeness
        evidence_completeness_score = 90.0 if has_raw_logs else 50.0

        composite = (
            (threat_intel_reputation * cls.WEIGHT_THREAT_INTEL)
            + (mitre_score * cls.WEIGHT_MITRE)
            + (ioc_quality_score * cls.WEIGHT_IOC_QUALITY)
            + (ai_certainty_score * cls.WEIGHT_AI_CERTAINTY)
            + (evidence_completeness_score * cls.WEIGHT_EVIDENCE)
        )

        composite_score = round(composite, 2)

        if composite_score >= 80:
            level = "HIGH"
        elif composite_score >= 50:
            level = "MEDIUM"
        else:
            level = "LOW"

        explanation = (
            f"Confidence calculated as {composite_score}% ({level}). "
            f"Threat Intel reputation contributes {cls.WEIGHT_THREAT_INTEL * 100}%, "
            f"MITRE mapping alignment contributes {cls.WEIGHT_MITRE * 100}%, "
            f"and AI model certainty contributes {cls.WEIGHT_AI_CERTAINTY * 100}%."
        )

        return ConfidenceBreakdown(
            composite_confidence_score=composite_score,
            confidence_level=level,
            factor_breakdown=ConfidenceFactors(
                threat_intel_reputation_score=threat_intel_reputation,
                mitre_confidence_score=mitre_score,
                ioc_quality_score=ioc_quality_score,
                ai_certainty_score=ai_certainty_score,
                evidence_completeness_score=evidence_completeness_score,
            ),
            explanation=explanation,
        )
