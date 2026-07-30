# 09 — Complete API Reference & Endpoint Specification

## Overview

This reference document provides comprehensive technical specifications for all REST API endpoints implemented in SentinelSOC. The backend API is served over HTTP/HTTPS on port `3000` via Express. All responses conform to a standardized JSON schema.

---

## Standardized Response Format

### Success Response Schema
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional human-readable confirmation message"
}
```

### Error Response Schema
```json
{
  "success": false,
  "error": "Short error code or title",
  "message": "Detailed error description explaining failure cause"
}
```

---

## API Request Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Client as HTTP Client / React SPA
    participant Express as Express Middleware
    participant Auth as Auth & RBAC Check
    participant Controller as Route Controller
    participant Store as Persistence Store

    Client->>Express: HTTP Request (Method + Endpoint + Headers)
    Express->>Auth: Validate Bearer Token / Session Header
    alt Authentication / Authorization Failed
        Auth-->>Client: HTTP 401 Unauthorized / 403 Forbidden
    else Verification Success
        Auth->>Controller: Dispatch Request
        Controller->>Store: Perform Store Operation
        Store-->>Controller: Return Result Data
        Controller-->>Client: HTTP 200 OK (JSON Payload)
    end
```

---

## 1. System Health & Diagnostics

### `GET /api/health`
- **Purpose**: Diagnostic health probe used by Cloud Run / Docker containers to verify service availability.
- **HTTP Method**: `GET`
- **Authentication Required**: No
- **Required Role**: Public
- **Request Parameters**: None
- **Success Response**: `200 OK`
  ```json
  {
    "status": "ok",
    "timestamp": "2026-07-29T07:25:00.000Z",
    "uptime": 3600.2
  }
  ```
- **Failure Scenarios**: `500 Internal Server Error` if server process is unhealthy.

---

## 2. Authentication & User Profile

### `POST /api/auth/login`
- **Purpose**: Authenticates user credentials and issues session profile data.
- **HTTP Method**: `POST`
- **Authentication Required**: No
- **Required Role**: Public
- **Request Body**:
  ```json
  {
    "email": "analyst@sentinelsoc.io",
    "password": "SecurePassword123!"
  }
  ```
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "user": {
      "id": "USR-101",
      "name": "Sarah Connor",
      "email": "analyst@sentinelsoc.io",
      "role": "ANALYST",
      "clearanceLevel": "TOP_SECRET"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Error Responses**: `401 Unauthorized` for invalid email/password.

---

### `GET /api/auth/me`
- **Purpose**: Retrieves current authenticated user session profile.
- **HTTP Method**: `GET`
- **Authentication Required**: Yes
- **Required Role**: `ANALYST`, `AUDITOR`, `ADMIN`
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "user": {
      "id": "USR-101",
      "name": "Sarah Connor",
      "email": "analyst@sentinelsoc.io",
      "role": "ANALYST"
    }
  }
  ```

---

## 3. Incident Management & SOAR Playbooks

### `GET /api/incidents`
- **Purpose**: Retrieves filterable list of security incidents.
- **HTTP Method**: `GET`
- **Authentication Required**: Yes
- **Required Role**: `ANALYST`, `AUDITOR`, `ADMIN`
- **Query Parameters**:
  - `severity` *(optional)*: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`
  - `status` *(optional)*: `OPEN`, `INVESTIGATING`, `CONTAINED`, `RESOLVED`
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "INC-2026-1001",
        "title": "BlackCat Ransomware Beaconing",
        "severity": "CRITICAL",
        "status": "INVESTIGATING",
        "affectedAsset": { "hostname": "FIN-SRV-01", "ip": "10.0.4.15" },
        "createdAt": "2026-07-29T05:00:00.000Z"
      }
    ]
  }
  ```

---

### `GET /api/incidents/:id`
- **Purpose**: Retrieves single incident dossier including telemetry logs and AI analysis.
- **HTTP Method**: `GET`
- **Authentication Required**: Yes
- **Path Parameters**: `:id` (e.g. `INC-2026-1001`)
- **Success Response**: `200 OK`
- **Error Responses**: `404 Not Found` if incident ID does not exist.

---

### `POST /api/incidents/:id/playbook/execute`
- **Purpose**: Triggers automated SOAR containment playbook action on target incident.
- **HTTP Method**: `POST`
- **Authentication Required**: Yes
- **Required Role**: `ANALYST`, `ADMIN`
- **Path Parameters**: `:id` (e.g. `INC-2026-1001`)
- **Request Body**:
  ```json
  {
    "playbookId": "PB-ISOLATE-ENDPOINT",
    "parameters": { "hostname": "FIN-SRV-01" }
  }
  ```
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Playbook PB-ISOLATE-ENDPOINT executed successfully.",
    "executionLog": [
      "Step 1: Network interface disabled on FIN-SRV-01",
      "Step 2: Active RDP sessions terminated"
    ]
  }
  ```

