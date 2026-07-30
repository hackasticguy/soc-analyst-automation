import uuid
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api import deps
from app.models.incident import IncidentSeverity, IncidentStatus
from app.models.user import User
from app.schemas.incident import (
    AttackSimulationRequest,
    IncidentCreate,
    IncidentListResponse,
    IncidentResponse,
    IncidentStatusUpdate,
)
from app.services import IncidentService, AuditService

router = APIRouter()


@router.get("", response_model=IncidentListResponse)
async def list_incidents(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
    skip: int = 0,
    limit: int = 50,
    severity: Optional[IncidentSeverity] = None,
    status: Optional[IncidentStatus] = None,
) -> Any:
    """Retrieve paginated security incident stream via IncidentService."""
    incidents, total = await IncidentService.list_incidents(
        db, skip=skip, limit=limit, severity=severity, status_filter=status
    )
    return {"total": total, "data": incidents}


@router.post("", response_model=IncidentResponse, status_code=status.HTTP_201_CREATED)
async def create_incident(
    incident_in: IncidentCreate,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Ingest a new SIEM alert / security incident using IncidentService."""
    incident = await IncidentService.create_incident(db, incident_in)
    await AuditService.log_action(
        db, action="INCIDENT_CREATED", entity_type="INCIDENT", entity_id=str(incident.id), actor_user_id=current_user.id
    )
    return incident


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(
    incident_id: uuid.UUID,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get full incident details by UUID."""
    incident = await IncidentService.get_by_id(db, incident_id)
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    return incident


@router.patch("/{incident_id}/status", response_model=IncidentResponse)
async def update_incident_status(
    incident_id: uuid.UUID,
    status_in: IncidentStatusUpdate,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Update incident triage lifecycle status and attach analyst notes via IncidentService."""
    incident = await IncidentService.update_status(db, incident_id, status_in, current_user)
    await AuditService.log_action(
        db,
        action="INCIDENT_STATUS_UPDATED",
        entity_type="INCIDENT",
        entity_id=str(incident_id),
        actor_user_id=current_user.id,
        details={"new_status": status_in.status},
    )
    return incident


@router.post("/simulate", response_model=IncidentResponse)
async def simulate_attack(
    sim_in: AttackSimulationRequest,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Trigger cyber attack simulation generating live telemetry & incidents."""
    incident = await IncidentService.simulate_attack(db, sim_in)
    await AuditService.log_action(
        db,
        action="ATTACK_SIMULATION_TRIGGERED",
        entity_type="INCIDENT",
        entity_id=str(incident.id),
        actor_user_id=current_user.id,
        details={"attack_type": sim_in.attack_type},
    )
    return incident
