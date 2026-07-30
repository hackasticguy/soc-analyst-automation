import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import List, Optional
from app.core.config import settings
from app.core.logging import logger


class EmailNotificationClient:
    """Async/Sync client for dispatching SMTP email security notifications."""

    def __init__(self):
        self.smtp_server = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        self.emails_from = settings.EMAILS_FROM_EMAIL

    async def send_email_alert(
        self, recipients: List[str], subject: str, html_content: str
    ) -> bool:
        if not self.smtp_server or not recipients:
            logger.info("SMTP email client mock mode (no SMTP configured)", recipients=recipients, subject=subject)
            return True

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = self.emails_from
            msg["To"] = ", ".join(recipients)
            msg.attach(MIMEText(html_content, "html"))

            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                if self.smtp_user and self.smtp_password:
                    server.login(self.smtp_user, self.smtp_password)
                server.sendmail(self.emails_from, recipients, msg.as_string())

            logger.info("Email security alert sent", recipients=recipients)
            return True
        except Exception as e:
            logger.error("Failed to send SMTP email alert", recipients=recipients, error=str(e))
            return False
