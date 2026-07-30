# 14 — Security Architecture & Hardening Guide

## Overview

SentinelSOC is engineered with defense-in-depth principles to protect sensitive incident data, threat intelligence telemetry, and external integration API keys.

```mermaid
graph TD
    Client[Browser Client] --> TLS[TLS 1.3 Encryption in Transit]
    TLS --> RBAC[Role-Based Access Control - Auth Middleware]
    RBAC --> StepUp[Elevated 15-Min Admin Password Verification]

    subgraph Data & Secret Protection
        StepUp --> AES[AES-256-GCM Key Vault Encryption]
        StepUp --> Log[Append-Only Immutable Audit Logger]
        StepUp --> Sanitizer[Input Validation & Sanitization]
    end

    AES --> Disk[Encrypted Storage - /uploads]
```

---

## Core Security Features

### 1. API Key Vault Encryption (AES-256-GCM)
- **Algorithm**: Authenticated AES-256-GCM encryption.
- **Key Derivation**: Server master secret key combined with unique 12-byte initialization vectors (IV) for every key record.
- **Protection**: Secret keys (such as `VIRUSTOTAL_API_KEY` or `GEMINI_API_KEY`) are stored encrypted on disk and decrypted strictly in server memory during active API requests.

### 2. Role-Based Access Control (RBAC)
- Enforces strict separation of duties between `ADMIN`, `ANALYST`, and `AUDITOR` roles.
- `ProtectedRoute` components prevent unauthorized UI navigation, while server-side route guards validate authorization headers on every API request.

### 3. Step-Up Administrative Session Elevation
- Sensitive administrative operations require secondary password re-verification.
- Elevated sessions expire automatically after 15 minutes (`900` seconds) of inactivity.

### 4. Append-Only Audit Logging
- Security-critical events (login attempts, session elevations, key vault modifications, playbook executions, notification retries) are recorded with timestamps, administrator name, client IP address, and status.

### 5. AI Anti-Hallucination & Evidence Validation
- The Gemini 2.5 Flash integration enforces strict evidence anchoring directives, prohibiting the generation of fabricated indicators or unverified CVE numbers.
