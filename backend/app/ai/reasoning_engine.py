from typing import Any, Dict, Optional
from app.ai.context_builder import StandardizedIncidentContext
from app.ai.prompt_manager import PromptManager
from app.ai.response_parser import AIResponseParser
from app.core.logging import logger
from app.integrations.gemini.client import GeminiIntegrationClient


class ReasoningEngine:
    """Executes multi-phase AI reasoning using Gemini 2.5 Flash SDK (@google/genai)."""

    def __init__(self, gemini_client: Optional[GeminiIntegrationClient] = None):
        self.gemini_client = gemini_client or GeminiIntegrationClient()

    async def analyze_incident(self, context: StandardizedIncidentContext) -> Dict[str, Any]:
        """Generates deep SOC investigation reasoning from standardized context."""
        threat_intel_str = str(context.threat_intel_summary) if context.threat_intel_summary else "No Threat Intel available"
        kb_str = str(context.knowledge_base_context) if context.knowledge_base_context else "No LotL detected"

        prompt = PromptManager.get_prompt(
            "investigation",
            incident_code=context.incident_code,
            title=context.title,
            severity=context.severity,
            category=context.category,
            description=context.description,
            source_ip=context.source_ip,
            destination_ip=context.destination_ip,
            affected_host=context.affected_host,
            affected_user=context.affected_user,
            threat_intel_summary=threat_intel_str,
            knowledge_base_context=kb_str,
            raw_logs=context.raw_logs,
        )

        if self.gemini_client and self.gemini_client.client:
            try:
                response = self.gemini_client.client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=prompt,
                )
                if response and response.text:
                    return AIResponseParser.parse_json_response(response.text)
            except Exception as e:
                logger.error("Gemini AI reasoning call failed, triggering fallback parser", error=str(e))

        # Fallback reasoning output
        return AIResponseParser.build_fallback_response(f"Gemini fallback reasoning for incident {context.incident_code}")
