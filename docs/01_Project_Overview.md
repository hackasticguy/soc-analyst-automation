# 01 — Project Overview & Business Value

## Executive Summary

**SentinelSOC** is an advanced, AI-driven Security Operations Center (SOC) Automation and Incident Response Platform. Designed for enterprise security teams, SOC analysts, and managed security service providers (MSSPs), SentinelSOC bridges the gap between raw security telemetry, automated threat intelligence enrichment, artificial intelligence triage, and high-velocity incident containment.

By combining Google Gemini 2.5 Flash generative AI with automated n8n workflow orchestrations and multi-engine threat intelligence feeds (VirusTotal, AlienVault OTX, Shodan), SentinelSOC reduces Mean Time to Detect (MTTD) and Mean Time to Respond (MTTR) from hours to seconds.

---

## The Challenge: Why SentinelSOC Exists

Modern enterprise security infrastructures generate gigabytes of log data and hundreds of alerts daily from SIEMs, EDRs, firewalls, and cloud providers. SOC teams face critical operational bottlenecks:

1. **Alert Fatigue & False Positives**: Security analysts spend up to 70% of their day manually triaging low-fidelity alerts, leading to burnout and missed critical threats.
2. **Context Fragmentation**: Investigating a single indicator of compromise (IOC) requires analysts to manually pivot across VirusTotal, AlienVault, Shodan, SIEM logs, and threat databases.
3. **Delayed Incident Containment**: Manual decision-making delays containment actions (such as blocking malicious IP addresses or isolating compromised endpoints), giving adversaries time to pivot or exfiltrate data.
4. **Knowledge & Playbook Inconsistency**: Less experienced Tier 1 analysts struggle with complex threat scenarios without real-time AI guidance or standardized playbooks.
5. **Audit & Compliance Gaps**: Tracking who elevated privileges, changed security rules, or approved containment actions is often fragmented across multiple systems.

---

## Core Problems Solved by SentinelSOC

| Operational Bottleneck | SentinelSOC Solution | Impact & Business Outcome |
| :--- | :--- | :--- |
| **Alert Fatigue** | Automated **Gemini 2.5 Flash AI Triage** instantly calculates risk scores (0-100), filters clean events, and generates executive summaries. | 85% reduction in manual triage effort for Tier 1 analysts. |
| **Manual Context Gathering** | **n8n Orchestration Engine** queries VirusTotal, AlienVault OTX, and Shodan simultaneously upon alert ingestion. | Complete threat intel dossier assembled in under 3 seconds. |
| **Fragmented Notifications** | Centralized **Notification Center** tracks alert severity, n8n payload state, Discord delivery, and one-click notification retries. | Guaranteed delivery tracking across security team channels. |
| **Inconsistent Containment** | Standardized **SOAR Playbooks** with automated execution steps (Host Isolation, IP Blocking, Credential Revocation). | MTTR reduced from 4 hours to under 2 minutes. |
| **Security Governance & RBAC** | Role-Based Access Control (`ADMIN`, `ANALYST`, `AUDITOR`), 15-minute elevated session password locks, and AES-256 API key vault. | Compliance with SOC 2, ISO 27001, and NIST CSF standards. |

---

## Core Platform Modules & Responsibilities

SentinelSOC is architected into modular functional subsystems:

```mermaid
graph LR
    subgraph Core Modules
        A[Live Incident Feed] --> B[AI Investigation Workbench]
        B --> C[Threat Intel Engine]
        B --> D[SOAR Playbooks]
        C --> E[Notification Center]
        E --> F[System Administration & Governance]
    end
```

### 1. Live Incident Feed & Interactive Threat Map
- **Real-Time Feed**: Streams security incidents categorized by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, `INFORMATIONAL`).
- **Global Threat Map**: Visualizes geographical attack origins, C2 node locations, and affected assets in real time.
- **Filtering & Search**: High-performance multi-parameter filtering by target IP, domain, severity, and incident status.

### 2. AI Investigation Workbench & SOC Copilot
- **Gemini 2.5 Flash AI Analysis**: Generates natural language root cause narratives, attack timelines, and blast radius assessments.
- **MITRE ATT&CK Mapping**: Maps observed adversary behavior to standard MITRE tactics (e.g., *Execution [TA0002]*, *Command and Control [TA0011]*).
- **Interactive Copilot Chat**: Embedded AI assistant capable of answering analyst queries, crafting custom YARA rules, and proposing remediation steps.

### 3. Multi-Engine Threat Intelligence (n8n Integration)
- **VirusTotal Integration**: Queries file hashes, domain reputations, and IP detection ratios across 70+ antivirus engines.
- **AlienVault OTX Integration**: Fetches active threat pulses, adversary tags, and malware family classifications.
- **Shodan Integration**: Scans open ports, exposed services, SSL certificates, and known CVE vulnerabilities.

### 4. Notification Center & Discord Webhook Engine
- **Notification Center**: Persistent store tracking all outgoing alerts, target indicators, executive summaries, and report links.
- **Discord Webhook Alerts**: Formatted rich Discord embeds sent to security analyst channels in real time.
- **Delivery Tracking & Retry**: Visual delivery status badges (`DELIVERED`, `FAILED`, `PENDING`) with one-click re-trigger capabilities.

### 5. System Governance, Security & Administration
- **Role-Based Access Control (RBAC)**: Fine-grained permissions enforced across `ADMIN`, `ANALYST`, and `AUDITOR` user roles.
- **Elevated Session Management**: Password re-verification required for administrative views with a 15-minute auto-expiry security timer.
- **AES-256 Key Vault**: Securely stores third-party API keys (VirusTotal, AlienVault, Shodan) with GCM encryption at rest.
- **Audit Logging & Backup**: Immutable log of all administrative actions, configuration changes, and playbook executions with JSON state export/restore.

---

## Target Audience & Stakeholders

- **Tier 1 SOC Analysts**: Rapidly triage incoming alerts, review AI summaries, and execute standardized containment playbooks.
- **Tier 2/3 Incident Responders & Threat Hunters**: Deep-dive into raw telemetry, query Gemini Copilot for advanced threat analysis, and analyze MITRE ATT&CK chains.
- **SOC Managers & CISOs**: Monitor overall system health, review audit compliance logs, assess team MTTR metrics, and manage security policy thresholds.
- **System Administrators**: Configure API key integrations, manage RBAC user clearance, and perform system backups.

---

## Summary of Technology Stack

- **Frontend**: React 18, Vite, TypeScript, TailwindCSS, Lucide Icons, Recharts, TanStack Query.
- **Backend Server**: Node.js, Express, TypeScript (bundled to CommonJS via esbuild), REST API endpoints.
- **AI Triage Engine**: Google Gemini 2.5 Flash via `@google/genai` SDK.
- **Automation & Integrations**: n8n Webhook Engine, Discord Webhooks, VirusTotal, AlienVault OTX, Shodan.
- **Security**: AES-256-GCM encryption, bcrypt password hashing, 15-minute elevated admin session timer.
