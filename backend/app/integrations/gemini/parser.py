import json
from typing import Any, Dict
from app.core.logging import logger


class GeminiResponseParser:
    """Parses and validates structured JSON responses from Gemini model outputs."""

    @staticmethod
    def parse_triage_json(raw_text: str) -> Dict[str, Any]:
        """Extracts JSON payload from markdown backticks or raw output."""
        try:
            cleaned = raw_text.strip()
            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```")[1].split("```")[0].strip()

            return json.loads(cleaned)
        except Exception as e:
            logger.error("Failed to parse Gemini response as JSON", error=str(e), raw_text=raw_text[:200])
            raise ValueError(f"Invalid JSON returned by AI model: {str(e)}")
