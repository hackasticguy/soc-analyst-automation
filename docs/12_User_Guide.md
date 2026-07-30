# 12 — Analyst Operational User Guide

## Overview

Welcome to SentinelSOC! This guide provides security analysts with step-by-step instructions for performing daily SOC workflows, including indicator triaging, AI Copilot investigations, SOAR playbook execution, notification center management, and executive report downloads.

---

## 1. Navigating the SOC Platform

SentinelSOC features a high-density, dark-mode cybersecurity interface designed for multi-monitor SOC environments.

```
+-------------------------------------------------------------------------------+
| SentinelSOC  [🔍 Ctrl+K Search]   [🔔 Notifications (3)]   [👤 Sarah Connor] |
+-------------------------------------------------------------------------------+
| [📊 Dashboard]    |  M E T R I C S   B A R                                    |
| [🚨 Incidents]    |  Active Threats: 12  |  MTTR: 14m  |  Risk Avg: 78          |
| [🔍 Threat Intel] |-----------------------------------------------------------|
| [🤖 AI Copilot]   |  LIVE THREAT MAP                   | LIVE INCIDENT FEED   |
| [⚡ SOAR Rules]   |  [Interactive Vector Map]          | INC-2026-1001 [CRIT] |
| [📜 Reports]      |                                    | INC-2026-1002 [HIGH] |
| [📈 Analytics]    |                                    |                      |
| [⚙️ Settings]     |                                    |                      |
+-------------------------------------------------------------------------------+
```

---

## 2. Global Keyboard Search (`Ctrl + K`)

Press `Ctrl + K` (or `Cmd + K` on macOS) anywhere in the application to open the **Global Search Overlay**. Analysts can instantly search for:
- Incident IDs (e.g., `INC-2026-1001`)
- IP Addresses or Domains (e.g., `185.220.101.5`)
- System Pages & Sub-views

---

## 3. Investigating an Indicator of Compromise (IOC)

1. Navigate to **Threat Intelligence** (`/threat-intel`).
2. Enter a target IP, Domain, or Hash into the reconnaissance search bar.
3. Select the indicator category (`IP`, `DOMAIN`, `URL`, or `HASH`).
4. Click **Initiate Multi-Engine Scan**.
5. SentinelSOC orchestrates VirusTotal, AlienVault OTX, and Shodan scans via n8n and generates a complete AI threat dossier.

---

## 4. Incident Detail Workbench & AI Copilot

When viewing an incident (`/incidents/:id`), the workbench provides tabs for:
- **AI Analysis**: High-level CISO summary, root cause, and risk score.
- **Attack Graph**: Interactive visualization of infected endpoints and C2 servers.
- **Telemetry**: Raw SIEM network flow records.
- **MITRE ATT&CK**: Mapped adversary tactics and techniques.
- **SOAR Playbooks**: One-click endpoint isolation and IP blocking controls.
- **Gemini Copilot**: Interactive chat assistant for YARA rule generation and CLI commands.
- **Discord Notification Status**: Real-time delivery status and **"Retry Notification"** action button.

---

## 5. Notification Center (`/notifications`)

The **SentinelSOC Notification Center** provides central management for security alerts and Discord webhook statuses.

- **Unread Counter**: Top navigation bell updates every 3 seconds.
- **Filtering**: Switch between `All`, `Unread`, `Critical`, `Discord Delivered`, and `Discord Failed`.
- **Retry Action**: Click **"Retry Notification"** on failed entries to re-trigger n8n Discord delivery immediately.

---

## 6. Downloading Executive Reports

1. Navigate to **Reports Center** (`/reports`).
2. Select the incident or report date scope.
3. Click **Download Publication-Ready PDF Report**.
4. The backend streams a formatted binary PDF containing executive summaries, risk scores, and evidence tables.
