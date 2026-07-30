# 16 — Troubleshooting & Diagnostics Guide

## Overview

This guide provides security engineers and administrators with diagnostic procedures for resolving common deployment, runtime, network, and integration issues in SentinelSOC.

---

## Common Issues & Resolutions

### 1. Application Won't Start / Port Binding Error
- **Symptom**: Console displays `Error: listen EADDRINUSE: address already in use 0.0.0.0:3000`.
- **Cause**: Another process is binding to port `3000`.
- **Resolution**:
  1. Identify running process: `lsof -i :3000` or `netstat -nlp | grep 3000`.
  2. Stop conflicting process or restart container using standard port mapping.

---

### 2. Gemini API Key Missing or Unauthorized
- **Symptom**: AI Investigation Page displays `"Gemini API Key Required"` or returns `401 Unauthorized`.
- **Cause**: `GEMINI_API_KEY` environment variable is missing or invalid.
- **Resolution**:
  1. Verify `.env` file contains `GEMINI_API_KEY=AIzaSy...`.
  2. Test Gemini key validity:
     ```bash
     curl -H "Content-Type: application/json" \
          "https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_API_KEY"
     ```
  3. Restart dev server using `restart_dev_server` tool.

---

### 3. n8n Discord Webhook Delivery Failed
- **Symptom**: Notification card displays red badge `"Discord Status: FAILED"`.
- **Cause**: Invalid Discord webhook URL, rate-limiting, or network timeout.
- **Resolution**:
  1. Navigate to **Notification Center** (`/notifications`).
  2. Locate the failed notification card.
  3. Click **"Retry Notification"** to re-trigger the Discord delivery workflow via `POST /api/notifications/:id/retry`.
  4. Verify Discord webhook URL in n8n workflow configuration.

---

### 4. Admin Elevation Password Invalid
- **Symptom**: `AdminVerificationModal` rejects password with `"Invalid Administrator Credentials"`.
- **Cause**: `ADMIN_PASSWORD` environment variable does not match entered password.
- **Resolution**:
  1. Check `ADMIN_PASSWORD` value in `.env` (Default: `AdminPassword123!`).
  2. Update `.env` and restart application server.

---

### 5. Build Failure (`tsc --noEmit` / Vite error)
- **Symptom**: `compile_applet` fails during build.
- **Cause**: Missing dependencies or TypeScript type mismatch.
- **Resolution**:
  1. Run `install_applet_dependencies` to ensure node_modules are up to date.
  2. Run `npm run build` to view full error output.
