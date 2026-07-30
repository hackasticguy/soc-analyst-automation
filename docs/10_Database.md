# 10 — Data Persistence Architecture & Store Schema

## Overview

SentinelSOC utilizes a lightweight, file-backed JSON data persistence architecture managed through dedicated domain store classes in `/server/`. This architecture eliminates heavy external database server overhead while guaranteeing zero-data-loss durability across server restarts.

All JSON state stores are stored inside the `/uploads/` directory with atomic file-writing semantics to prevent corruption during concurrent write operations.

```mermaid
erDiagram
    SECURITY_INCIDENT ||--o{ THREAT_INTEL_SCAN : triggers
    SECURITY_INCIDENT ||--o{ SOC_NOTIFICATION : generates
    SOC_NOTIFICATION ||--|| DISCORD_DELIVERY : tracks
    ADMIN_USER ||--o{ AUDIT_LOG : initiates
    VAULT_KEY ||--|| AES_256_ENCRYPTION : protected_by

    SECURITY_INCIDENT {
        string id PK
        string title
        string severity
        string status
        string description
        string assignee
        json affectedAsset
        json aiTriage
        string createdAt
    }

    SOC_NOTIFICATION {
        string id PK
        string incidentId FK
        string target
        string targetType
        string severity
        number riskScore
        string executiveSummary
        string timestamp
        string discordStatus
        string discordMessageId
        string reportLink
        string googleDriveLink
        boolean read
    }

    AUDIT_LOG {
        string id PK
        string timestamp
        string administrator
        string ipAddress
        string action
        string resource
        string details
        string status
    }

    VAULT_KEY {
        string provider PK
        string encryptedValue
        string iv
        string authTag
    }
```

---

## Store Modules & Schema Reference

### 1. `notifications_store.json` (`notificationsStore.ts`)
- **Purpose**: Tracks security alert notifications, n8n payload state, Discord webhook delivery statuses, and report URLs.
- **File Location**: `/uploads/notifications_store.json`
- **Fields**:
  - `id` (string, Primary Key): e.g. `"NOTIF-2026-001"`
  - `incidentId` (string, Foreign Key): e.g. `"INC-2026-1001"`
  - `target` (string): Target IP, domain, or hostname e.g. `"185.220.101.5"`
  - `targetType` (string): `"IP" | "DOMAIN" | "HASH" | "HOST"`
  - `severity` (string): `"INFORMATIONAL" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"`
  - `riskScore` (number): Integer range `0` to `100`
  - `executiveSummary` (string): CISO narrative narrative
  - `timestamp` (string): ISO 8601 creation time
  - `discordStatus` (string): `"DELIVERED" | "FAILED" | "PENDING" | "SENT"`
  - `discordMessageId` (string, optional): Snowflake message ID
  - `reportLink` (string, optional): Endpoint URL `/api/reports/export/pdf`
  - `googleDriveLink` (string, optional): Google Drive cloud report link
  - `read` (boolean): Unread indicator flag

**Example Record**:
```json
{
  "id": "NOTIF-2026-001",
  "incidentId": "INC-2026-1001",
  "target": "185.220.101.5",
  "targetType": "IP",
  "severity": "CRITICAL",
  "riskScore": 92,
  "executiveSummary": "BlackCat C2 node flagged across VirusTotal (18/72) and AlienVault OTX (42 pulses).",
  "timestamp": "2026-07-29T06:00:00.000Z",
  "discordStatus": "DELIVERED",
  "discordMessageId": "121458902148901234",
  "reportLink": "/api/reports/export/pdf?incidentId=INC-2026-1001",
  "googleDriveLink": "https://drive.google.com/file/d/1_sentinel_report/view",
  "read": false
}
```

---

### 2. `vault_keys.json` (`apiKeyStore.ts`)
- **Purpose**: Stores encrypted third-party API integration keys for OSINT providers.
- **File Location**: `/uploads/vault_keys.json`
- **Fields**:
  - `provider` (string, Primary Key): e.g. `"VIRUSTOTAL_API_KEY"`
  - `encryptedValue` (string): Base64-encoded cipher text
  - `iv` (string): 12-byte random initialization vector
  - `authTag` (string): AES-GCM authentication verification tag

---

### 3. `audit_logs.json` (`auditLogger.ts`)
- **Purpose**: Append-only security audit log trail.
- **File Location**: `/uploads/audit_logs.json`
- **Fields**:
  - `id` (string, Primary Key): e.g. `"AUDIT-101"`
  - `timestamp` (string): ISO 8601 event time
  - `administrator` (string): Name/role of acting user
  - `ipAddress` (string): Client IP address
  - `action` (string): e.g. `"NOTIFICATION_RETRY"`, `"VAULT_KEY_UPDATE"`
  - `resource` (string): Target object
  - `details` (string): Event description narrative
  - `status` (string): `"SUCCESS" | "FAILURE"`

---

### 4. `admin_store.json` (`adminStore.ts`)
- **Purpose**: Tracks elevated administrative sessions and password lock verification timers.
- **File Location**: `/uploads/admin_store.json`
- **Fields**:
  - `sessionId` (string, Primary Key)
  - `elevated` (boolean)
  - `elevatedAt` (string)
  - `expiresAt` (string): ISO 8601 timestamp (15-minute window)
