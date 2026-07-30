# 20 — Frequently Asked Questions (FAQ)

## General Questions

### What is SentinelSOC?
SentinelSOC is an enterprise-grade AI-powered Security Operations Center (SOC) platform. It unifies real-time threat detection, multi-engine OSINT threat intelligence, Google Gemini 2.5 Flash investigation triage, n8n SOAR playbooks, Discord alert webhooks, and PDF report generation.

---

### How does an AI investigation start?
An investigation starts when an analyst enters a target IP, Domain, or Hash into the Threat Intelligence page or when a high-severity alert is ingested. SentinelSOC triggers n8n webhooks to query VirusTotal, AlienVault OTX, and Shodan, before passing sanitized telemetry to Google Gemini 2.5 Flash for analysis.

---

### Can Google Gemini invent false threat findings?
No. SentinelSOC enforces a strict **Evidence-Based System Prompt Strategy**. Gemini is strictly instructed to synthesize verified telemetry returned by OSINT providers and SIEM logs only. It is explicitly prohibited from fabricating malicious indicators or unverified CVEs.

---

### How does the 15-minute Admin session timer work?
Accessing sensitive administrative views (such as the API Key Vault or System Backups) requires password verification via `AdminVerificationModal`. Once verified, an elevated session token remains active for 15 minutes (`900` seconds) before automatically locking.

---

### How are failed Discord notifications retried?
In the **Notification Center** (`/notifications`), analysts can click **"Retry Notification"** on any failed alert card. The server issues a request to `/api/notifications/:id/retry`, re-triggering the n8n Discord webhook workflow.

---

### Where are third-party API keys stored?
Third-party keys (VirusTotal, AlienVault OTX, Shodan) are stored encrypted on disk in `/uploads/vault_keys.json` using AES-256-GCM authenticated encryption managed by `apiKeyStore.ts`.
