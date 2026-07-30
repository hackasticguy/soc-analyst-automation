# 05 — Backend Architecture & API Guide

## Overview

The SentinelSOC backend is built using **Node.js**, **Express**, and **TypeScript**. Designed for high velocity and minimal deployment friction, the application uses a bundled single-process architecture where `server.ts` handles REST API endpoints, static asset serving, and integration orchestrations. Persistence is maintained via structured JSON store managers in `/server/`.

```mermaid
graph TD
    Client[HTTP Client / React SPA] --> Express[Express Web Server - server.ts]
    
    subgraph Express Pipeline
        Express --> Cors[CORS & Body Parser Middleware]
        Express --> Router[API Router /api/*]
        Router --> Auth[Auth & RBAC Middleware]
    end

    subgraph Service Layer / Stores
        Auth --> AdminStore[adminStore.ts - Elevated Session]
        Auth --> VaultStore[apiKeyStore.ts - AES-256 Vault]
        Auth --> NotifStore[notificationsStore.ts - Notification Manager]
        Auth --> AuditStore[auditLogger.ts - Audit Trail]
    end

    subgraph External Engine Connections
        Router --> GeminiSDK[@google/genai SDK]
        Router --> n8nWebhook[n8n Webhook Service]
    end
```

---

## Directory Structure

```
.
├── server.ts                       # Main Express application entrypoint
├── server/                         # Domain stores & backend service modules
│   ├── adminStore.ts               # Elevated admin session & password lock manager
│   ├── apiKeyStore.ts              # AES-256-GCM encrypted API key vault
│   ├── auditLogger.ts              # Append-only compliance audit logger
│   ├── n8nThreatIntel.ts           # n8n payload parsing & webhook triggers
│   └── notificationsStore.ts       # Persistent notification store manager
└── uploads/                        # File-backed persistence directory
    ├── admin_store.json            # Saved elevated session records
    ├── audit_logs.json             # Immutable audit trail
    ├── notifications_store.json    # Saved SOC notifications
    └── vault_keys.json             # Encrypted third-party API credentials
```

---

## Core Backend Architecture & Store Managers

### 1. `notificationsStore.ts` — Notification Store Manager
- **Role**: Manages incoming SOC notifications, unread status, Discord webhook statuses, and report export links.
- **Key Methods**:
  - `getAll()`: Returns array of all stored `SOCNotification` objects.
  - `getByIncidentId(incidentId)`: Filters notifications matching a specific incident.
  - `addOrUpdate(notif)`: Inserts or updates a notification record and flushes changes to `/uploads/notifications_store.json`.
  - `markRead(id)` / `markAllRead()`: Flags notifications as read.
  - `clearAll()`: Clears stored notifications.

### 2. `adminStore.ts` — Elevated Admin Session Store
- **Role**: Enforces secondary password verification for administrative actions.
- **Key Methods**:
  - `verifyPassword(password)`: Validates admin password against environment/hashed default.
  - `isElevated(sessionId)`: Checks if session is active and within the 15-minute countdown (`900` seconds).
  - `getRemainingTime(sessionId)`: Returns remaining elevation seconds before auto-lock.

### 3. `apiKeyStore.ts` — Encrypted API Key Vault
- **Role**: Manages third-party keys (VirusTotal, AlienVault OTX, Shodan) using AES-256-GCM authenticated encryption.
- **Key Methods**:
  - `getKey(provider)`: Decrypts and returns raw API key for server-side OSINT requests.
  - `setKey(provider, value)`: Encrypts new key with random IV and saves to `/uploads/vault_keys.json`.
  - `getMaskedKeys()`: Returns masked key strings for UI display (e.g., `vt-••••••••3a9b`).

### 4. `auditLogger.ts` — Audit Logger Manager
- **Role**: Appends security events (logins, session elevations, key updates, playbook executions, notification retries).
- **Key Methods**:
  - `log(entry)`: Appends structured log entry containing timestamp, administrator, IP address, action, and details.
  - `getLogs(filter)`: Queries audit log records with optional action filtering.

---

