# 02 — System Architecture & Technology Stack

## High-Level System Architecture

SentinelSOC is architected as a full-stack, single-process web application combining a **React 18 Single Page Application (SPA)** frontend with a custom **Express TypeScript Node.js backend server**.

The platform is designed for zero external database overhead in development while maintaining complete persistence via structured, file-backed JSON stores (`notificationsStore`, `adminStore`, `apiKeyStore`, `auditLogger`).

```mermaid
graph TB
    subgraph Frontend Layer [Client-Side Browser Environment]
        UI[React 18 SPA UI]
        Router[React Router v6]
        Contexts[Auth / Admin / Notification Contexts]
        UI --> Router
        Router --> Contexts
    end

    subgraph Transport Layer [HTTP REST API / JSON]
        Contexts <-->|Fetch / REST API| ServerAPI[Express Server Router /api/*]
    end

    subgraph Backend Core Layer [Node.js Express Server]
        ServerAPI --> AuthEngine[Auth & RBAC Middleware]
        ServerAPI --> AdminEngine[Admin & Vault Store]
        ServerAPI --> NotifEngine[Notifications Store Manager]
        ServerAPI --> ThreatEngine[Threat Intel & Triage Engine]
        ServerAPI --> AuditEngine[Audit Logger Engine]
    end

    subgraph AI Engine [Google Gemini Cloud]
        ThreatEngine <-->|@google/genai SDK| Gemini[Gemini 2.5 Flash]
    end

    subgraph Orchestration Engine [n8n Automation]
        ThreatEngine <-->|HTTP Webhook| n8n[n8n Workflow Service]
    end

    subgraph External Threat Feeds
        n8n --> VT[VirusTotal API]
        n8n --> AV[AlienVault OTX API]
        n8n --> SD[Shodan API]
        n8n --> DC[Discord Webhook API]
    end

    subgraph Disk Persistence Layer [JSON File Storage]
        AdminEngine -->|Write/Read| F1[uploads/admin_store.json]
        NotifEngine -->|Write/Read| F2[uploads/notifications_store.json]
        AuditEngine -->|Write/Read| F3[uploads/audit_logs.json]
        AdminEngine -->|Write/Read| F4[uploads/vault_keys.json]
    end
```

---

## Backend Component & Store Architecture

The backend (`/server/` and `server.ts`) consists of specialized domain store managers that encapsulate file-backed persistence, validation, and encryption logic:

### 1. `server.ts` — Main Express Application Server
- Express web server bound to `0.0.0.0:3000` (container ingress requirement).
- Houses API endpoints for incidents, threat intelligence scans, playbooks, notifications, user auth, and administrative governance.
- Integrates Vite dev server middleware in development mode and static file serving in production mode (`dist/`).

### 2. `notificationsStore.ts` — Notification Store Manager
- Manages all notification records created via incoming n8n callbacks or manually triggered investigations.
- **Persistence**: File-backed at `/uploads/notifications_store.json`.
- **Fields**: `id`, `incidentId`, `target`, `targetType`, `severity`, `riskScore`, `executiveSummary`, `timestamp`, `discordStatus`, `reportLink`, `googleDriveLink`, `read`, `rawPayload`.
- **API Capabilities**: Bulk fetch, query by incident ID, mark read, clear history, and update Discord status on retry.

### 3. `adminStore.ts` — Elevated Admin Session Manager
- Handles administrative password verification and privilege elevation.
- **Auto-Lock Security Timer**: Maintains a 15-minute countdown (`900` seconds). Upon expiration or manual lock, elevated privileges are automatically revoked.
- **Persistence**: File-backed at `/uploads/admin_store.json`.

### 4. `apiKeyStore.ts` — Encrypted API Key Vault
- Stores threat intelligence provider keys (VirusTotal, AlienVault OTX, Shodan) and webhook configurations.
- **Encryption**: Uses **AES-256-GCM** authenticated encryption with random IVs to ensure keys are never stored in plain text.
- **Read-Only / Admin Enforcement**: Non-admin users see masked credentials (`vt-key-••••••••3a9b`), whereas admins with elevated sessions can update vault entries.

