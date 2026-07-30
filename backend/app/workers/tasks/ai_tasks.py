import asyncio
import uuid
from typing import Any, Dict
from celery import shared_task

from app.core.database import AsyncSessionLocal
from app.core.logging import logger
from app.models.incident import Incident
from app.services.investigation_service import InvestigationService
from app.services.risk_service import RiskEngineService


@shared_task(bind=True, max_retries=3, default_retry_delay=15)
def execute_ai_triage_task(self, incident_id_str: str) -> Dict[str, Any]:
    """Asynchronously runs AI Incident Triage and risk scoring."""
    logger.info("Executing background task: execute_ai_triage_task", incident_id=incident_id_str)

    async def _async_triage():
        incident_uuid = uuid.UUID(incident_id_str)
        async with AsyncSessionLocal() as db:
            # Execute Gemini AI triage
            report = await InvestigationService.run_ai_investigation(db, incident_uuid)

            # Re-fetch incident to calculate risk score
            res = await db.execute(
                select(Incident).where(Incident.id == incident_uuid)
            )
            incident = res.scalars().first()
            if incident:
                risk_detail = RiskEngineService.calculate_risk_score(
                    severity=incident.severity,
                    ioc_reputation_score=90,
                    asset_criticality=1.2,
                    mitre_count=len(report.mitre_mappings),
                    ai_confidence=report.confidence_score,
                )
                # Store composite risk in incident notes or audit metadata
                incident.notes = (incident.notes or "") + f"\n[AI Risk Engine]: Score={risk_detail.composite_risk_score}/100, Level={risk_detail.risk_level}"
                await db.commit()

            return {
                "status": "SUCCESS",
                "incident_id": incident_id_str,
                "confidence_score": report.confidence_score,
                "threat_actor": report.threat_actor_type,
            }

    try:
        from sqlalchemy.future import select
        return asyncio.run(_async_triage())
    except Exception as exc:
        logger.error("AI triage background task failed", incident_id=incident_id_str, error=str(exc))
        raise self.retry(exc=exc)
