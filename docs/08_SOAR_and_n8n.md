# 08 — SOAR Automation & n8n Workflow Orchestration

## Overview

SentinelSOC integrates **Security Orchestration, Automation, and Response (SOAR)** capabilities powered by **n8n workflow automation**. When an incident or indicator of compromise (IOC) is detected, SentinelSOC triggers n8n webhooks to orchestrate multi-engine OSINT intelligence gathering, AI synthesis, Discord notification delivery, and backend state updates automatically.

```mermaid
graph TD
    Trigger[Express Server triggers n8n Webhook] --> Node1[1. Webhook Ingress Node]
    Node1 --> Node2[2. IOC Normalization & Syntax Parser]
    
    subgraph Parallel OSINT Gathering
        Node2 --> Node3A[3A. VirusTotal Scan Node]
        Node2 --> Node3B[3B. AlienVault OTX Node]
        Node2 --> Node3C[3C. Shodan Recon Node]
        Node2 --> Node3D[3D. WHOIS & DNS Resolver Node]
    end

    Node3A & Node3B & Node3C & Node3D --> Node4[4. Evidence Aggregation & Correlation]
    Node4 --> Node5[5. Google Gemini AI Analysis Node]
    Node5 --> Node6[6. Executive Summary & PDF Report Generator]
    Node6 --> Node7[7. Discord Webhook Notification Dispatch]
    Node7 --> Node8[8. SentinelSOC Backend Callback Node]
    Node8 --> Node9[9. Real-Time Frontend UI Sync]
```

---

## Detailed Step-by-Step Workflow Nodes

### Node 1: Webhook Ingress Node
- **Role**: Receives POST request from SentinelSOC backend (`triggerN8nScansForIncident`).
- **Input Payload**:
  ```json
  {
    "target": "185.220.101.5",
    "target_type": "IP",
    "incident_id": "INC-2026-1001",
    "scan_id": "SCAN-1719601200000",
    "severity": "CRITICAL"
  }
  ```
- **Timeout & Failure Handling**: Enforces 10-second HTTP timeout. Unresponsive requests trigger an automatic retry attempt after a 2-second delay.

---

### Node 2: IOC Normalization & Syntax Parser
- **Role**: Validates and routes target indicators based on type (`IP`, `DOMAIN`, `URL`, `HASH_SHA256`).
- **Output**: Cleaned target string and routing flags for provider sub-branches.

---

### Node 3: Multi-Provider OSINT Reconnaissance Nodes
- **VirusTotal Node**: Queries `/api/v3/ip_addresses/{ip}` using decrypted vault keys.
- **AlienVault OTX Node**: Inquires `/api/v1/indicators/IPv4/{ip}/general`.
- **Shodan Recon Node**: Queries `/shodan/host/{ip}` for exposed service ports.
- **WHOIS & DNS Node**: Performs reverse DNS and registrar queries.
- **Failure Handling**: Individual provider API rate-limit errors or timeouts ($>5\text{s}$) are caught gracefully; execution continues with remaining available providers without aborting the workflow.

---

### Node 4: Evidence Aggregation & Risk Engine Node
- **Role**: Combines individual provider payloads into a unified threat JSON document and computes the 0–100 risk score.
- **Output Payload**:
  ```json
  {
    "target": "185.220.101.5",
    "incident_id": "INC-2026-1001",
    "positives": 18,
    "total_vendors": 72,
    "pulses": 42,
    "open_ports": [80, 443, 3389],
    "calculated_risk_score": 92
  }
  ```

---

### Node 5: Google Gemini AI Analysis Node
- **Role**: Transmits aggregated evidence JSON to Gemini 2.5 Flash via system prompt.
- **Output**: Structured CISO executive summary, root cause analysis, MITRE ATT&CK mapping, and remediation steps.

---

### Node 6: Report Generation Node
- **Role**: Formats the investigation result into markdown and invokes the SentinelSOC PDF export utility (`GET /api/reports/export/pdf`).
- **Output**: Generated downloadable PDF link (`/api/reports/export/pdf?incidentId=INC-2026-1001`).

---

### Node 7: Discord Notification Webhook Dispatch Node
- **Role**: Formats a high-visibility Discord embed message and posts it to the configured Discord channel webhook URL.
- **Discord Embed Output**: Includes color-coded severity bar (Red for Critical, Orange for High), target indicator, VirusTotal ratio, Gemini executive summary, and direct link to the SentinelSOC incident workbench.

```
+-------------------------------------------------------------+
| 🚨 [CRITICAL] SentinelSOC Alert: BlackCat C2 Node           |
+-------------------------------------------------------------+
| Target IOC   : 185.220.101.5 (IPv4)                          |
| Incident ID  : INC-2026-1001                                |
| Risk Score   : 92 / 100 [CRITICAL]                          |
| VirusTotal   : 18 / 72 Security Vendors Flagged Malicious   |
| AlienVault   : 42 Active Threat Pulses                       |
| Shodan Ports : 80, 443, 3389 (RDP Exposed)                  |
|                                                             |
| 📝 Executive Summary:                                       |
| Confirmed active BlackCat/ALPHV C2 node beaconing from asset|
| FIN-SRV-01. RDP exposure detected on port 3389.             |
|                                                             |
| [View Workbench in SentinelSOC]  [Download PDF Report]      |
+-------------------------------------------------------------+
```

---

### Node 8: SentinelSOC Backend Callback Node
- **Role**: Issues HTTP POST request to `/api/threat-intel/n8n-callback` on the SentinelSOC Express server.
- **Callback Payload Structure**:
  ```json
  {
    "target": "185.220.101.5",
    "target_type": "IP",
    "incident_id": "INC-2026-1001",
    "scan_id": "SCAN-1719601200000",
    "virus_total": { "positives": 18, "total": 72 },
    "alienvault": { "pulses": 42 },
    "shodan": { "ports": [80, 443, 3389] },
    "ai_summary": "Confirmed active BlackCat C2 node.",
    "discord_status": "DELIVERED",
    "pdf_report_url": "/api/reports/export/pdf?incidentId=INC-2026-1001"
  }
  ```

---

### Node 9: Frontend UI Synchronization
- **Role**: Upon receiving the callback, the Express server updates `notificationsStore` and `threatIntelScansStore`.
- **UI Update**: The Notification Center badge updates instantly, and the `LiveIncidentFeed` and `IncidentDetailWorkbench` display enriched threat intelligence telemetry.

---

## End-to-End Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    participant Server as Express Server (server.ts)
    participant n8n as n8n SOAR Workflow
    participant OSINT as OSINT APIs (VT/OTX/Shodan)
    participant Gemini as Gemini 2.5 Flash
    participant Discord as Discord Webhook
    participant UI as React Frontend

    Server->>n8n: POST N8N_THREAT_INTEL_WEBHOOK (IOC Payload)
    n8n->>OSINT: Parallel Recon Queries
    OSINT-->>n8n: Provider Telemetry Responses
    n8n->>Gemini: Evidence-Based Prompt
    Gemini-->>n8n: AI Analysis & Summary
    n8n->>Discord: Post Formatted Embed Alert
    Discord-->>n8n: HTTP 200 OK (Delivered)
    n8n->>Server: POST /api/threat-intel/n8n-callback
    Server->>Server: Update notificationsStore & auditLogger
    Server-->>UI: Real-Time Polling Updates Notification Center & Workbench
```
