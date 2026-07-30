# 11 — Production & Container Deployment Guide

## Overview

SentinelSOC is designed for containerized deployment across Google Cloud Run, Docker Desktop, or any standard Linux container runtime. The application compiles into a bundled single-process Node.js server that handles API endpoints, static SPA assets, and external integrations.

```mermaid
graph TD
    Client[Browser / Client] --> Proxy[Reverse Proxy - Nginx / Cloud Run]
    Proxy --> Container[SentinelSOC Container - Port 3000]
    
    subgraph Container Internals
        Container --> NodeServer[Node.js CJS Bundle - dist/server.cjs]
        NodeServer --> ReactAssets[Vite Static Dist Assets]
        NodeServer --> Stores[JSON File Stores - /uploads]
    end

    NodeServer --> Gemini[Google Gemini API]
    NodeServer --> n8n[n8n SOAR Webhook Service]
    n8n --> Discord[Discord Webhook API]
```

---

## Prerequisites

- **Node.js**: `v18.x` or higher
- **Package Manager**: `npm v9+`
- **Docker**: Engine version `20.10+`
- **Container Ingress Port**: `3000`

---

## Environment Variables Configuration

Create a `.env` file in the project root based on `.env.example`:

```env
# Server Port Configuration (Default: 3000)
PORT=3000
NODE_ENV=production

# Google Gemini API Configuration (Server-Side Only)
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere

# n8n SOAR Webhook Integrations
N8N_THREAT_INTEL_WEBHOOK=https://n8n.yourdomain.com/webhook/threat-intel
N8N_WEBHOOK_SECRET=your_secure_webhook_secret_here

# System Governance Credentials
ADMIN_PASSWORD=AdminPassword123!
JWT_SECRET=your_jwt_signing_secret_key_here
```

---

## Docker Container Deployment

### 1. Build Docker Image
```bash
docker build -t sentinelsoc:latest .
```

### 2. Run Container Standalone
```bash
docker run -d \
  --name sentinelsoc-app \
  -p 3000:3000 \
  -v $(pwd)/uploads:/app/uploads \
  --env-file .env \
  sentinelsoc:latest
```

---

## Docker Compose Configuration (`docker-compose.yml`)

```yaml
version: '3.8'

services:
  sentinelsoc:
    build: .
    container_name: sentinelsoc
    restart: always
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - NODE_ENV=production
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - N8N_THREAT_INTEL_WEBHOOK=${N8N_THREAT_INTEL_WEBHOOK}
      - ADMIN_PASSWORD=${ADMIN_PASSWORD}
    volumes:
      - ./uploads:/app/uploads
```

---

## Nginx Reverse Proxy & SSL Configuration Example

```nginx
server {
    listen 80;
    server_name soc.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name soc.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/soc.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/soc.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Deployment Checklist

- [x] Environment variables declared in `.env` and `.env.example`.
- [x] Dedicated volume mount `/app/uploads` configured for JSON file persistence.
- [x] Production build passes clean compilation (`npm run build`).
- [x] Node server binds to host `0.0.0.0` and port `3000`.
- [x] HTTPS reverse proxy terminates SSL traffic.