## End-to-End Request Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client / React SPA
    participant Server as Express Server (server.ts)
    participant Auth as Auth & RBAC Middleware
    participant Store as Domain Store Manager
    participant Disk as File Storage (/uploads)

    Client->>Server: HTTP Request (e.g. POST /api/notifications/mark-read)
    Server->>Auth: Validate Auth Header & Session Token
    alt Invalid Credentials
        Auth-->>Client: HTTP 401 Unauthorized
    else Valid Session
        Auth->>Server: Pass Control to Route Handler
        Server->>Store: Execute Store Action (e.g. markRead(id))
        Store->>Disk: Persist JSON state to /uploads/notifications_store.json
        Disk-->>Store: Confirm File Write
        Store-->>Server: Return Updated State
        Server-->>Client: HTTP 200 OK { success: true }
    end
```

---

## Complete API Endpoints Specification

Below is the exhaustive specification for all backend API endpoints:

---

### 1. Health Check & Diagnostics

#### `GET /api/health`
- **Purpose**: System health diagnostic endpoint for container readiness probes.
- **Request**: No body or query parameters required.
- **Status Codes**: `200 OK`
- **Example Request**:
  ```bash
  curl -X GET http://localhost:3000/api/health
  ```
- **Example Response**:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-07-29T07:21:08.123Z",
    "uptime": 1420.5
  }
  ```

---

### 2. Incident Management

#### `GET /api/incidents`
- **Purpose**: Fetches list of all security incidents with optional severity filtering.
- **Request**: Query string params: `severity` (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), `status` (`OPEN`, `INVESTIGATING`, `CONTAINED`, `RESOLVED`).
- **Status Codes**: `200 OK`, `500 Internal Server Error`
- **Example Request**:
  ```bash
  curl -X GET "http://localhost:3000/api/incidents?severity=CRITICAL"
  ```
- **Example Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "INC-2026-1001",
        "title": "BlackCat Ransomware Beaconing",
        "severity": "CRITICAL",
        "status": "INVESTIGATING",
        "description": "BlackCat/ALPHV C2 node flagged across VirusTotal (18/72).",
        "affectedAsset": { "hostname": "FIN-SRV-01", "ip": "10.0.4.15" },
        "updatedAt": "2026-07-29T06:00:00.000Z"
      }
    ]
  }
  ```

#### `GET /api/incidents/:id`
- **Purpose**: Retrieves single detailed incident dossier including AI triage analysis and telemetry logs.
- **Request**: URL param `:id` (e.g. `INC-2026-1001`).
- **Status Codes**: `200 OK`, `404 Not Found`
- **Example Request**:
  ```bash
  curl -X GET http://localhost:3000/api/incidents/INC-2026-1001
  ```
- **Example Response**:
  ```json
  {
    "success": true,
    "data": {
      "id": "INC-2026-1001",
      "title": "BlackCat Ransomware Beaconing",
      "severity": "CRITICAL",
      "status": "INVESTIGATING",
      "aiTriage": {
        "severityScore": 92,
        "executiveSummary": "BlackCat C2 node confirmed active."
      }
    }
  }
  ```

---

### 3. Threat Intelligence & n8n Callbacks

#### `POST /api/threat-intel/recon`
- **Purpose**: Triggers real-time reconnaissance for a target IP, Domain, or Hash via Gemini AI and n8n webhook orchestration.
- **Request**:
  ```json
  {
    "target": "185.220.101.5",
    "targetType": "IP"
  }
  ```
- **Status Codes**: `200 OK`, `400 Bad Request`, `500 Internal Server Error`
- **Example Response**:
  ```json
  {
    "success": true,
    "scanId": "SCAN-1719601200000",
    "message": "Reconnaissance scan initiated successfully.",
    "incidentId": "INC-2026-1001"
  }
  ```

#### `POST /api/threat-intel/n8n-callback`
- **Purpose**: Webhook callback endpoint invoked by n8n after multi-engine threat scans complete.
- **Request**:
  ```json
  {
    "target": "185.220.101.5",
    "incident_id": "INC-2026-1001",
    "virus_total": { "positives": 18, "total": 72 },
    "alienvault": { "pulses": 42 },
    "shodan": { "ports": [80, 443, 8080] },
    "discord_status": "DELIVERED"
  }
  ```
- **Status Codes**: `200 OK`, `500 Internal Server Error`
- **Example Response**:
  ```json
  {
    "success": true,
    "message": "Callback processed and threat intelligence enriched successfully.",
    "incidentId": "INC-2026-1001",
    "notificationId": "NOTIF-SCAN-1719601200000"
  }
  ```

---

### 4. Notification Center

#### `GET /api/notifications`
- **Purpose**: Returns list of all stored SOC notifications.
- **Request**: No body required.
- **Status Codes**: `200 OK`
- **Example Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "NOTIF-2026-001",
        "incidentId": "INC-2026-1001",
        "target": "185.220.101.5",
        "severity": "CRITICAL",
        "riskScore": 92,
        "executiveSummary": "BlackCat C2 node flagged across VT (18/72).",
        "discordStatus": "DELIVERED",
        "read": false
      }
    ]
  }
  ```

