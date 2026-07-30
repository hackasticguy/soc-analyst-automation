import random
import uuid
from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status

from app.models.incident import Artifact, ArtifactType, Incident, IncidentSeverity, IncidentStatus
from app.models.user import User
from app.schemas.incident import AttackSimulationRequest, IncidentCreate, IncidentStatusUpdate, IncidentUpdate


class IncidentService:
    """Service encapsulating security incident lifecycle, assignment, timeline, and triage management."""

    @staticmethod
    async def get_by_id(db: AsyncSession, incident_id: uuid.UUID) -> Optional[Incident]:
        result = await db.execute(
            select(Incident).options(selectinload(Incident.artifacts)).where(Incident.id == incident_id)
        )
        return result.scalars().first()

    @staticmethod
    async def list_incidents(
        db: AsyncSession,
        skip: int = 0,
        limit: int = 50,
        severity: Optional[IncidentSeverity] = None,
        status_filter: Optional[IncidentStatus] = None,
    ) -> Tuple[List[Incident], int]:
        query = select(Incident).options(selectinload(Incident.artifacts))
        if severity:
            query = query.where(Incident.severity == severity)
        if status_filter:
            query = query.where(Incident.status == status_filter)

        query = query.order_by(Incident.created_at.desc()).offset(skip).limit(limit)
        res = await db.execute(query)
        incidents = res.scalars().all()

        # Count total
        count_q = select(Incident)
        if severity:
            count_q = count_q.where(Incident.severity == severity)
        if status_filter:
            count_q = count_q.where(Incident.status == status_filter)
        total_res = await db.execute(count_q)
        total = len(total_res.scalars().all())

        return list(incidents), total

    @staticmethod
    async def create_incident(db: AsyncSession, incident_in: IncidentCreate) -> Incident:
        code_suffix = str(uuid.uuid4())[:8].upper()
        incident_code = f"INC-2026-{code_suffix}"

        db_incident = Incident(
            incident_code=incident_code,
            title=incident_in.title,
            severity=incident_in.severity,
            status=IncidentStatus.NEW,
            category=incident_in.category,
            description=incident_in.description,
            source_ip=incident_in.source_ip,
            destination_ip=incident_in.destination_ip,
            affected_host=incident_in.affected_host,
            affected_user=incident_in.affected_user,
            raw_logs=incident_in.raw_logs or [],
            playbook_steps=[],
        )
        db.add(db_incident)
        await db.flush()

        if incident_in.source_ip:
            artifact = Artifact(
                incident_id=db_incident.id,
                type=ArtifactType.IP_ADDRESS,
                value=incident_in.source_ip,
            )
            db.add(artifact)

        await db.commit()
        return await IncidentService.get_by_id(db, db_incident.id)

    @staticmethod
    async def update_status(
        db: AsyncSession, incident_id: uuid.UUID, status_in: IncidentStatusUpdate, user: User
    ) -> Incident:
        incident = await IncidentService.get_by_id(db, incident_id)
        if not incident:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")

        incident.status = status_in.status
        if status_in.notes:
            existing = incident.notes or ""
            note_entry = f"[{user.full_name} - {user.role}]: {status_in.notes}"
            incident.notes = f"{existing}\n{note_entry}".strip()

        await db.commit()
        return await IncidentService.get_by_id(db, incident_id)

    @staticmethod
    async def simulate_attack(db: AsyncSession, sim_in: AttackSimulationRequest) -> Incident:
        ip_pool = ["185.220.101.5", "45.154.255.71", "193.42.33.12", "103.251.167.20"]
        hosts = ["prod-db-cluster-01", "k8s-ingress-gateway", "workstation-ciso-04"]
        users = ["admin", "root", "devops_service_acct"]

        src_ip = random.choice(ip_pool)
        host = random.choice(hosts)
        target_user = random.choice(users)
        attack_type = sim_in.attack_type.upper()

        if attack_type == "SSH_BRUTE_FORCE":
            title = f"SSH Brute Force Attack from {src_ip}"
            category = "Authentication / Unauthorized Access"
            severity = IncidentSeverity.HIGH
            desc = f"Detected 1,240 rapid SSH authentication failures targeting '{target_user}' on {host}."
        elif attack_type == "RANSOMWARE":
            title = f"Ransomware Encryption Activity on {host}"
            category = "Malware / Ransomware"
            severity = IncidentSeverity.CRITICAL
            desc = f"Process 'vssadmin.exe delete shadows' executed by '{target_user}'. Shadow copies destroyed."
        else:
            title = f"Anomalous Outbound Payload Traffic ({attack_type})"
            category = "Anomalous Telemetry"
            severity = IncidentSeverity.MEDIUM
            desc = f"Anomalous traffic generated on host {host} targeting IP {src_ip}."

        code_suffix = str(uuid.uuid4())[:8].upper()
        incident_code = f"INC-2026-{code_suffix}"

        incident = Incident(
            incident_code=incident_code,
            title=title,
            severity=severity,
            status=IncidentStatus.NEW,
            category=category,
            description=desc,
            source_ip=src_ip,
            destination_ip="10.0.4.15",
            affected_host=host,
            affected_user=target_user,
            raw_logs=[
                {"timestamp": "2026-07-28T04:00:00Z", "event": attack_type, "source_ip": src_ip, "status": "FAILED"},
                {"timestamp": "2026-07-28T04:00:02Z", "event": "ALERT_TRIGGERED", "rule": "SOC_ANOMALY_DETECTOR"},
            ],
            playbook_steps=[
                {"step_id": "STEP-01", "name": "Isolate Host via EDR Agent", "action": "NETWORK_ISOLATE", "status": "PENDING"},
                {"step_id": "STEP-02", "name": "Block Source IP on Firewall", "action": "FIREWALL_BLOCK_IP", "status": "PENDING"},
                {"step_id": "STEP-03", "name": "Revoke User Session Tokens", "action": "REVOKE_USER_TOKENS", "status": "PENDING"},
            ],
        )
        db.add(incident)
        await db.flush()

        artifact = Artifact(
            incident_id=incident.id,
            type=ArtifactType.IP_ADDRESS,
            value=src_ip,
            reputation_score=92,
            reputation_provider="VirusTotal & AbuseIPDB",
            enrichment_details={"threat": "TOR Exit Node / Botnet C2", "reports": 340},
        )
        db.add(artifact)

        await db.commit()
        return await IncidentService.get_by_id(db, incident.id)
