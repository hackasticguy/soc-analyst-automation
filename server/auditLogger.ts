import fs from 'fs';
import path from 'path';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  administrator: string;
  ipAddress: string;
  browser: string;
  os: string;
  action: string;
  resource: string;
  status: 'SUCCESS' | 'FAILED' | 'WARNING';
  details?: string;
}

const STORAGE_DIR = path.join(process.cwd(), 'data');
const STORAGE_FILE = path.join(STORAGE_DIR, 'audit_logs.json');

// Initial seed entries
const DEFAULT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-1001',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    administrator: 'SOC System Admin (admin@sentinelsoc.internal)',
    ipAddress: '10.120.4.15',
    browser: 'Chrome 122.0.0',
    os: 'macOS Sonoma',
    action: 'Verified Administrator Elevation',
    resource: 'Admin Access Gate',
    status: 'SUCCESS',
    details: 'Elevated admin session granted for 15 minutes.'
  },
  {
    id: 'AUD-1002',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    administrator: 'SOC System Admin (admin@sentinelsoc.internal)',
    ipAddress: '10.120.4.15',
    browser: 'Chrome 122.0.0',
    os: 'macOS Sonoma',
    action: 'Updated VirusTotal API Key',
    resource: 'API Key Vault',
    status: 'SUCCESS',
    details: 'Re-encrypted VirusTotal API key with AES-256 and verified connection.'
  },
  {
    id: 'AUD-1003',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
    administrator: 'Maya Patel (SOC Manager)',
    ipAddress: '10.120.2.88',
    browser: 'Firefox 123.0',
    os: 'Linux Ubuntu',
    action: 'Viewed Audit Logs',
    resource: 'Audit Log Engine',
    status: 'SUCCESS',
    details: 'Read-only audit log inspection performed.'
  },
  {
    id: 'AUD-1004',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    administrator: 'SOC System Admin (admin@sentinelsoc.internal)',
    ipAddress: '10.120.4.15',
    browser: 'Chrome 122.0.0',
    os: 'macOS Sonoma',
    action: 'Modified Security Policy',
    resource: 'Security Policies',
    status: 'SUCCESS',
    details: 'Enforced 15-minute administrative elevated session timeout.'
  }
];

class AuditLogger {
  private logs: AuditLogEntry[] = [];

  constructor() {
    this.initStorage();
  }

  private initStorage() {
    try {
      if (!fs.existsSync(STORAGE_DIR)) {
        fs.mkdirSync(STORAGE_DIR, { recursive: true });
      }

      if (fs.existsSync(STORAGE_FILE)) {
        const fileContent = fs.readFileSync(STORAGE_FILE, 'utf8');
        this.logs = JSON.parse(fileContent);
      } else {
        this.logs = [...DEFAULT_LOGS];
        this.persist();
      }
    } catch (err) {
      console.error('Failed to initialize AuditLogger:', err);
      this.logs = [...DEFAULT_LOGS];
    }
  }

  private persist() {
    try {
      fs.writeFileSync(STORAGE_FILE, JSON.stringify(this.logs, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to persist audit logs:', err);
    }
  }

  public log(entry: Omit<AuditLogEntry, 'id' | 'timestamp'> & { timestamp?: string }): AuditLogEntry {
    const newEntry: AuditLogEntry = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: entry.timestamp || new Date().toISOString(),
      administrator: entry.administrator || 'System Admin',
      ipAddress: entry.ipAddress || '127.0.0.1',
      browser: entry.browser || 'Browser',
      os: entry.os || 'OS',
      action: entry.action,
      resource: entry.resource,
      status: entry.status || 'SUCCESS',
      details: entry.details || ''
    };

    this.logs.unshift(newEntry);
    this.persist();
    return newEntry;
  }

  public getLogs(query?: { search?: string; status?: string; administrator?: string }): AuditLogEntry[] {
    let result = [...this.logs];

    if (query?.status && query.status !== 'ALL') {
      result = result.filter(l => l.status === query.status);
    }

    if (query?.administrator && query.administrator !== 'ALL') {
      result = result.filter(l => l.administrator.toLowerCase().includes(query.administrator!.toLowerCase()));
    }

    if (query?.search && query.search.trim()) {
      const q = query.search.toLowerCase();
      result = result.filter(l => 
        l.action.toLowerCase().includes(q) ||
        l.resource.toLowerCase().includes(q) ||
        l.administrator.toLowerCase().includes(q) ||
        l.ipAddress.includes(q) ||
        (l.details && l.details.toLowerCase().includes(q))
      );
    }

    return result;
  }

  public exportCSV(): string {
    const headers = ['ID', 'Timestamp', 'Administrator', 'IP Address', 'Browser', 'OS', 'Action', 'Resource', 'Status', 'Details'];
    const rows = this.logs.map(l => [
      l.id,
      l.timestamp,
      `"${l.administrator.replace(/"/g, '""')}"`,
      l.ipAddress,
      `"${l.browser.replace(/"/g, '""')}"`,
      `"${l.os.replace(/"/g, '""')}"`,
      `"${l.action.replace(/"/g, '""')}"`,
      `"${l.resource.replace(/"/g, '""')}"`,
      l.status,
      `"${(l.details || '').replace(/"/g, '""')}"`
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }
}

export const auditLogger = new AuditLogger();
