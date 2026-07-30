from typing import Any, Dict, Optional
from google import genai
from app.core.config import settings
from app.core.logging import logger
from app.integrations.gemini.parser import GeminiResponseParser
from app.integrations.gemini.prompts import GeminiPromptTemplates


class GeminiIntegrationClient:
    """Reusable integration client for Google Gemini API (@google/genai SDK)."""

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.GEMINI_API_KEY
        self.client: Optional[genai.Client] = None
        if self.api_key:
            try:
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                logger.error("Failed to initialize Gemini Client", error=str(e))

    async def generate_triage_analysis(self, incident_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Invokes Gemini 2.5 Flash for incident triage analysis."""
        if not self.client:
            logger.warning("Gemini Client unconfigured (missing API key)")
            return None

        prompt = GeminiPromptTemplates.INCIDENT_TRIAGE_TEMPLATE.format(
            title=incident_data.get("title", ""),
            severity=incident_data.get("severity", ""),
            category=incident_data.get("category", ""),
            description=incident_data.get("description", ""),
            source_ip=incident_data.get("source_ip", ""),
            destination_ip=incident_data.get("destination_ip", ""),
            affected_host=incident_data.get("affected_host", ""),
            affected_user=incident_data.get("affected_user", ""),
            logs=incident_data.get("raw_logs", []),
        )

        try:
            response = self.client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
            )
            if response and response.text:
                return GeminiResponseParser.parse_triage_json(response.text)
        except Exception as e:
            logger.error("Gemini triage generation failed", error=str(e))
        return None

    async def generate_copilot_response(self, user_query: str, context: str = "") -> str:
        """Invokes Gemini for AI Copilot chat reasoning."""
        if not self.client:
            return (
                f"SentinelSOC AI Copilot (Fallback Mode):\n"
                f"Query: '{user_query}'\n"
                f"Context: {context}\n"
                f"1. Isolate target host using EDR agent.\n"
                f"2. Add perimeter firewall drop rule for source IP.\n"
                f"3. Escalate ticket to Tier-2 SOC lead."
            )

        prompt = GeminiPromptTemplates.COPILOT_QUERY_TEMPLATE.format(
            query=user_query, context=context
        )
        try:
            response = self.client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
            )
            if response and response.text:
                return response.text
        except Exception as e:
            logger.error("Gemini Copilot generation failed", error=str(e))

        return "Gemini AI Copilot temporary error. Please verify network access or API credentials."
