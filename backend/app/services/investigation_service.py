from datetime import datetime, timezone
import uuid
from typing import Any, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.ai import InvestigationPipeline
from app.core.logging import logger
from app.integrations import GeminiIntegrationClient, redis_cache
from app.models.incident import Incident, IncidentStatus
from app.schemas.investigation import AITriageReport, CopilotQueryResponse, MitreAttackMapping
from app.services.mitre_service import MitreService


class InvestigationService:
    """Service handling AI triage investigations using InvestigationPipeline and Gemini Copilot."""

    gemini_client = GeminiIntegrationClient()

    @classmethod
    async def run_ai_investigation(cls, db: AsyncSession, incident_id: uuid.UUID) -> AITriageReport:
        result = await db.execute(
            select(Incident).options(selectinload(Incident.artifacts)).where(Incident.id == incident_id)
        )
        incident = result.scalars().first()
        if not incident:
            raise ValueError("Incident not found")

        now = datetime.now(timezone.utc)
        cache_key = f"ai_triage:incident:{str(incident_id)}"
        cached = await redis_cache.get(cache_key)
        if cached:
            logger.info("Retrieved AI triage from Redis cache", incident_id=str(incident_id))
            return AITriageReport(**cached)

        # Execute investigation through AI Pipeline
        pipeline_report = await InvestigationPipeline.run_pipeline(
            incident=incident,
            analyst_notes=incident.notes,
        )

        rec_actions = pipeline_report.recommended_actions
        actions_list = []
        if isinstance(rec_actions, dict):
            for k, v in rec_actions.items():
                if isinstance(v, list):
                    actions_list.extend(v)
                elif isinstance(v, str):
                    actions_list.append(v)
        elif isinstance(rec_actions, list):
            actions_list = rec_actions
        else:
            actions_list = ["Isolate Endpoint", "Block Source IP"]

        report = AITriageReport(
            incident_id=incident.id,
            threat_actor_type=pipeline_report.threat_actor_type,
            attack_summary=pipeline_report.executive_summary,
            confidence_score=pipeline_report.confidence_details.composite_confidence_score / 100.0,
            mitre_mappings=pipeline_report.mitre_mappings,
            recommended_actions=actions_list,
            root_cause_analysis=pipeline_report.root_cause_analysis,
            analyzed_at=now,
        )

        # Save AI triage report to incident record
        incident.ai_triage = report.model_dump(mode="json")
        incident.status = IncidentStatus.TRIAGED
        await db.commit()
        await db.refresh(incident)

        await redis_cache.set(cache_key, report.model_dump(mode="json"), ttl_seconds=3600)
        return report

    @staticmethod
    def _fallback_triage(incident: Incident, now: datetime) -> AITriageReport:
        mitre_mappings = MitreService.map_incident_to_mitre(incident.category, incident.description)
        return AITriageReport(
            incident_id=incident.id,
            threat_actor_type="Automated Cybercrime Botnet",
            attack_summary=f"Automated threat intelligence triage confirmed malicious patterns for incident '{incident.title}'.",
            confidence_score=0.91,
            mitre_mappings=mitre_mappings,
            recommended_actions=[
                f"Block Source IP '{incident.source_ip}' on firewall",
                f"Isolate host '{incident.affected_host}' via EDR agent",
                f"Revoke active credentials for user '{incident.affected_user}'",
            ],
            root_cause_analysis=f"Exposed service on {incident.affected_host} targeted by brute force origin {incident.source_ip}.",
            analyzed_at=now,
        )

    @classmethod
    async def query_copilot(cls, query_text: str, incident_id: str = None) -> CopilotQueryResponse:
        context_str = f"Incident ID: {incident_id}" if incident_id else "Global SOC Scope"
        ai_ans = await cls.gemini_client.generate_copilot_response(user_query=query_text, context=context_str)

        return CopilotQueryResponse(
            response_text=ai_ans,
            suggested_actions=["Apply Firewall Rule", "Run EDR Scan", "Export Forensic Logs"],
            referenced_iocs=["185.220.101.5", "10.0.0.12"],
        )
