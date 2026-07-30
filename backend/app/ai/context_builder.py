from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field
from app.ai.knowledge_base import KnowledgeBase


class StandardizedIncidentContext(BaseModel):
    """Normalized structured context object for AI reasoning consumption."""

    incident_id: str
    incident_code: str
    title: str
    severity: str
    category: str
    description: str
    source_ip: str
    destination_ip: str
    affected_host: str
    affected_user: str
    raw_logs: str
    extracted_iocs: Dict[str, List[str]] = Field(default_factory=dict)
    threat_intel_summary: Dict[str, Any] = Field(default_factory=dict)
    mitre_mappings: List[Dict[str, Any]] = Field(default_factory=list)
    knowledge_base_context: Dict[str, Any] = Field(default_factory=dict)
    analyst_notes: Optional[str] = None
    timeline_events: List[Dict[str, Any]] = Field(default_factory=list)


class ContextBuilder:
    """Aggregates and normalizes multi-source incident telemetry into a clean LLM context object."""

    @classmethod
    def build_context(
        cls,
        incident: Any,
        threat_intel: Optional[Dict[str, Any]] = None,
        mitre_mappings: Optional[List[Any]] = None,
        analyst_notes: Optional[str] = None,
    ) -> StandardizedIncidentContext:
        """Assembles unified incident context."""
        raw_log_str = str(incident.raw_logs) if incident.raw_logs else incident.description
        kb_enrichment = KnowledgeBase.enrich_log_keywords(raw_log_str)

        artifacts_dict = {"ips": [], "domains": [], "hashes": []}
        if hasattr(incident, "artifacts") and incident.artifacts:
            for art in incident.artifacts:
                art_type = str(art.type).lower()
                if "ip" in art_type:
                    artifacts_dict["ips"].append(art.value)
                elif "domain" in art_type or "url" in art_type:
                    artifacts_dict["domains"].append(art.value)
                elif "hash" in art_type or "sha256" in art_type:
                    artifacts_dict["hashes"].append(art.value)

        formatted_mitre = []
        if mitre_mappings:
            for m in mitre_mappings:
                if hasattr(m, "model_dump"):
                    formatted_mitre.append(m.model_dump(mode="json"))
                elif isinstance(m, dict):
                    formatted_mitre.append(m)

        return StandardizedIncidentContext(
            incident_id=str(incident.id),
            incident_code=getattr(incident, "incident_code", "INC-2026"),
            title=incident.title,
            severity=incident.severity,
            category=incident.category,
            description=incident.description,
            source_ip=incident.source_ip,
            destination_ip=incident.destination_ip,
            affected_host=incident.affected_host,
            affected_user=incident.affected_user,
            raw_logs=raw_log_str,
            extracted_iocs=artifacts_dict,
            threat_intel_summary=threat_intel or {},
            mitre_mappings=formatted_mitre,
            knowledge_base_context=kb_enrichment,
            analyst_notes=analyst_notes or getattr(incident, "notes", ""),
        )
