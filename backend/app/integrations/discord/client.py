from typing import Any, Dict
import httpx
from app.core.logging import logger


class DiscordWebhookClient:
    """Async Client for sending rich SOC Security Incident embeds to Discord channels."""

    TIMEOUT = 5.0

    @classmethod
    async def send_incident_alert(cls, webhook_url: str, alert_data: Dict[str, Any]) -> bool:
        title = alert_data.get("title", "SOC Incident Alert")
        severity = alert_data.get("severity", "HIGH")
        code = alert_data.get("incident_code", "INC-2026")
        summary = alert_data.get("summary", "")

        color = 14423100 if severity == "CRITICAL" else 16101900

        embed = {
            "title": f"🚨 [{severity}] {title}",
            "description": summary,
            "color": color,
            "fields": [
                {"name": "Incident Code", "value": code, "inline": True},
                {"name": "Severity", "value": severity, "inline": True},
                {"name": "Source IP", "value": alert_data.get("source_ip", "N/A"), "inline": True},
            ],
            "footer": {"text": "SentinelSOC AI Autonomous Defense Engine"},
        }

        try:
            async with httpx.AsyncClient(timeout=cls.TIMEOUT) as client:
                res = await client.post(webhook_url, json={"username": "SentinelBot", "embeds": [embed]})
                return res.status_code in [200, 204]
        except Exception as e:
            logger.error("Discord webhook dispatch failed", webhook=webhook_url, error=str(e))
            return False
