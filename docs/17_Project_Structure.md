# 17 — Comprehensive Project Structure

## Overview

This document describes the complete directory hierarchy and module organization of the SentinelSOC project.

```
sentinelsoc/
├── .env.example                    # Template for environment configuration
├── .gitignore                      # Git exclusion patterns
├── Dockerfile                      # Production container definition
├── package.json                    # Project metadata & npm dependencies
├── tsconfig.json                   # TypeScript compiler configuration
├── vite.config.ts                  # Vite SPA bundler configuration
│
├── docs/                           # Enterprise Technical Documentation
│   ├── 01_Executive_Summary.md     # Phase 1: High-level overview & pitch
│   ├── 02_System_Architecture.md   # Phase 1: High-level system topology
│   ├── 03_Threat_Model.md          # Phase 1: STRIDE threat model
│   ├── 04_Frontend_Guide.md        # Phase 2: React architecture & views
│   ├── 05_Backend_Guide.md         # Phase 2: Express server & API endpoints
│   ├── 06_AI_Engine.md             # Phase 2: Gemini 2.5 Flash integration
│   ├── 07_Threat_Intelligence.md  # Phase 3: Threat intel & OSINT engines
│   ├── 08_SOAR_and_n8n.md          # Phase 3: n8n workflow orchestration
│   ├── 09_API_Reference.md         # Phase 3: Exhaustive API reference
│   ├── 10_Database.md              # Phase 4: Data persistence & stores
│   ├── 11_Deployment.md            # Phase 4: Docker & Cloud deployment
│   ├── 12_User_Guide.md            # Phase 4: Analyst operational manual
│   ├── 13_Administration_Guide.md  # Phase 4: Admin & governance guide
│   ├── 14_Security.md              # Phase 4: Security & AES-256 vault
│   ├── 15_Contributing.md          # Phase 4: Contributor & developer guide
│   ├── 16_Troubleshooting.md       # Phase 4: Diagnostics & resolution
│   ├── 17_Project_Structure.md     # Phase 4: Directory tree reference
│   ├── 18_Architecture_Decisions.md # Phase 4: Architecture Decision Records
│   ├── 19_Glossary.md              # Phase 4: Terminology definitions
│   └── 20_FAQ.md                   # Phase 4: Frequently Asked Questions
│
├── server.ts                       # Express backend application entrypoint
├── server/                         # Backend domain stores & helpers
│   ├── adminStore.ts               # Elevated admin session store
│   ├── apiKeyStore.ts              # Encrypted API key vault
│   ├── auditLogger.ts              # Immutable audit logger
│   ├── n8nThreatIntel.ts           # n8n webhook triggers & callbacks
│   └── notificationsStore.ts       # Notifications manager
│
├── src/                            # React 18 Frontend Application
│   ├── assets/                     # Graphic assets and logos
│   ├── components/                 # Sub-components & widgets
│   ├── contexts/                   # React Context Providers
│   ├── layouts/                    # Layout wrappers (MainLayout, AuthLayout)
│   ├── pages/                      # Application views & dashboards
│   ├── routes/                     # React Router switch definitions
│   └── types/                      # Shared TypeScript interface definitions
│
└── uploads/                        # Persistent file storage directory
    ├── admin_store.json            # Elevated session state
    ├── audit_logs.json             # Immutable audit trail
    ├── notifications_store.json    # Saved notifications
    └── vault_keys.json             # Encrypted integration credentials
```

---

## Directory Responsibilities

- `/docs/`: Contains publication-ready enterprise documentation across all 4 phases.
- `/server/`: Modular store managers enforcing data persistence, encryption, and audit logging.
- `/src/`: React frontend written with TailwindCSS and Lucide icons.
- `/uploads/`: File-backed storage volume mounted into Docker containers.
