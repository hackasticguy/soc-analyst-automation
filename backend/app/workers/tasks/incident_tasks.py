import asyncio
from typing import Any, Dict
from celery import shared_task
from sqlalchemy.future import select

from app.core.database import AsyncSessionLocal
from app.core.logging import logger
from app.models.incident import Artifact, ArtifactType, Incident, IncidentStatus
from app.services.ioc_service import IOCService


@shared_task(bind=True, max_retries=3, default_retry_delay=5)
def process_new_incident_task(self, incident_id: str, raw_text_log: str) -> Dict[str, Any]:
    """Asynchronously extracts IOC artifacts from raw logs and attaches them to the incident."""
    logger.info("Executing background task: process_new_incident_task", incident_id=incident_id)

    async def _async_process():
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(Incident).where(Incident.id == incident_id))
            incident = result.scalars().first()
            if not incident:
                return {"status": "FAILED", "reason": "Incident not found"}

            incident.status = IncidentStatus.INVESTIGATING
            await db.commit()

            # Extract IOCs
            extracted_iocs = IOCService.extract_iocs_from_text(raw_text_log)
            added_count = 0

            for ip in extracted_iocs.get("ips", []):
                art = Artifact(
                    incident_id=incident.id,
                    type=ArtifactType.IP_ADDRESS,
                    value=ip,
                )
                db.add(art)
                added_count += 1

            for domain in extracted_iocs.get("domains", []):
                art = Artifact(
                    incident_id=incident.id,
                    type=ArtifactType.DOMAIN,
                    value=domain,
                )
                db.add(art)
                added_count += 1

            for sha in extracted_iocs.get("hashes", []):
                art = Artifact(
                    incident_id=incident.id,
                    type=ArtifactType.FILE_HASH_SHA256,
                    value=sha,
                )
                db.add(art)
                added_count += 1

            await db.commit()
            return {
                "status": "COMPLETED",
                "incident_id": incident_id,
                "artifacts_extracted": added_count,
            }

    try:
        return asyncio.run(_async_process())
    except Exception as exc:
        logger.error("Error in process_new_incident_task", incident_id=incident_id, error=str(exc))
        raise self.retry(exc=exc)
