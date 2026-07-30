from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status

from app.api import deps
from app.models.user import User
from app.schemas.threat_intel import IPEnrichmentResponse, ThreatIntelQuery
from app.services import ThreatIntelService

router = APIRouter()


@router.post("/lookup")
async def threat_intel_lookup(
    query_in: ThreatIntelQuery,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Perform real-time multi-source threat intelligence lookup via ThreatIntelService."""
    ioc_type = query_in.ioc_type.upper()
    val = query_in.value.strip()

    if ioc_type in ["IP", "IP_ADDRESS"]:
        return await ThreatIntelService.query_ip(val)
    elif ioc_type in ["DOMAIN", "URL"]:
        return await ThreatIntelService.query_domain(val)
    elif ioc_type in ["HASH", "FILE_HASH_SHA256"]:
        return await ThreatIntelService.query_hash(val)
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported IOC type '{query_in.ioc_type}'",
        )


@router.get("/ip/{ip_address}", response_model=IPEnrichmentResponse)
async def get_ip_intel(
    ip_address: str,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get threat intelligence enrichment for a specific IP address via ThreatIntelService."""
    return await ThreatIntelService.query_ip(ip_address)
