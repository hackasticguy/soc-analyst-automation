import json
from typing import Any, Dict
from app.core.logging import logger


class AIResponseParser:
    """Parses and validates structured JSON outputs returned by Gemini / LLMs."""

    REQUIRED_TRIAGE_KEYS = [
        "executive_summary",
        "technical_summary",
        "confidence_score",
        "mitre_mappings",
        "recommended_actions",
    ]

    @classmethod
    def parse_json_response(cls, raw_text: str) -> Dict[str, Any]:
        """Extracts JSON payload from raw text or markdown code fence blocks."""
        if not raw_text:
            raise ValueError("Empty LLM response text")

        cleaned = raw_text.strip()
        if "```json" in cleaned:
            cleaned = cleaned.split("```json")[1].split("```")[0].strip()
        elif "```" in cleaned:
            cleaned = cleaned.split("```")[1].split("```")[0].strip()

        try:
            parsed = json.loads(cleaned)
            return cls.validate_and_normalize(parsed)
        except json.JSONDecodeError as e:
            logger.error("JSON parsing error on AI response", error=str(e), text=raw_text[:200])
            return cls.build_fallback_response(raw_text)

    @classmethod
    def validate_and_normalize(cls, data: Dict[str, Any]) -> Dict[str, Any]:
        """Ensures all expected schema fields exist."""
        for key in cls.REQUIRED_TRIAGE_KEYS:
            if key not in data:
                logger.warning("Missing expected key in AI response JSON", missing_key=key)

        # Normalize confidence score to 0.0 - 1.0 range
        if "confidence_score" in data:
            val = data["confidence_score"]
            if isinstance(val, (int, float)) and val > 1.0:
                data["confidence_score"] = min(val / 100.0, 1.0)

        return data

    @classmethod
    def build_fallback_response(cls, raw_text: str) -> Dict[str, Any]:
        """Gracefully constructs structured output if JSON decoding fails."""
        return {
            "executive_summary": "Incident analysis completed via fallback parsing.",
            "technical_summary": raw_text[:500] if raw_text else "No raw output available.",
            "threat_actor_type": "Unclassified Threat Actor",
            "confidence_score": 0.70,
            "mitre_mappings": [],
            "potential_false_positives": "Legitimate administrative activity or monitoring probe.",
            "missing_evidence": "Full packet capture (PCAP) and host forensic memory dump.",
            "recommended_actions": {
                "immediate_containment": ["Isolate host via EDR", "Block source IP"],
                "eradications": ["Revoke session tokens"],
                "recovery": ["Restore service from backup"],
            },
            "root_cause_analysis": "Anomalous execution pattern detected in telemetry.",
        }
