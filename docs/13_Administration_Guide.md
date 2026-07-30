# 13 — Administrator & System Governance Guide

## Overview

The SentinelSOC **Administration Console** (`/admin`) provides elevated system governance, Role-Based Access Control (RBAC), integration key vault management, system health telemetry, immutable audit logging, and manual system state backups.

---

## Elevated Session Management & Password Verification

To protect sensitive actions (e.g. viewing/updating API integration keys or downloading system backups), SentinelSOC enforces an **Elevated Admin Session Modal**.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as System Administrator
    participant UI as Administration UI (/admin)
    participant Modal as AdminVerificationModal
    participant Server as Express Server (/api/admin/verify-password)
    participant AdminStore as adminStore.ts

    Admin->>UI: Access Sensitive Tab (Key Vault / Audit / Backup)
    UI->>AdminStore: Check isElevated(sessionId)
    alt Session Locked / Expired
        UI->>Modal: Display Admin Password Verification Modal
        Admin->>Modal: Enter Administrative Password
        Modal->>Server: POST /api/admin/verify-password { password }
        alt Password Valid
            Server->>AdminStore: Set elevated = true, countdown = 900s
            Server-->>Modal: HTTP 200 OK { elevated: true, expiresInSeconds: 900 }
            Modal->>UI: Unlock Elevated View Controls
        else Password Invalid
            Server-->>Modal: HTTP 401 Unauthorized
            Modal->>Admin: Display "Invalid Administrator Credentials"
        end
    else Session Active
        UI->>Admin: Render Unlocked Sensitive View
    end
```

### Key Parameters:
- **Session Duration**: 15 minutes (`900` seconds).
- **Auto-Lock**: Once the timer reaches `00:00`, elevated access is automatically revoked, requiring re-verification.

---

## Sub-System Controls Reference

### 1. Admin Dashboard (`/admin?tab=dashboard`)
Displays system memory usage, CPU load, process uptime, active user sessions, and API key vault status indicators.

### 2. Users & Roles (`/admin?tab=users`)
Manage platform accounts and assign role clearance levels:
- `ADMIN`: Full system access, elevated key vault management, user role assignment.
- `ANALYST`: Incident investigation, threat hunting, playbook execution, report generation.
- `AUDITOR`: Read-only compliance view across incidents, analytics, and audit logs.

### 3. API Key Vault (`/admin?tab=vault`)
Allows administrators to update third-party integration keys (VirusTotal, AlienVault OTX, Shodan). Keys are automatically encrypted with AES-256-GCM before write.

### 4. System Audit Logs (`/admin?tab=audit`)
View the immutable system audit trail tracking administrative logins, session elevations, key updates, playbook executions, and notification retry actions.

### 5. System State Backup (`/admin?tab=backup`)
Download a compressed JSON archive containing `uploads/notifications_store.json`, `uploads/audit_logs.json`, and `uploads/vault_keys.json`.
