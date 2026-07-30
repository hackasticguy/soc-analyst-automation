from typing import Any, Dict, List, Optional
from app.integrations.cache.redis_cache import redis_cache


class InvestigationMemory:
    """Session & historical conversation memory layer for AI SOC investigations."""

    @classmethod
    async def add_analyst_note(cls, incident_id: str, note: str, author: str = "Analyst") -> None:
        """Appends analyst note to investigation session memory."""
        cache_key = f"investigation_memory:{incident_id}:notes"
        existing = await redis_cache.get(cache_key) or []
        existing.append({"author": author, "note": note})
        await redis_cache.set(cache_key, existing, ttl_seconds=86400 * 7)

    @classmethod
    async def get_analyst_notes(cls, incident_id: str) -> List[Dict[str, str]]:
        """Retrieves stored analyst notes for incident context."""
        cache_key = f"investigation_memory:{incident_id}:notes"
        return await redis_cache.get(cache_key) or []

    @classmethod
    async def record_ioc_history(cls, ioc_value: str, incident_id: str, severity: str) -> None:
        """Tracks recurring appearance of malicious IOCs across incidents."""
        cache_key = f"ioc_history:{ioc_value}"
        history = await redis_cache.get(cache_key) or []
        history.append({"incident_id": incident_id, "severity": severity})
        await redis_cache.set(cache_key, history, ttl_seconds=86400 * 30)

    @classmethod
    async def get_ioc_history(cls, ioc_value: str) -> List[Dict[str, Any]]:
        """Queries historical incidents associated with an IOC."""
        cache_key = f"ioc_history:{ioc_value}"
        return await redis_cache.get(cache_key) or []
