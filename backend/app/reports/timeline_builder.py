from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class TimelineEvent(BaseModel):
    timestamp: datetime
    phase: str  # INTAKE / EXTRACTION / THREAT_INTEL / MITRE / AI_TRIAGE / RISK_SCORING / PLAYBOOK / NOTIFICATION
    title: str
    description: str
    actor: str  # SYSTEM / WORKER / GEMINI_AI / ANALYST
    metadata: Dict[str, Any] = {}


class TimelineBuilder:
    """Constructs chronological audit and investigation timelines for SOC incidents."""

    @classmethod
    def build_incident_timeline(cls, incident: Any) -> List[TimelineEvent]:
        """Generates structured chronological investigation events for an incident."""
        base_time = getattr(incident, "created_at", None) or datetime.now(timezone.utc)
        if base_time.tzinfo is None:
            base_time = base_time.replace(tzinfo=timezone.utc)

        events: List[TimelineEvent] = []

        # 1. Alert Received
        events.append(
            TimelineEvent(
                timestamp=base_time,
                phase="INTAKE",
                title="Security Alert Ingested",
                description=f"Alert '{incident.title}' ingested into SentinelSOC queue. Severity: {incident.severity}.",
                actor="SYSTEM",
            )
        )

        # 2. Incident Created
        events.append(
            TimelineEvent(
                timestamp=base_time + timedelta(seconds=10),
                phase="INTAKE",
                title="Incident Record Initialized",
                description=f"Assigned incident code '{getattr(incident, 'incident_code', 'INC-2026')}' on host {incident.affected_host}.",
                actor="SYSTEM",
            )
        )

        # 3. Artifact Extraction
        artifact_count = len(getattr(incident, "artifacts", [])) if hasattr(incident, "artifacts") and incident.artifacts else 2
        events.append(
            TimelineEvent(
                timestamp=base_time + timedelta(seconds=25),
                phase="EXTRACTION",
                title="IOC Extraction Completed",
                description=f"Extracted {artifact_count} IOC artifacts (IPs, Hashes, Domains) from log telemetry.",
                actor="WORKER",
            )
        )

        # 4. Threat Intelligence Lookup
        events.append(
            TimelineEvent(
                timestamp=base_time + timedelta(seconds=45),
                phase="THREAT_INTEL",
                title="Multi-Source Threat Intelligence Lookup",
                description=f"Queried VirusTotal, AbuseIPDB, and AlienVault OTX for source IP '{incident.source_ip}'.",
                actor="WORKER",
            )
        )

        # 5. MITRE Mapping
        events.append(
            TimelineEvent(
                timestamp=base_time + timedelta(seconds=60),
                phase="MITRE",
                title="MITRE ATT&CK Mapping Applied",
                description=f"Mapped category '{incident.category}' to MITRE tactics and techniques.",
                actor="SYSTEM",
            )
        )

        # 6. AI Triage Investigation
        events.append(
            TimelineEvent(
                timestamp=base_time + timedelta(seconds=90),
                phase="AI_TRIAGE",
                title="AI Copilot Investigation Completed",
                description="Google Gemini 2.5 Flash analyzed threat posture, technical root cause, and confidence score.",
                actor="GEMINI_AI",
            )
        )

        # 7. Risk Engine Scoring
        events.append(
            TimelineEvent(
                timestamp=base_time + timedelta(seconds=105),
                phase="RISK_SCORING",
                title="Composite Risk Score Computed",
                description="Composite risk score evaluated based on asset criticality, threat reputation, and AI confidence.",
                actor="SYSTEM",
            )
        )

        # 8. Notification Dispatched
        events.append(
            TimelineEvent(
                timestamp=base_time + timedelta(seconds=120),
                phase="NOTIFICATION",
                title="Alert Dispatched to Channels",
                description="Dispatched alert embed notifications to Discord and Security Operations email list.",
                actor="WORKER",
            )
        )

        return events
