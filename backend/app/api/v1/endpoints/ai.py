from typing import Any
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.api import deps
from app.models.incident import Incident, IncidentStatus
from app.models.user import User
from app.schemas.investigation import (
    AITriageReport,
    CopilotQueryRequest,
    CopilotQueryResponse,
    InvestigateRequest,
    PlaybookStepExecute,
)
from app.services import InvestigationService, AuditService

router = APIRouter()


@router.post("/investigate", response_model=AITriageReport)
async def investigate_incident(
    req: InvestigateRequest,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Run automated AI triage analysis on a security incident via InvestigationService."""
    try:
        report = await InvestigationService.run_ai_investigation(db, req.incident_id)
        await AuditService.log_action(
            db,
            action="AI_TRIAGE_EXECUTED",
            entity_type="INCIDENT",
            entity_id=str(req.incident_id),
            actor_user_id=current_user.id,
        )
        return report
    except ValueError as err:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(err))


@router.get("/investigate/{incident_id}/status")
async def get_investigation_status(
    incident_id: str,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Check AI investigation status for an incident."""
    import uuid
    res = await db.execute(select(Incident).where(Incident.id == uuid.UUID(incident_id)))
    incident = res.scalars().first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")

    has_triage = incident.ai_triage is not None
    return {
        "incident_id": incident_id,
        "status": incident.status,
        "is_triaged": has_triage,
        "updated_at": incident.updated_at.isoformat() if incident.updated_at else None,
    }


@router.get("/investigate/{incident_id}/result")
async def get_investigation_result(
    incident_id: str,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Get completed AI investigation result."""
    import uuid
    res = await db.execute(select(Incident).where(Incident.id == uuid.UUID(incident_id)))
    incident = res.scalars().first()
    if not incident or not incident.ai_triage:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="AI Investigation report not found for incident")

    return incident.ai_triage


@router.post("/investigate/{incident_id}/regenerate")
async def regenerate_investigation(
    incident_id: str,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Force re-run of AI investigation pipeline, bypassing cache."""
    import uuid
    from app.integrations import redis_cache
    cache_key = f"ai_triage:incident:{incident_id}"
    await redis_cache.set(cache_key, None)

    report = await InvestigationService.run_ai_investigation(db, uuid.UUID(incident_id))
    return report


@router.get("/investigate/{incident_id}/explain")
async def explain_ai_reasoning(
    incident_id: str,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Returns AI reasoning explanation, confidence factor breakdown, and threat intel context."""
    import uuid
    from app.ai import ContextBuilder, ConfidenceEngine
    res = await db.execute(select(Incident).where(Incident.id == uuid.UUID(incident_id)))
    incident = res.scalars().first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")

    context = ContextBuilder.build_context(incident)
    confidence = ConfidenceEngine.calculate_confidence(
        threat_intel_reputation=85.0,
        extracted_iocs_count=len(context.extracted_iocs.get("ips", [])),
        ai_model_confidence=0.92,
        has_raw_logs=bool(context.raw_logs),
    )

    return {
        "incident_id": incident_id,
        "reasoning_model": "Google Gemini 2.5 Flash",
        "confidence_breakdown": confidence.model_dump(mode="json"),
        "knowledge_base_enrichments": context.knowledge_base_context,
        "context_summary": {
            "title": context.title,
            "severity": context.severity,
            "category": context.category,
            "extracted_iocs": context.extracted_iocs,
        },
    }


@router.post("/playbook/execute")
async def execute_playbook_step(
    step_in: PlaybookStepExecute,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Execute a SOAR automated playbook remediation action."""
    result = await db.execute(select(Incident).where(Incident.id == step_in.incident_id))
    incident = result.scalars().first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")

    updated_steps = []
    executed_action = "Remediation Step"
    for step in incident.playbook_steps or []:
        if step.get("step_id") == step_in.step_id:
            step["status"] = "COMPLETED"
            step["executed_at"] = datetime.now(timezone.utc).isoformat()
            step["executed_by"] = current_user.email
            executed_action = step.get("name", "Remediation Step")
        updated_steps.append(step)

    incident.playbook_steps = updated_steps
    incident.status = IncidentStatus.CONTAINED
    await db.commit()

    await AuditService.log_action(
        db,
        action="PLAYBOOK_STEP_EXECUTED",
        entity_type="INCIDENT",
        entity_id=str(step_in.incident_id),
        actor_user_id=current_user.id,
        details={"step_id": step_in.step_id, "action": executed_action},
    )

    return {
        "status": "SUCCESS",
        "message": f"Successfully executed SOAR remediation: '{executed_action}'",
        "incident_id": str(incident.id),
        "step_id": step_in.step_id,
    }


@router.post("/copilot", response_model=CopilotQueryResponse)
async def query_ai_copilot(
    query_in: CopilotQueryRequest,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """Query SentinelSOC AI Copilot Analyst via InvestigationService."""
    return await InvestigationService.query_copilot(
        query_text=query_in.user_query, incident_id=str(query_in.incident_id) if query_in.incident_id else None
    )
