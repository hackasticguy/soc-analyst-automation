import fs from 'fs';
import path from 'path';

export interface SOCNotification {
  id: string;
  incidentId: string;
  target: string;
  targetType?: string;
  severity: 'INFORMATIONAL' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskScore: number;
  executiveSummary: string;
  timestamp: string;
  discordStatus: 'DELIVERED' | 'FAILED' | 'PENDING' | 'SENT';
  discordMessageId?: string;
  reportLink?: string;
  googleDriveLink?: string;
  read: boolean;
  rawPayload?: any;
}

const STORAGE_FILE = path.join(process.cwd(), 'uploads', 'notifications_store.json');

// Initial seed notifications matching real incidents
const SEED_NOTIFICATIONS: SOCNotification[] = [
  {
    id: 'NOTIF-2026-001',
    incidentId: 'INC-2026-1001',
    target: '185.220.101.5',
    targetType: 'IP',
    severity: 'CRITICAL',
    riskScore: 92,
    executiveSummary: 'BlackCat/ALPHV Ransomware C2 node flagged across VirusTotal (18/72) and AlienVault OTX (42 pulses). Inbound malicious beaconing detected.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    discordStatus: 'DELIVERED',
    discordMessageId: '121458902148901234',
    reportLink: '/api/reports/export/pdf',
    googleDriveLink: 'https://drive.google.com/file/d/1a2b3c4d5e6f7g8h9i0j_sentinel_report/view',
    read: false,
    rawPayload: {
      target: '185.220.101.5',
      incident_id: 'INC-2026-1001',
      discord_status: 'DELIVERED'
    }
  },
  {
    id: 'NOTIF-2026-002',
    incidentId: 'INC-2026-1002',
    target: 'update-service-cdn.com',
    targetType: 'DOMAIN',
    severity: 'HIGH',
    riskScore: 78,
    executiveSummary: 'Phishing domain attempting credential harvesting. Malicious DNS resolution mapped to known bulletproof host.',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    discordStatus: 'DELIVERED',
    discordMessageId: '121458902148901235',
    reportLink: '/api/reports/export/pdf',
    googleDriveLink: 'https://drive.google.com/file/d/2b3c4d5e6f7g8h9i0j1k_phish_report/view',
    read: true,
    rawPayload: {
      target: 'update-service-cdn.com',
      incident_id: 'INC-2026-1002',
      discord_status: 'DELIVERED'
    }
  },
  {
    id: 'NOTIF-2026-003',
    incidentId: 'INC-2026-1003',
    target: '192.168.1.105',
    targetType: 'IP',
    severity: 'LOW',
    riskScore: 15,
    executiveSummary: 'Internal workstation port scan completed. Target verified clean with no malicious external indicators.',
    timestamp: new Date(Date.now() - 14400000).toISOString(),
    discordStatus: 'FAILED',
    reportLink: '/api/reports/export/pdf',
    googleDriveLink: '',
    read: false,
    rawPayload: {
      target: '192.168.1.105',
      incident_id: 'INC-2026-1003',
      discord_status: 'FAILED'
    }
  }
];

class NotificationsStoreManager {
  private notifications: SOCNotification[] = [];

  constructor() {
    this.loadFromDisk();
  }

  private loadFromDisk() {
    try {
      if (fs.existsSync(STORAGE_FILE)) {
        const raw = fs.readFileSync(STORAGE_FILE, 'utf-8');
        this.notifications = JSON.parse(raw);
      } else {
        this.notifications = [...SEED_NOTIFICATIONS];
        this.saveToDisk();
      }
    } catch (err) {
      console.warn('Could not read notifications from disk, initializing seed:', err);
      this.notifications = [...SEED_NOTIFICATIONS];
    }
  }

  private saveToDisk() {
    try {
      const dir = path.dirname(STORAGE_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(STORAGE_FILE, JSON.stringify(this.notifications, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing notifications to disk:', err);
    }
  }

  public getAll(): SOCNotification[] {
    return this.notifications;
  }

  public getByIncidentId(incidentId: string): SOCNotification[] {
    return this.notifications.filter(n => n.incidentId === incidentId);
  }

  public getById(id: string): SOCNotification | undefined {
    return this.notifications.find(n => n.id === id);
  }

  public addOrUpdate(notif: SOCNotification): SOCNotification {
    const existingIndex = this.notifications.findIndex(n => n.id === notif.id || (n.incidentId === notif.incidentId && n.target === notif.target));
    if (existingIndex !== -1) {
      this.notifications[existingIndex] = {
        ...this.notifications[existingIndex],
        ...notif,
        timestamp: notif.timestamp || this.notifications[existingIndex].timestamp
      };
      this.saveToDisk();
      return this.notifications[existingIndex];
    } else {
      this.notifications.unshift(notif);
      this.saveToDisk();
      return notif;
    }
  }

  public markRead(id: string) {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveToDisk();
    }
  }

  public markAllRead() {
    this.notifications.forEach(n => n.read = true);
    this.saveToDisk();
  }

  public clearAll() {
    this.notifications = [];
    this.saveToDisk();
  }

  public updateDiscordStatus(idOrIncidentId: string, status: 'DELIVERED' | 'FAILED' | 'PENDING' | 'SENT', messageId?: string) {
    const notif = this.notifications.find(n => n.id === idOrIncidentId || n.incidentId === idOrIncidentId);
    if (notif) {
      notif.discordStatus = status;
      if (messageId) notif.discordMessageId = messageId;
      notif.timestamp = new Date().toISOString();
      this.saveToDisk();
      return notif;
    }
    return null;
  }
}

export const notificationsStore = new NotificationsStoreManager();