#### `POST /api/notifications/mark-read`
- **Purpose**: Marks a specific notification or all notifications as read.
- **Request**:
  ```json
  { "id": "NOTIF-2026-001" }
  ```
  *(or `{ "all": true }` to mark all read)*
- **Status Codes**: `200 OK`
- **Example Response**:
  ```json
  {
    "success": true,
    "message": "Notification read status updated"
  }
  ```

#### `POST /api/notifications/:id/retry`
- **Purpose**: Re-triggers n8n Discord webhook delivery for a notification/incident.
- **Request**: URL param `:id` (notification ID or incident ID).
- **Status Codes**: `200 OK`, `404 Not Found`, `500 Internal Server Error`
- **Example Response**:
  ```json
  {
    "success": true,
    "data": {
      "id": "NOTIF-2026-001",
      "incidentId": "INC-2026-1001",
      "discordStatus": "DELIVERED",
      "timestamp": "2026-07-29T07:22:00.000Z"
    }
  }
  ```

#### `DELETE /api/notifications`
- **Purpose**: Clears all stored notification history.
- **Request**: No body required.
- **Status Codes**: `200 OK`
- **Example Response**:
  ```json
  {
    "success": true,
    "message": "All notifications cleared"
  }
  ```

---

### 5. Administration & System Governance

#### `POST /api/admin/verify-password`
- **Purpose**: Verifies administrative password and unlocks elevated session for 15 minutes.
- **Request**:
  ```json
  { "password": "AdminPassword123!" }
  ```
- **Status Codes**: `200 OK`, `401 Unauthorized`
- **Example Response**:
  ```json
  {
    "success": true,
    "elevated": true,
    "expiresInSeconds": 900
  }
  ```

#### `GET /api/admin/vault/keys`
- **Purpose**: Fetches masked integration credentials stored in the AES-256 key vault.
- **Request**: Requires elevated admin session.
- **Status Codes**: `200 OK`, `403 Forbidden`
- **Example Response**:
  ```json
  {
    "success": true,
    "data": {
      "VIRUSTOTAL_API_KEY": "vt-••••••••3a9b",
      "ALIENVAULT_API_KEY": "av-••••••••8f12",
      "SHODAN_API_KEY": "sh-••••••••102e"
    }
  }
  ```

#### `GET /api/admin/audit-logs`
- **Purpose**: Retrieves append-only system audit logs.
- **Request**: No body required.
- **Status Codes**: `200 OK`
- **Example Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "AUDIT-102",
        "timestamp": "2026-07-29T07:20:00.000Z",
        "administrator": "SOC Analyst",
        "action": "NOTIFICATION_RETRY",
        "resource": "Notification / Incident INC-2026-1001",
        "details": "Re-triggered Discord notification delivery for INC-2026-1001",
        "status": "SUCCESS"
      }
    ]
  }
  ```

---

### 6. Report Export

#### `GET /api/reports/export/pdf`
- **Purpose**: Generates and downloads a publication-ready PDF security incident report.
- **Request**: Query parameters: `incidentId` (optional).
- **Status Codes**: `200 OK` (Content-Type: `application/pdf`).
