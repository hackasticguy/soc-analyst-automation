import asyncio
from typing import Any, Dict
from celery import shared_task
from app.core.logging import logger
from app.services.threat_intel_service import ThreatIntelService


@shared_task(bind=True, max_retries=3, default_retry_delay=10)
def query_threat_intelligence_task(self, ioc_type: str, ioc_value: str) -> Dict[str, Any]:
    """Asynchronously queries multi-source threat intelligence (VirusTotal, AbuseIPDB, OTX)."""
    logger.info("Executing background task: query_threat_intelligence_task", ioc_type=ioc_type, value=ioc_value)

    async def _async_query():
        ioc_upper = ioc_type.upper()
        if ioc_upper in ["IP", "IP_ADDRESS"]:
            res = await ThreatIntelService.query_ip(ioc_value)
            return res.model_dump(mode="json")
        elif ioc_upper in ["DOMAIN", "URL"]:
            res = await ThreatIntelService.query_domain(ioc_value)
            return res.model_dump(mode="json")
        elif ioc_upper in ["HASH", "SHA256"]:
            res = await ThreatIntelService.query_hash(ioc_value)
            return res.model_dump(mode="json")
        else:
            return {"error": f"Unsupported IOC type {ioc_type}"}

    try:
        return asyncio.run(_async_query())
    except Exception as exc:
        logger.error("Threat intel task failed", ioc_type=ioc_type, value=ioc_value, error=str(exc))
        raise self.retry(exc=exc)
