# 03 — End-to-End Project & Data Flow

## Overview

This document provides a comprehensive breakdown of the end-to-end operational workflows, data flows, and event sequences within **SentinelSOC**. It details how raw telemetry and target indicators move from initial ingestion through multi-engine threat enrichment, AI triage, notification dispatch, analyst workbench investigation, and playbook containment.

---

## End-to-End Incident Sequence Diagram

The following Mermaid sequence diagram illustrates the lifecycle of an incident across all system modules:

```mermaid
sequenceDiagram
    autonumber
    actor Analyst as SOC Analyst / SIEM Event
    participant UI as React SPA Frontend
    participant Server as Express Server (server.ts)
    participant Gemini as Google Gemini 2.5 Flash AI
    participant n8n as n8n Automation Engine
    participant Feeds as Threat Feeds (VT/OTX/Shodan)
    participant Discord as Discord Webhook Channel
    participant Store as Notifications Store (JSON)

    Analyst->>UI: Submit Target Recon / Ingest Incident Alert
    UI->>Server: POST /api/threat-intel/recon (Target: IP/Domain/Hash)
    
    Server->>Gemini: Request Initial Triage & Severity Assessment
    Gemini-->>Server: Return Risk Score, Severity & AI Summary
    
    Server->>n8n: Trigger n8n Webhook Workflow with Target & Callback URL
    
    par Multi-Engine OSINT Scan
        n8n->>Feeds: Query VirusTotal (Detections & Reputation)
        n8n->>Feeds: Query AlienVault OTX (Active Pulses)
        n8n->>Feeds: Query Shodan (Open Ports & Vulns)
    end
    
    Feeds-->>n8n: Aggregate Raw Threat Dossier
    
    n8n->>Discord: Post Formatted Rich Embed Alert
    Discord-->>n8n: Return HTTP 200 / Message ID
    
    n8n->>Server: POST /api/threat-intel/n8n-callback (Enriched Payload)
    
    Server->>Store: Create/Update SOCNotification Record
    Server-->>UI: Real-Time Notification Update (Polling/WebSocket)
    
    UI->>Analyst: Update Notification Bell Count & Toast Alert
    
    Analyst->>UI: Open Incident Detail Workbench
    UI->>Server: GET /api/incidents/:id & GET /api/notifications/incident/:id
    Server-->>UI: Return Incident Data, Attack Graph, Telemetry & Discord Status
    
    Analyst->>UI: Execute Playbook Action (e.g. Isolate Host)
    UI->>Server: POST /api/incidents/:id/playbook/execute
    Server-->>UI: Confirm Action Executed & Log Audit Trail
```

---

## Detailed Step-by-Step Operational Workflow

### Phase 1: Ingestion & Target Reconnaissance
- **Sources**:
  - Automated SIEM event logs ingested via `/api/incidents`.
  - Manual target investigation requested by a SOC analyst via the **Target Recon Quick Action** button in the top navigation bar.
- **Target Types**: IP addresses (e.g., `185.220.101.5`), Domains (e.g., `update-service-cdn.com`), File Hashes (MD5/SHA256), or Endpoint Hostnames.

### Phase 2: Multi-Engine Threat Intelligence Enrichment (n8n Workflow)
- **n8n Orchestration**: The backend sends an asynchronous HTTP POST request to the configured n8n webhook URL (`N8N_WEBHOOK_URL`).
- **Parallel Scanning**:
  1. **VirusTotal**: Scans domain/IP against 70+ security vendors, retrieving malicious verdict ratios and community scores.
  2. **AlienVault OTX**: Queries pulses and threat actor tags linked to the indicator.
  3. **Shodan**: Scans target IP for open management ports (e.g., SSH, RDP, SMB), SSL certificate details, and associated CVEs.

