import axios from 'axios';
import { SecurityIncident, ThreatIntelScan } from '../src/types/soc';

export const threatIntelScansStore: ThreatIntelScan[] = [];

export function extractIOCsFromIncident(incident: SecurityIncident): { value: string; type: string }[] {
  const iocs: { value: string; type: string }[] = [];
  try {
    if (incident.artifacts && Array.isArray(incident.artifacts)) {
      for (const art of incident.artifacts) {
        if (art.type === 'IP' || art.type === 'DOMAIN' || art.type === 'HASH_SHA256' || art.type === 'FILE_PATH' || art.type === 'USER_ACCOUNT') {
          iocs.push({ value: art.value, type: art.type });
        }
      }
    }

    // Fallback extractions
    const ipRegex = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g;
    const hashSha256Regex = /\b[a-fA-F0-9]{64}\b/g;
    const hashMd5Regex = /\b[a-fA-F0-9]{32}\b/g;
    const hashSha1Regex = /\b[a-fA-F0-9]{40}\b/g;
    const domainRegex = /\b(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}\b/g;
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g;

    const desc = incident.description ? String(incident.description) : '';

    const ipMatches = desc.match(ipRegex);
    if (ipMatches) ipMatches.forEach(ip => iocs.push({ value: ip, type: 'IP' }));

    const sha256Matches = desc.match(hashSha256Regex);
    if (sha256Matches) sha256Matches.forEach(hash => iocs.push({ value: hash, type: 'HASH_SHA256' }));
    
    const md5Matches = desc.match(hashMd5Regex);
    if (md5Matches) md5Matches.forEach(hash => iocs.push({ value: hash, type: 'HASH_MD5' }));

    const sha1Matches = desc.match(hashSha1Regex);
    if (sha1Matches) sha1Matches.forEach(hash => iocs.push({ value: hash, type: 'HASH_SHA1' }));

    const emailMatches = desc.match(emailRegex);
    if (emailMatches) emailMatches.forEach(e => iocs.push({ value: e, type: 'EMAIL' }));
    
    const urlMatches = desc.match(urlRegex);
    if (urlMatches) urlMatches.forEach(e => iocs.push({ value: e, type: 'URL' }));
  } catch (e) {
    console.error("Error extracting IOCs:", e);
  }

  const unique = [];
  const seen = new Set();
  for (const ioc of iocs) {
    const key = `${ioc.type}:${ioc.value}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(ioc);
    }
  }

  return unique;
}

export async function triggerN8nScansForIncident(incident: SecurityIncident) {
  const webhookUrl = process.env.N8N_THREAT_INTEL_WEBHOOK;
  if (!webhookUrl) {
    console.warn('N8N_THREAT_INTEL_WEBHOOK is not set, skipping n8n integration.');
    return;
  }

  const iocs = extractIOCsFromIncident(incident);

  for (const ioc of iocs) {
    if (!['IP', 'DOMAIN', 'URL'].includes(ioc.type)) {
      continue;
    }

    const existing = threatIntelScansStore.find(
      (s) => s.incidentId === incident.id && s.ioc === ioc.value
    );

    if (existing && (existing.status === 'RUNNING' || existing.status === 'COMPLETED' || existing.status === 'QUEUED')) {
      continue;
    }

    const scanId = `SCAN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const scan: ThreatIntelScan = {
      id: scanId,
      incidentId: incident.id,
      ioc: ioc.value,
      iocType: ioc.type,
      status: 'QUEUED',
      startedAt: new Date().toISOString(),
      source: 'SentinelSOC'
    };

    if (existing) {
        Object.assign(existing, scan);
    } else {
        threatIntelScansStore.push(scan);
    }
    
    setTimeout(async () => {
      try {
        const payload = {
          target: ioc.value,
          target_type: ioc.type,

          incident_id: incident.id,
          ticket_id: (incident as any).ticketId || null,
          scan_id: scanId,

          severity: incident.severity,
          status: incident.status,

          ioc_type: ioc.type,
          ioc_value: ioc.value,

          hostname: incident.affectedAsset?.hostname || "Unknown",
          username: incident.assignee || "Unassigned",

          created_at: new Date().toISOString(),

          source: incident.sourceSystem,

          scan_source: "SentinelSOC"
        };
        
        const scanToUpdate = threatIntelScansStore.find(s => s.id === scanId);
        if (scanToUpdate) scanToUpdate.status = 'RUNNING';

          await axios.post(webhookUrl, payload, { 
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Secret': process.env.N8N_WEBHOOK_SECRET || ''
          }
        });
      } catch (err: any) {
        console.error(`Failed to trigger n8n for IOC ${ioc.value}:`, err.message);
        const scanToUpdate = threatIntelScansStore.find(s => s.id === scanId);
        if (scanToUpdate) {
            scanToUpdate.status = 'FAILED';
            scanToUpdate.errorMessage = err.message;
            scanToUpdate.completedAt = new Date().toISOString();
        }
      }
    }, 100);
  }
}
