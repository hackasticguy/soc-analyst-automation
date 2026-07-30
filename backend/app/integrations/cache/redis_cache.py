import json
from typing import Any, Optional
import redis.asyncio as redis
from app.core.config import settings
from app.core.logging import logger


class RedisCacheClient:
    """Async Redis cache client for threat intel lookups, MITRE mappings, and AI responses."""

    def __init__(self):
        self._redis_client: Optional[redis.Redis] = None

    async def get_client(self) -> Optional[redis.Redis]:
        if not self._redis_client:
            try:
                self._redis_client = redis.from_url(
                    settings.REDIS_URL,
                    encoding="utf-8",
                    decode_responses=True,
                )
            except Exception as e:
                logger.warning("Redis connection failed, cache disabled", error=str(e))
                return None
        return self._redis_client

    async def get(self, key: str) -> Optional[Any]:
        """Fetch cached item by key."""
        try:
            client = await self.get_client()
            if not client:
                return None
            val = await client.get(key)
            if val:
                return json.loads(val)
        except Exception as e:
            logger.error("Redis get operation failed", key=key, error=str(e))
        return None

    async def set(self, key: str, value: Any, ttl_seconds: int = 3600) -> bool:
        """Store item in Redis with configurable TTL."""
        try:
            client = await self.get_client()
            if not client:
                return False
            serialized = json.dumps(value)
            await client.set(key, serialized, ex=ttl_seconds)
            return True
        except Exception as e:
            logger.error("Redis set operation failed", key=key, error=str(e))
            return False

    async def delete(self, key: str) -> bool:
        """Invalidate cache entry."""
        try:
            client = await self.get_client()
            if client:
                await client.delete(key)
                return True
        except Exception as e:
            logger.error("Redis delete failed", key=key, error=str(e))
        return False


redis_cache = RedisCacheClient()
