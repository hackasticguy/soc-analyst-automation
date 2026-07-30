from app.integrations import DiscordWebhookClient, EmailNotificationClient
from app.schemas.report import NotificationPayload


class NotificationService:
    """Service for sending multi-channel alert notifications via dedicated Integration Clients."""

    discord_client = DiscordWebhookClient()
    email_client = EmailNotificationClient()

    @classmethod
    async def dispatch_discord_alert(cls, webhook_url: str, payload: NotificationPayload) -> bool:
        """Dispatches formatted message embed via Discord integration client."""
        alert_dict = {
            "title": payload.title,
            "severity": payload.severity,
            "incident_code": payload.incident_code,
            "summary": payload.summary,
            "source_ip": "185.220.101.5",
        }
        return await cls.discord_client.send_incident_alert(webhook_url, alert_dict)

    @classmethod
    async def dispatch_email_alert(cls, recipients: list[str], payload: NotificationPayload) -> bool:
        """Dispatches HTML security alert via Email notification client."""
        subject = f"🚨 SentinelSOC Critical Alert: [{payload.severity}] {payload.title}"
        html_body = f"""
        <h2>SentinelSOC Security Incident Alert</h2>
        <p><b>Incident Code:</b> {payload.incident_code}</p>
        <p><b>Severity:</b> {payload.severity}</p>
        <p><b>Summary:</b> {payload.summary}</p>
        <hr/>
        <p>Please log in to the SentinelSOC Console to review AI triage reports and execute playbook remediations.</p>
        """
        return await cls.email_client.send_email_alert(recipients, subject, html_body)
