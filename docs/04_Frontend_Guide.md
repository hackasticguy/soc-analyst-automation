# 04 — Frontend Architecture & Component Guide

## Overview

The SentinelSOC frontend is built as a high-performance, single-page application (SPA) using **React 18**, **Vite**, **TypeScript**, and **TailwindCSS**. The user interface is modeled after mission-critical security operations centers, prioritizing high data density, real-time feedback, visual threat mapping, and low-latency incident investigation workflows.

```mermaid
graph TD
    App[App.tsx] --> Providers[Global State & Context Providers]
    
    subgraph Providers
        QP[QueryClientProvider]
        TP[ThemeProvider]
        NP[NotificationProvider]
        AP[AuthProvider]
        AdminP[AdminProvider]
    end

    Providers --> Router[BrowserRouter & AppRoutes]

    subgraph Router Layouts
        AuthL[AuthLayout] --> PublicPages[Login / Register / Forgot Password]
        ProtR[ProtectedRoute] --> MainL[MainLayout]
        MainL --> SOCPages[Dashboard / Incidents / Threat Intel / SOAR / Admin / etc.]
    end
```

---

## Directory & File Structure

```
src/
├── assets/                  # Static graphic assets and logos
├── components/              # Reusable UI sub-components
│   ├── admin/               # System Governance sub-views (Dashboard, Users, Health, Audit, Backup, Policies)
│   ├── ApiKeyManager.tsx    # Integration Key Vault manager component
│   ├── Breadcrumbs.tsx      # Navigation breadcrumb tracker
│   ├── ErrorBoundary.tsx    # Global React error boundary component
│   ├── GlobalSearchModal.tsx# Keyboard shortcut (Ctrl+K) search overlay
│   ├── IncidentDetailWorkbench.tsx # Multi-tab incident investigation workbench
│   ├── IncidentList.tsx     # Filterable incident list table
│   ├── LiveIncidentFeed.tsx # Real-time streaming incident feed
│   ├── LiveThreatMap.tsx    # Interactive map visualizing global threat vectors
│   ├── MetricsBar.tsx       # Key SOC operational KPIs metrics bar
│   ├── Navbar.tsx           # Sidebar navigation menu
│   ├── TopNavbar.tsx        # Top header with global search & notification bell
│   └── UserProfileMenu.tsx  # User account dropdown & session status
├── contexts/                # React Context Providers
│   ├── AdminContext.tsx     # Elevated admin session state & 15m timer
│   ├── AuthContext.tsx      # Authentication state, user profile & RBAC
│   ├── NotificationContext.tsx # Real-time notification store context
│   └── ThemeContext.tsx     # Cyber UI color theme manager
├── layouts/                 # Page structure layouts
│   ├── AuthLayout.tsx       # Centered layout for login/registration
│   └── MainLayout.tsx       # Sidebar + Header + Content grid layout
├── pages/                   # Application page views
│   ├── AIInvestigationPage.tsx
│   ├── AdministrationPage.tsx
│   ├── AnalyticsPage.tsx
│   ├── DashboardPage.tsx
│   ├── IncidentDetailsPage.tsx
│   ├── IncidentsPage.tsx
│   ├── LoginPage.tsx
│   ├── NotificationsPage.tsx
│   ├── ReportsPage.tsx
│   ├── SettingsPage.tsx
│   ├── SoarPlaybooksPage.tsx
│   ├── ThreatHuntingPage.tsx
│   ├── ThreatIntelPage.tsx
│   ├── TimelinePage.tsx
│   └── UsersPage.tsx
├── routes/                  # React Router definitions
│   └── index.tsx            # Lazy-loaded route switch
├── types/                   # Shared TypeScript type definitions
│   └── soc.ts               # Core domain types (Incident, Notification, Audit)
└── App.tsx                  # Root application entrypoint
```

---

## Core System Mechanics

### 1. State Management Architecture
- **React Context API**: Used for global singleton state:
  - `AuthContext`: Tracks authenticated user identity, role clearance (`ADMIN`, `ANALYST`, `AUDITOR`), and session tokens.
  - `AdminContext`: Controls 15-minute elevated session clearance and password re-verification modal triggers.
  - `NotificationContext`: Manages incoming SOC notifications, unread notification counts, and real-time polling from `/api/notifications`.
  - `ThemeContext`: Toggles cyber themes (`CYBER_DARK`, `MIDNIGHT_OLED`, `MATRIX_GREEN`).
- **TanStack Query (React Query)**: Handles API data fetching, caching, automatic refetching, and background polling for real-time dashboard telemetry.