### 5. `auditLogger.ts` — Immutable System Audit Engine
- Appends security events (logins, session elevations, key updates, notification retries, playbook executions).
- **Persistence**: File-backed at `/uploads/audit_logs.json`.
- Provides filterable audit log queries for compliance officers and security auditors.

---

## Frontend Architecture & Context State Hierarchy

The frontend is constructed with React 18, utilizing modular Context Providers for application-wide state management:

```mermaid
graph TD
    App[App.tsx Root] --> QueryProvider[QueryClientProvider]
    QueryProvider --> ThemeProvider[ThemeProvider]
    ThemeProvider --> NotifProvider[NotificationProvider]
    NotifProvider --> AuthProvider[AuthProvider]
    AuthProvider --> AdminProvider[AdminProvider]
    AdminProvider --> Router[BrowserRouter]
    Router --> Layout[Layout / AppRoutes]

    subgraph Context Responsibilities
        NotifProvider -.->|Exposes| NotifState[socNotifications, unreadCount, retryNotification]
        AuthProvider -.->|Exposes| AuthState[user, hasRole, login, logout]
        AdminProvider -.->|Exposes| AdminState[adminVerified, remainingSeconds, verifyPassword]
    end
```

---

## Comprehensive Technology Stack

### Frontend Stack

| Technology | Purpose | Implementation Notes |
| :--- | :--- | :--- |
| **React 18** | UI Component Framework | Functional components with strict TypeScript types and React Hooks. |
| **Vite** | Build Tool & Dev Server | Fast HMR, bundled client assets in `dist/`. |
| **TypeScript** | Static Type Safety | Strict type definitions across incidents, notifications, and telemetry (`/src/types/soc.ts`). |
| **TailwindCSS v4** | Utility-First Styling | Custom cyber themes (`CYBER_DARK`, `MIDNIGHT_OLED`, `MATRIX_GREEN`). |
| **Lucide React** | Iconography System | Standardized vector icons across UI elements. |
| **TanStack Query** | Client Data Fetching | Caching and background polling for real-time dashboard updates. |
| **Recharts** | Data Visualization | Metrics charts, threat trends, and risk distribution graphs. |

### Backend Stack

| Technology | Purpose | Implementation Notes |
| :--- | :--- | :--- |
| **Node.js v20** | JavaScript Runtime | Event-driven server runtime environment. |
| **Express.js v4** | Web Server Framework | Middleware pipeline, REST API routing, CORS, and error handling. |
| **esbuild** | Server Bundler | Compiles `server.ts` into CommonJS `dist/server.cjs` for production. |
| **@google/genai** | Gemini AI SDK | Google's official Gemini TypeScript SDK for server-side AI calls. |
| **Crypto (Node.js)** | Security & Encryption | AES-256-GCM vault encryption and PBKDF2/bcrypt hashing. |

---

## Security & Governance Architecture

```
+-----------------------------------------------------------------------+
|                       SENTINELSOC SECURITY MODEL                       |
+-----------------------------------------------------------------------+
| 1. Role-Based Access Control (RBAC)                                   |
|    - ADMIN: Full system access, API key vault, policies, backup       |
|    - ANALYST: Incident triage, playbook execution, Copilot chat       |
|    - AUDITOR: Read-only access to health, telemetry, and audit logs   |
|                                                                       |
| 2. Elevated Administration Guard                                       |
|    - Standard Admin session requires explicit password verification   |
|    - 15-Minute Countdown Timer automatically locks session            |
|                                                                       |
| 3. AES-256-GCM Encrypted Storage                                      |
|    - Third-party API keys encrypted at rest in /uploads/vault_keys.json|
|                                                                       |
| 4. Append-Only Audit Trail                                            |
|    - All administrative & incident actions recorded with actor context|
+-----------------------------------------------------------------------+
```
