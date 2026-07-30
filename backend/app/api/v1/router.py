from fastapi import APIRouter

from app.api.v1.endpoints import ai, auth, incidents, reports, threat_intel

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(incidents.router, prefix="/incidents", tags=["Incidents & Ingestion"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI Triage & SOAR Copilot"])
api_router.include_router(threat_intel.router, prefix="/threat-intel", tags=["Threat Intelligence"])
api_router.include_router(reports.router, prefix="/reports", tags=["Executive Reports & Metrics"])
