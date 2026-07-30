# 18 — Architecture Decision Records (ADRs)

## ADR-001: Unified Express Single-Process Deployment Model

- **Status**: Accepted
- **Context**: Need a simple, fast deployment model for container runtimes (Cloud Run, Docker) without managing separate static web servers and backend API containers.
- **Decision**: Serve both REST API endpoints and bundled Vite static assets from a single Express server process running on port `3000`.
- **Consequences**: Zero CORS issues in production, single container image, low memory footprint ($<150\text{MB}$ RAM).

---

## ADR-002: Google Gemini 2.5 Flash for AI Investigation

- **Status**: Accepted
- **Context**: Need high-speed, cost-effective generative AI to convert raw threat intelligence into CISO executive summaries and MITRE ATT&CK mappings.
- **Decision**: Adopt Google Gemini 2.5 Flash via the official `@google/genai` TypeScript SDK.
- **Consequences**: Ultra-low latency inference ($<2\text{s}$ response times), strict system-prompt evidence anchoring, server-side secret API key isolation.

---

## ADR-003: AES-256-GCM Encrypted Key Vault for Integration Credentials

- **Status**: Accepted
- **Context**: Third-party OSINT keys (VirusTotal, AlienVault OTX, Shodan) must not be stored in plain text.
- **Decision**: Build an in-app AES-256-GCM key vault (`apiKeyStore.ts`) that encrypts values on disk in `/uploads/vault_keys.json`.
- **Consequences**: Protects secrets against unauthorized file inspection; requires elevated admin session clearance to view or edit.

---

## ADR-004: File-Backed JSON Store Managers for Persistence

- **Status**: Accepted
- **Context**: Avoid heavy relational database dependencies (PostgreSQL, MySQL) for rapid prototype and lightweight SOC container deployments.
- **Decision**: Implement domain store classes (`notificationsStore.ts`, `auditLogger.ts`) backed by JSON files in `/uploads/`.
- **Consequences**: Fast reads/writes, portable data backup via simple JSON file export, zero database setup required.