### 2. Routing & Protected Route Flow
- **Lazy Loading**: Route pages are dynamically loaded via `React.lazy()` and wrapped in `<Suspense>` with a custom spinner fallback.
- **`ProtectedRoute` Component**: Intercepts unauthenticated users and redirects them to `/login`. Enforces Role-Based Access Control (RBAC) by checking `hasRole()` permissions before granting access to sensitive views like `/admin` or `/users`.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Router as React Router
    participant PR as ProtectedRoute
    participant Auth as AuthContext
    participant Page as Target Page View

    User->>Router: Navigate to /admin
    Router->>PR: Check Route Clearance
    PR->>Auth: Validate user authenticated & role == 'ADMIN'
    alt Authorized
        Auth-->>PR: Valid
        PR->>Page: Render AdministrationPage
    else Unauthenticated
        Auth-->>PR: Invalid
        PR->>Router: Redirect to /login
    else Unauthorized Role
        Auth-->>PR: Role Mismatch
        PR->>Router: Redirect to /unauthorized
    end
```

### 3. Error Handling & Loading States
- **ErrorBoundary**: Top-level class component catching unhandled React render exceptions and presenting a clean "System Recovery" fallback interface without crashing the entire app.
- **Skeleton Loaders & Fallbacks**: Data grid tables utilize custom skeleton loaders during initial query fetches to prevent visual layout shifts.

---

## Comprehensive Page Views Reference

Below is a detailed breakdown of every major page view in SentinelSOC:

### 1. SOC Dashboard (`/`)
- **Purpose**: Central command overview displaying live operational metrics, active incident alerts, and real-time geographical threat maps.
- **Main Components**: `MetricsBar`, `LiveThreatMap`, `LiveIncidentFeed`, `SocTimelineStream`.
- **APIs Used**: `GET /api/incidents`, `GET /api/notifications`.
- **Data Flow**: Polls incident state every 5 seconds. Computes active threat counts, average MTTR, and risk distribution metrics.
- **User Interaction**: Analysts filter live incident feeds by severity or click map nodes to inspect targeted assets.
- **Expected Output**: Updated KPI cards and real-time threat feed stream.

### 2. Incident Management (`/incidents` & `/incidents/:id`)
- **Purpose**: Central repository for filtering, assigning, and investigating security incidents.
- **Main Components**: `IncidentList`, `IncidentDetailWorkbench` (featuring sub-tabs for AI Analysis, Attack Graph, Telemetry, MITRE ATT&CK, SOAR Playbooks, Gemini Copilot, and Discord Notifications).
- **APIs Used**: `GET /api/incidents`, `GET /api/incidents/:id`, `POST /api/incidents/:id/playbook/execute`, `POST /api/notifications/:id/retry`.
- **Data Flow**: Fetches single incident record along with associated threat intel scan results and notification records.
- **User Interaction**: Change status (`OPEN`, `INVESTIGATING`, `CONTAINED`), assign analysts, run playbook actions, and view live Discord embed previews.
- **Expected Output**: Complete incident dossier and execution confirmation.

### 3. Threat Hunting (`/threat-hunting`)
- **Purpose**: Proactive threat hunting interface allowing analysts to execute complex queries across SIEM logs and network flow records.
- **Main Components**: Query builder, execution history log, IOC pattern search bar.
- **APIs Used**: `GET /api/incidents`, `POST /api/threat-intel/recon`.
- **Data Flow**: Submits target query patterns to backend engines and displays matched event telemetry.
- **User Interaction**: Enter query criteria (e.g. `destination_port:443 AND risk_score:>80`), inspect matched logs, and pivot directly into incident creation.
- **Expected Output**: Tabular search results with export options.

### 4. Threat Intelligence (`/threat-intel`)
- **Purpose**: Deep-dive intelligence analysis center integrating multi-provider threat telemetry.
- **Main Components**: `ThreatIntelTab`, `ThreatIntelPanel`, OSINT provider status cards (VirusTotal, AlienVault OTX, Shodan).
- **APIs Used**: `POST /api/threat-intel/recon`, `GET /api/admin/vault/keys`.
- **Data Flow**: Initiates targeted OSINT scans and parses multi-engine detection ratios.
- **User Interaction**: Enter IP, Domain, or Hash indicators to trigger real-time reconnaissance.
- **Expected Output**: Comprehensive threat intelligence dossier including community detection scores and open ports.

### 5. AI Investigation & Copilot (`/ai-investigation`)
- **Purpose**: Direct interaction platform with Google Gemini 2.5 Flash for autonomous triage and threat hunting guidance.
- **Main Components**: `AiInvestigationPanel`, Copilot chat message log, prompt suggestion chips.
- **APIs Used**: `POST /api/threat-intel/recon` (triggers server-side Gemini generation).
- **Data Flow**: Sends analyst query and relevant incident telemetry to backend Gemini engine; streams response back to UI.
- **User Interaction**: Ask Copilot questions such as *"Draft a YARA rule for this ransomware artifact"* or *"Explain the attack vector"*.
- **Expected Output**: Natural language AI explanation, code blocks, and structured recommendations.

### 6. SOAR Playbooks (`/soar`)
- **Purpose**: Automation library for viewing and executing pre-configured incident containment playbooks.
- **Main Components**: Playbook grid cards, execution step timeline, dry-run toggle.
- **APIs Used**: `POST /api/incidents/:id/playbook/execute`.
- **Data Flow**: Sends playbook ID and step parameters to Express server for execution.
- **User Interaction**: Click "Execute Playbook" on actions like "Isolate Endpoint" or "Block Malicious IP at Firewall".
- **Expected Output**: Step-by-step progress status and audit execution log.

### 7. Reports Center (`/reports`)
- **Purpose**: Compliance and executive report generation portal.
- **Main Components**: PDF preview generator, date-range picker, report format selector.
- **APIs Used**: `GET /api/reports/export/pdf`.
- **Data Flow**: Requests server to render PDF binary or structured summary JSON.
- **User Interaction**: Select report scope (e.g. "Weekly Executive SOC Summary") and click "Download PDF".
- **Expected Output**: Downloadable, publication-ready PDF security report.

### 8. SOC Analytics (`/analytics`)
- **Purpose**: Historical analytics dashboard measuring SOC team performance, incident volume trends, and risk distributions.
- **Main Components**: Recharts line charts, bar graphs, severity pie charts, MTTR metrics.
- **APIs Used**: `GET /api/incidents`.
- **Data Flow**: Aggregates incident timeline timestamps and computes resolution averages.
- **User Interaction**: Filter metrics by 24h, 7d, 30d, or custom date ranges.
- **Expected Output**: Interactive visual charts reflecting operational trends.

### 9. Incident Timeline (`/timeline`)
- **Purpose**: Chronological event stream visualizing incident escalation phases.
- **Main Components**: Vertical timeline stream, event phase badges, actor markers.
- **APIs Used**: `GET /api/incidents`.
- **Data Flow**: Sequences events chronologically based on initial alert creation, analyst triage, and playbook containment.
- **User Interaction**: Expand timeline entries to view raw telemetry details.
- **Expected Output**: Sequential attack chain display.

### 10. SentinelSOC Notification Center (`/notifications`)
- **Purpose**: Real-time management hub for security alerts and n8n Discord webhook delivery tracking.
- **Main Components**: Notification filter tabs (`All`, `Unread`, `Critical`, `Discord Delivered`, `Discord Failed`), delivery status badges, live action controls.
- **APIs Used**: `GET /api/notifications`, `POST /api/notifications/mark-read`, `DELETE /api/notifications`, `POST /api/notifications/:id/retry`.
- **Data Flow**: Polls `/api/notifications` every 3 seconds to update unread badge counts and notification cards.
- **User Interaction**: Filter by status, mark read, clear history, or click **"Retry Notification"** to re-deliver failed Discord webhooks.
- **Expected Output**: Updated notification history and confirmation toasts.

### 11. User Settings & Profile (`/settings` & `/profile`)
- **Purpose**: User profile management, password updates, theme preference toggles, and notification preferences.
- **Main Components**: Profile form, theme selector, notification toggle switches.
- **APIs Used**: `GET /api/auth/me`, `POST /api/auth/update-profile`.
- **Data Flow**: Fetches current user session data and updates user preferences.
- **User Interaction**: Toggle dark/cyber theme modes or change account details.
- **Expected Output**: Updated UI theme and saved user settings.

### 12. Administration & System Governance (`/admin`)
- **Purpose**: Elevated administrative console for system health monitoring, RBAC user management, API key vault, audit logs, and backups.
- **Main Components**: Elevated password modal (`AdminVerificationModal`), sub-view tabs (`Dashboard`, `Users`, `Health`, `Audit`, `Backup`, `Policies`), `ApiKeyManager`.
- **APIs Used**: `POST /api/admin/verify-password`, `GET /api/admin/vault/keys`, `POST /api/admin/vault/keys`, `GET /api/admin/audit-logs`, `GET /api/admin/backup`.
- **Data Flow**: Requires password verification to un-lock elevated session state. Fetches encrypted key vault entries and audit logs.
- **User Interaction**: Verify admin password, manage integration API keys, review system audit logs, or perform system state backups.
- **Expected Output**: Unlocked admin controls with live 15-minute expiration countdown timer.
