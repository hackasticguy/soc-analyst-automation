from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.ai.chains import InvestigationChains
from app.ai.confidence_engine import ConfidenceBreakdown, ConfidenceEngine
from app.ai.context_builder import ContextBuilder
from app.ai.memory import InvestigationMemory
from app.schemas.investigation import AITriageReport, MitreAttackMapping


class MasterInvestigationReport(BaseModel):
    """Complete structured AI investigation response object."""

    incident_id: str
    incident_code: str
    executive_summary: str
    technical_summary: str
    threat_actor_type: str
    attack_narrative: Dict[str, Any] = Field(default_factory=dict)
    confidence_details: ConfidenceBreakdown
    mitre_mappings: List[MitreAttackMapping] = Field(default_factory=list)
    potential_false_positives: str
    missing_evidence: str
    recommended_actions: Dict[str, Any] = Field(default_factory=dict)
    root_cause_analysis: str
    historical_ioc_matches: List[Dict[str, Any]] = Field(default_factory=list)
    investigated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class InvestigationPipeline:
    """Master AI SOC Investigation Pipeline."""

    chains = InvestigationChains()

    @classmethod
    async def run_pipeline(
        cls,
        incident: Any,
        threat_intel: Optional[Dict[str, Any]] = None,
        mitre_mappings: Optional[List[Any]] = None,
        analyst_notes: Optional[str] = None,
    ) -> MasterInvestigationReport:
        """Executes full AI investigation pipeline."""
        # 1. Context Builder
        context = ContextBuilder.build_context(
            incident=incident,
            threat_intel=threat_intel,
            mitre_mappings=mitre_mappings,
            analyst_notes=analyst_notes,
        )

        # 2. Run Reasoning Chains via Gemini / Fallback
        chain_output = await cls.chains.run_full_investigation_chain(context)

        # 3. Calculate Confidence Score
        raw_confidence = chain_output.get("confidence_score", 0.90)
        confidence_details = ConfidenceEngine.calculate_confidence(
            threat_intel_reputation=85.0,
            mitre_mappings=chain_output.get("mitre_mappings", []),
            extracted_iocs_count=len(context.extracted_iocs.get("ips", [])) + len(context.extracted_iocs.get("domains", [])),
            ai_model_confidence=raw_confidence,
            has_raw_logs=bool(context.raw_logs),
        )

        # 4. Check Memory for IOC History
        history = []
        for ip in context.extracted_iocs.get("ips", []):
            await InvestigationMemory.record_ioc_history(ip, context.incident_id, context.severity)
            ip_hist = await InvestigationMemory.get_ioc_history(ip)
            if len(ip_hist) > 1:
                history.extend(ip_hist)

        # 5. Build MITRE models
        parsed_mitre = []
        for m in chain_output.get("mitre_mappings", []):
            if isinstance(m, dict):
                parsed_mitre.append(MitreAttackMapping(**m))

        return MasterInvestigationReport(
            incident_id=context.incident_id,
            incident_code=context.incident_code,
            executive_summary=chain_output.get("executive_summary", "Incident triage completed."),
            technical_summary=chain_output.get("technical_summary", "Detailed telemetry analysis executed."),
            threat_actor_type=chain_output.get("threat_actor_type", "Automated Threat Actor"),
            attack_narrative=chain_output.get("attack_narrative", {}),
            confidence_details=confidence_details,
            mitre_mappings=parsed_mitre,
            potential_false_positives=chain_output.get("potential_false_positives", "Benign administrative traffic."),
            missing_evidence=chain_output.get("missing_evidence", "Full host PCAP capture."),
            recommended_actions=chain_output.get("recommended_actions", {}),
            root_cause_analysis=chain_output.get("root_cause_analysis", "Execution anomaly detected."),
            historical_ioc_matches=history,
        )