### Phase 3: AI Triage & Risk Assessment (Google Gemini 2.5 Flash)
- **Model Call**: Server sends the aggregated threat payload to Gemini 2.5 Flash via `@google/genai`.
- **Generated Intelligence**:
  - **Severity Rating**: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, or `INFORMATIONAL`.
  - **Numeric Risk Score**: `0` (Clean) to `100` (Confirmed Critical Threat).
  - **Executive Summary**: 2-3 sentence narrative explaining the threat scenario for CISOs and analysts.
  - **MITRE ATT&CK Mapping**: Maps indicators to specific tactics (e.g., *Command and Control [TA0011]*, *Credential Access [TA0006]*).
  - **Recommended Playbook Actions**: Actionable containment steps.

### Phase 4: Notification Dispatch & Delivery Tracking
- **Discord Webhook Output**: n8n constructs a color-coded Discord Embed card matching the incident severity and posts it to the configured Discord channel.
- **Callback Payload**: n8n posts the final enriched results back to SentinelSOC at `/api/threat-intel/n8n-callback`.
- **Notification Center Storage**:
  - The callback handler normalizes the Discord delivery status (`DELIVERED`, `FAILED`, `PENDING`) and writes a new `SOCNotification` record to `notificationsStore`.
  - The notification history is persisted to `/uploads/notifications_store.json` so alerts remain accessible after browser refresh.

### Phase 5: Analyst Investigation & Workbench Navigation
- **Real-Time Notification UI**:
  - The **Notification Bell** in the top navbar increments its unread counter badge.
  - Clicking the bell opens a slide-over dropdown with high-priority notifications.
  - Clicking **"Open Full Notification Center"** navigates to `/notifications` with complete filter controls (`All`, `Unread`, `Critical`, `Discord Delivered`, `Discord Failed`).
- **Incident Workbench Sub-Tabs**:
  1. **AI Analysis**: Gemini root cause summary, risk breakdown, and affected asset telemetry.
  2. **Attack Graph**: Interactive node-link topology showing threat origin, C2 nodes, internal jump boxes, and targeted databases.
  3. **Telemetry Logs**: Filterable network flow logs, process trees, and DNS requests.
  4. **MITRE ATT&CK**: Matrix mapping observed adversary techniques.
  5. **Playbook Automation**: Interactive containment controls (Host Isolation, IP Block, Credential Revocation).
  6. **Gemini Copilot**: Real-time AI chat interface for threat hunting queries.
  7. **Notifications & Discord Webhook**: Displays live Discord embed preview, delivery timestamp, PDF report links, Google Drive report links, and a **Retry Notification** button.

### Phase 6: Containment, Reporting & Notification Retry
- **Playbook Execution**: Clicking containment steps executes simulated or automated SOAR actions, updating the incident state to `CONTAINED` or `RESOLVED`.
- **Notification Retry Flow**:
  - If a Discord delivery fails or if an analyst needs to re-notify the team, clicking **"Retry Notification"** triggers a backend POST to `/api/notifications/:id/retry`.
  - The backend re-executes the n8n webhook, updates `discordStatus` to `DELIVERED`, and logs an entry in `auditLogger`.
- **Report Generation**: PDF incident reports and Google Drive sync links are accessible directly from both the Notification Center and Incident Workbench.

---

## Data Model & Payload Schemas

### `SOCNotification` Schema (`/src/types/soc.ts`)

```typescript
export interface SOCNotification {
  id: string;                      // e.g. "NOTIF-2026-001"
  incidentId: string;              // e.g. "INC-2026-1001"
  target: string;                  // e.g. "185.220.101.5"
  targetType?: string;             // "IP" | "DOMAIN" | "HASH" | "HOST"
  severity: Severity;              // "INFORMATIONAL" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  riskScore: number;               // 0 to 100
  executiveSummary: string;        // AI-generated narrative
  timestamp: string;               // ISO 8601 timestamp string
  discordStatus: 'DELIVERED' | 'FAILED' | 'PENDING' | 'SENT';
  discordMessageId?: string;       // Discord message snowflake ID
  reportLink?: string;             // PDF export API endpoint URL
  googleDriveLink?: string;        // Google Drive export URL
  read: boolean;                   // Unread flag
  rawPayload?: any;                // Raw n8n callback JSON payload
}
```
