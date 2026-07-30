import asyncio
from datetime import datetime, timezone
from typing import Any, Dict
from celery import shared_task

from app.core.logging import logger
from app.schemas.report import NotificationPayload
from app.services.notification_service import NotificationService


@shared_task(bind=True, max_retries=3, default_retry_delay=5)
def send_discord_alert_task(self, webhook_url: str, alert_data: Dict[str, Any]) -> Dict[str, Any]:
    """Asynchronously dispatches SOC alert to Discord webhook."""
    logger.info("Executing background task: send_discord_alert_task", code=alert_data.get("incident_code"))

    async def _async_send():
        payload = NotificationPayload(
            title=alert_data.get("title", "SOC Incident Alert"),
            severity=alert_data.get("severity", "HIGH"),
            incident_code=alert_data.get("incident_code", "INC-2026"),
            summary=alert_data.get("summary", ""),
            timestamp=datetime.now(timezone.utc),
        )
        success = await NotificationService.dispatch_discord_alert(webhook_url, payload)
        return {"status": "SUCCESS" if success else "FAILED"}

    try:
        return asyncio.run(_async_send())
    except Exception as exc:
        logger.error("Discord alert dispatch failed", error=str(exc))
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=10)
def send_email_alert_task(self, recipients: list[str], alert_data: Dict[str, Any]) -> Dict[str, Any]:
    """Asynchronously dispatches SOC alert to email security distribution list."""
    logger.info("Executing background task: send_email_alert_task", recipients=recipients)

    async def _async_email():
        payload = NotificationPayload(
            title=alert_data.get("title", "SOC Incident Alert"),
            severity=alert_data.get("severity", "HIGH"),
            incident_code=alert_data.get("incident_code", "INC-2026"),
            summary=alert_data.get("summary", ""),
            timestamp=datetime.now(timezone.utc),
        )
        success = await NotificationService.dispatch_email_alert(recipients, payload)
        return {"status": "SUCCESS" if success else "FAILED"}

    try:
        return asyncio.run(_async_email())
    except Exception as exc:
        logger.error("Email alert dispatch failed", error=str(exc))
        raise self.retry(exc=exc)
