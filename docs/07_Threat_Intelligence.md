# 07 — Threat Intelligence Engine & Provider Integration

## Overview

The **Threat Intelligence Engine** in SentinelSOC provides multi-engine reconnaissance, indicator enrichment, provider correlation, and risk assessment for security indicators of compromise (IOCs). By unifying OSINT intelligence providers with automated n8n workflow orchestrations and Google Gemini 2.5 Flash generative AI, SentinelSOC converts raw indicators into actionable threat dossiers in real time.

---

## Supported IOC Types

SentinelSOC automatically extracts, parses, and validates the following IOC categories from incident descriptions, network flow logs, and artifact payloads:

| IOC Category | Format Pattern / Examples | Primary Intelligence Engines |
| :--- | :--- | :--- |
| **IPv4 Address** | `185.220.101.5`, `193.142.146.21` | VirusTotal, AlienVault OTX, Shodan, AbuseIPDB |
| **IPv6 Address** | `2001:0db8:85a3:0000:0000:8a2e:0370:7334` | VirusTotal, Shodan |
| **Domain Name** | `update-service-cdn.com`, `malicious-c2.net` | VirusTotal, AlienVault OTX, WHOIS, DNS |
| **URL** | `http://phishing-bank-login.xyz/auth/login.php` | VirusTotal, URLScan, AlienVault OTX |
| **File Hash (SHA256)**| `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | VirusTotal, AlienVault OTX |
| **File Hash (MD5 / SHA1)**| `44d88612fea8a8f36de82e1278abb02f` | VirusTotal |
| **Email & User Account** | `attacker@malicious.com`, `admin_compromised` | Internal SIEM Telemetry & Identity Store |

---

## Threat Intelligence Investigation Lifecycle

```mermaid
graph TD
    UserSubmit[User / SIEM Submits Target IOC] --> Validation[IOC Syntax & Regular Expression Validation]
    Validation --> Backend[Express Server - server.ts]
    Backend --> n8nWebhook[Trigger n8n Webhook Workflow]
    
    subgraph Multi-Engine OSINT Reconnaissance
        n8nWebhook --> VT[VirusTotal API]
        n8nWebhook --> OTX[AlienVault OTX API]
        n8nWebhook --> SD[Shodan API]
        n8nWebhook --> Abuse[AbuseIPDB & WHOIS]
    end

    VT & OTX & SD & Abuse --> Aggregation[Evidence Aggregation & Correlation]
    Aggregation --> Gemini[Gemini 2.5 Flash AI Analysis]
    Gemini --> RiskEval[Deterministic Risk Assessment 0-100]
    RiskEval --> IncidentCreate[Incident Creation & Enrichment]
    IncidentCreate --> NotifDispatch[Notification Center & Discord Webhook]
    NotifDispatch --> PDFGen[Publication-Ready PDF Report Generation]
```

---

## Integrated Threat Intelligence Providers

### 1. VirusTotal
- **Purpose**: Aggregates multi-antivirus engine scans, URL analysis, domain reputation, and threat community verdict scores.
- **Data Collected**: Malicious vendor detection counts (`positives/total`), engine threat labels (e.g., `Trojan.Ransom.BlackCat`), community reputation score.
- **API Endpoint**: `https://www.virustotal.com/api/v3/`
- **SentinelSOC Utilization**: Provides the baseline detection ratio for the numeric risk scoring engine.

### 2. AlienVault OTX (Open Threat Exchange)
- **Purpose**: Global crowd-sourced threat intelligence platform providing active adversary pulse reports.
- **Data Collected**: Pulse count, pulse titles, targeted industries, associated malware families, adversary tags.
- **API Endpoint**: `https://otx.alienvault.com/api/v1/`
- **SentinelSOC Utilization**: Identifies broader threat campaign context and adversary attribution.

### 3. Shodan
- **Purpose**: Search engine for Internet-connected devices, open service ports, and exposed infrastructure vulnerabilities.
- **Data Collected**: Open administrative ports (22, 3389, 445, 1433), service banners, SSL certificate details, unpatched CVE numbers.
- **API Endpoint**: `https://api.shodan.io/`
- **SentinelSOC Utilization**: Evaluates infrastructure exposure and adds risk score bonuses for open management ports on target IPs.

### 4. AbuseIPDB / WHOIS / DNS / URLScan
- **Purpose**: Domain registration lookup, IP abuse reporting history, and DNS record mapping.
- **Data Collected**: Abuse confidence score, ISP/ASN context, registrar creation date, A/AAAA records.
- **SentinelSOC Utilization**: Enriches network telemetry dossiers with registrant metadata and network ownership information.

### 5. Google Gemini 2.5 Flash AI Engine
- **Purpose**: Generative AI triage engine performing evidence-based synthesis.
- **Data Collected**: Receives aggregated provider JSON payload.
- **SentinelSOC Utilization**: Produces CISO executive summaries, MITRE ATT&CK tactic mappings, and actionable containment recommendations.

---

## Evidence Correlation & Anti-Hallucination Framework

```mermaid
graph LR
    subgraph Raw Provider Evidence
        VT_Raw[VirusTotal: 18/72 Detections]
        OTX_Raw[AlienVault: 42 Pulses]
        SD_Raw[Shodan: Port 3389 Open]
    end

    subgraph Correlation & Validation Engine
        VT_Raw & OTX_Raw & SD_Raw --> Correlator[Evidence Correlator & Sanitizer]
        Correlator --> AnchorCheck[Strict Anti-Hallucination Anchor Check]
    end

    subgraph AI Synthesis
        AnchorCheck --> GeminiInput[Sanitized Evidence Prompt]
        GeminiInput --> GeminiOutput[Verified Incident Dossier]
    end
```

### 1. Evidence Correlation
- **Cross-Engine Verification**: Indicators flagged by multiple independent engines (e.g., VirusTotal AND AlienVault OTX) are assigned higher confidence multipliers.
- **Data Normalization**: Field formats across providers are unified into a standardized JSON structure prior to AI processing.

### 2. Evidence Validation & False Positive Handling
- **Known-Good Whitelisting**: Trusted internal infrastructure (e.g. corporate DNS resolvers, cloud provider gateways) is automatically filtered to prevent false-positive alert creation.
- **Clean Fallback Handling**: When an indicator returns zero vendor detections, SentinelSOC issues an `INFORMATIONAL` status instead of triggering false alarm playbooks.

### 3. Strict Hallucination Prevention
- The AI engine is bound by strict system instructions to rely **exclusively** on provider payload data.
- The AI is explicitly prohibited from fabricating malware labels or CVE identifiers not present in the ingested telemetry.
