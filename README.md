# SentinelSOC — AI-Powered Security Operations Center Platform

[![Platform](https://img.shields.io/badge/Platform-SentinelSOC-blue.svg)](https://ai.studio/build)
[![Stack](https://img.shields.io/badge/Stack-React%2018%20%7C%20Express%20%7C%20TypeScript%20%7C%20TailwindCSS-indigo.svg)](#technology-stack)
[![AI Engine](https://img.shields.io/badge/AI%20Engine-Google%20Gemini%202.5%20Flash-emerald.svg)](#ai--threat-intelligence)
[![Automation](https://img.shields.io/badge/SOAR-n8n%20%2B%20Discord%20Webhooks-purple.svg)](#automation--integrations)

---

## Executive Summary

**SentinelSOC** is an enterprise-grade, full-stack **Security Operations Center (SOC) Automation and Incident Response Platform**. Designed to tackle alert fatigue and accelerate Mean Time to Respond (MTTR), SentinelSOC merges real-time threat intelligence enrichment, Google Gemini 2.5 Flash AI triage, automated SOAR playbooks, and multi-channel notification workflows into a unified, high-velocity analyst workbench.

---

## Key Platform Capabilities

- **⚡ Real-Time Live Incident Feed**: Monitor incoming threats across network endpoints, cloud infrastructure, and user identities with live severity filtering and instant status tracking.
- **🧠 Gemini 2.5 Flash AI Triage**: Automated root cause analysis, risk scoring (0-100), MITRE ATT&CK tactic/technique mapping, and executive summary generation.
- **🛰️ Multi-Engine Threat Intelligence (n8n Workflow)**: Deep reconnaissance across VirusTotal, AlienVault OTX, and Shodan integrated via n8n automated orchestrations.
- **💬 Notification Center & Discord Webhook Delivery**: Unified notification center with real-time delivery status, unread counters, Discord embed previews, and one-click notification retries.
- **🛡️ Governance, RBAC & Elevated Admin Sessions**: Role-based access control (`ADMIN`, `ANALYST`, `AUDITOR`), AES-256 encrypted API key vault, 15-minute elevated session password verification, system telemetry, audit logging, and automated backups.
- **🤖 Interactive SOC Copilot**: Natural-language AI assistant embedded directly inside the incident workbench for threat hunting and remediation query guidance.

---

## Technical Architecture Overview

```mermaid
graph TD
    Client[React 18 SPA Frontend] -->|REST API / JSON| ExpressServer[Express + Vite Node.js Server]
    
    subgraph Express Backend Services
        ExpressServer --> Auth[Auth & Session Engine]
        ExpressServer --> Admin[Admin & AES-256 Vault Store]
        ExpressServer --> Notif[Notification Store Manager]
        ExpressServer --> Audit[Audit Logger Service]
        ExpressServer --> ThreatEngine[Threat Intel & Incident Engine]
    end

    ThreatEngine -->|@google/genai SDK| GeminiAPI[Google Gemini 2.5 Flash AI]
    ThreatEngine -->|HTTP Webhook| n8n[n8n Automation Engine]

    subgraph External Ecosystem
        n8n --> VirusTotal[VirusTotal API]
        n8n --> AlienVault[AlienVault OTX API]
        n8n --> Shodan[Shodan API]
        n8n --> Discord[Discord Webhook Channel]
    end
```

---

## Getting Started

### Prerequisites

- **Node.js**: v18.x or v20.x installed
- **npm** or **bun**: Package manager

### Environment Configuration

Create a `.env` file at the root of the project (copying from `.env.example`):

```env
# Server Port
PORT=3000

# Google Gemini API Key (Server-Side Only)
GEMINI_API_KEY=your_gemini_api_key_here

# Third-Party Threat Intel Keys (Managed via Admin UI or .env)
VIRUSTOTAL_API_KEY=
ALIENVAULT_API_KEY=
SHODAN_API_KEY=
N8N_WEBHOOK_URL=
```

### Installation & Execution

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:3000`.

3. **Build for Production**:
   ```bash
   npm run build
   npm run start
   ```

---

## Documentation Index

Explore our comprehensive documentation suite in the `/docs` directory:

| Document | Title & Focus | Target Audience |
| :--- | :--- | :--- |
| [01_Project_Overview.md](./docs/01_Project_Overview.md) | **Project Overview & Business Value**<br>Core problem, purpose, key modules, stakeholder roles. | Analysts, CISOs, Technical Leads |
| [02_System_Architecture.md](./docs/02_System_Architecture.md) | **System Architecture & Tech Stack**<br>Full-stack architecture, technology stack, component interactions, security & RBAC. | Engineers, System Architects, Admins |
| [03_Project_Flow.md](./docs/03_Project_Flow.md) | **End-to-End Project & Data Flow**<br>Incident lifecycle, sequence diagrams, threat intel enrichment, notification flow. | Analysts, Developers, Integrators |

---

## Directory Structure

```
.
├── docs/                         # Enterprise documentation suite
│   ├── 01_Project_Overview.md
│   ├── 02_System_Architecture.md
│   └── 03_Project_Flow.md
├── server/                       # Backend domain engines & store managers
│   ├── adminStore.ts             # Admin user elevation & session timeout store
│   ├── apiKeyStore.ts            # AES-256 encrypted API key vault
│   ├── auditLogger.ts            # Append-only audit log manager
│   ├── n8nThreatIntel.ts         # n8n webhook orchestration & payload parsing
│   └── notificationsStore.ts     # Persistent notification store manager
├── src/                          # Frontend React SPA codebase
│   ├── components/               # UI components & admin views
│   │   ├── admin/                # Admin sub-views (Dashboard, Users, Health, Audit, Backup, Policies)
│   │   ├── ApiKeyManager.tsx     # Integration key vault management UI
│   │   ├── IncidentDetailWorkbench.tsx # Incident investigation workbench with tabs
│   │   ├── LiveIncidentFeed.tsx  # Interactive incident monitoring feed
│   │   ├── Navbar.tsx            # Navigation sidebar & header
│   │   ├── TopNavbar.tsx         # Header with Global Search & Notification Bell
│   │   └── ...
│   ├── contexts/                 # React Context Providers
│   │   ├── AdminContext.tsx      # Elevated session context & 15m timer
│   │   ├── AuthContext.tsx       # RBAC & user session context
│   │   ├── NotificationContext.tsx # Real-time notification store context
│   │   └── ThemeContext.tsx      # Cyber theme context
│   ├── pages/                    # Main application view pages
│   │   ├── AdministrationPage.tsx# System Governance & Administration Page
│   │   ├── DashboardPage.tsx     # SOC Operations Dashboard
│   │   ├── IncidentsPage.tsx     # Incident Management Workbench Page
│   │   ├── NotificationsPage.tsx # SentinelSOC Notification Center Page
│   │   ├── SettingsPage.tsx      # User Security Settings Page
│   │   └── ...
│   ├── types/                    # Shared TypeScript interfaces & types
│   │   └── soc.ts                # Incident, Artifact, Notification, Audit types
│   └── routes/                   # React Router route definitions
├── server.ts                     # Main Express backend server entrypoint
└── package.json                  # Dependencies and build scripts
```

---

## License & Compliance

*SentinelSOC is maintained under corporate security policies. All API credentials and secret keys must be managed in accordance with SOC 2 Type II and ISO 27001 guidelines.*