---

## 4. Threat Intelligence & Callbacks

### `POST /api/threat-intel/recon`
- **Purpose**: Initiates real-time multi-engine reconnaissance for a target IOC.
- **HTTP Method**: `POST`
- **Authentication Required**: Yes
- **Required Role**: `ANALYST`, `ADMIN`
- **Request Body**:
  ```json
  {
    "target": "185.220.101.5",
    "targetType": "IP"
  }
  ```
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "scanId": "SCAN-1719601200000",
    "message": "Reconnaissance scan initiated successfully."
  }
  ```

---

### `POST /api/threat-intel/n8n-callback`
- **Purpose**: Callback endpoint invoked by n8n workflow upon completing OSINT scans.
- **HTTP Method**: `POST`
- **Authentication Required**: Webhook Secret (`X-Webhook-Secret` header)
- **Request Body**:
  ```json
  {
    "target": "185.220.101.5",
    "incident_id": "INC-2026-1001",
    "scan_id": "SCAN-1719601200000",
    "virus_total": { "positives": 18, "total": 72 },
    "alienvault": { "pulses": 42 },
    "shodan": { "ports": [80, 443, 3389] },
    "ai_summary": "Confirmed active BlackCat C2 node.",
    "discord_status": "DELIVERED"
  }
  ```
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Callback processed and threat intelligence enriched successfully."
  }
  ```

---

## 5. Notification Center

### `GET /api/notifications`
- **Purpose**: Returns all stored SOC notifications.
- **HTTP Method**: `GET`
- **Authentication Required**: Yes
- **Success Response**: `200 OK`

---

### `POST /api/notifications/mark-read`
- **Purpose**: Flags a specific notification or all notifications as read.
- **HTTP Method**: `POST`
- **Request Body**: `{ "id": "NOTIF-2026-001" }`
- **Success Response**: `200 OK`

---

### `POST /api/notifications/:id/retry`
- **Purpose**: Re-triggers n8n Discord notification delivery for a notification record.
- **HTTP Method**: `POST`
- **Path Parameters**: `:id` (Notification ID or Incident ID)
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "id": "NOTIF-2026-001",
      "discordStatus": "DELIVERED",
      "timestamp": "2026-07-29T07:26:00.000Z"
    }
  }
  ```

---

### `DELETE /api/notifications`
- **Purpose**: Clears all stored notification records.
- **HTTP Method**: `DELETE`
- **Success Response**: `200 OK`

---

## 6. System Administration & Key Vault

### `POST /api/admin/verify-password`
- **Purpose**: Unlocks elevated administrative session for 15 minutes.
- **HTTP Method**: `POST`
- **Required Role**: `ADMIN`
- **Request Body**: `{ "password": "AdminPassword123!" }`
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "elevated": true,
    "expiresInSeconds": 900
  }
  ```

---

### `GET /api/admin/vault/keys`
- **Purpose**: Retrieves masked API keys from AES-256 encrypted vault.
- **HTTP Method**: `GET`
- **Authentication Required**: Yes (Elevated Session)
- **Success Response**: `200 OK`

---

### `POST /api/admin/vault/keys`
- **Purpose**: Stores or updates encrypted provider API keys in vault.
- **HTTP Method**: `POST`
- **Request Body**:
  ```json
  {
    "provider": "VIRUSTOTAL_API_KEY",
    "value": "vt-key-value-string"
  }
  ```
- **Success Response**: `200 OK`

---

### `GET /api/admin/audit-logs`
- **Purpose**: Retrieves immutable system audit trail logs.
- **HTTP Method**: `GET`
- **Success Response**: `200 OK`

---

## 7. Compliance Reports Export

### `GET /api/reports/export/pdf`
- **Purpose**: Renders publication-ready PDF security incident report binary.
- **HTTP Method**: `GET`
- **Query Parameters**: `incidentId` *(optional)*
- **Response Headers**: `Content-Type: application/pdf`
- **Success Response**: `200 OK` (Binary PDF stream)
