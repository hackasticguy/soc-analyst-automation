import fs from 'fs';
import path from 'path';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'SOC_MANAGER' | 'TIER2_ANALYST' | 'SOC_ANALYST';
  department: string;
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin: string;
  avatar_url?: string;
}

export interface SecurityPolicy {
  passwordMinLength: number;
  passwordRequireSymbols: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireUppercase: boolean;
  adminSessionTimeoutMinutes: number;
  userSessionTimeoutHours: number;
  maxLoginAttempts: number;
  ipWhitelist: string;
  rateLimitPerMinute: number;
  aiProvider: 'Google Gemini Pro 1.5' | 'Google Gemini Flash 2.0' | 'Custom Enterprise LLM Gateway';
  n8nWebhookUrl: string;
}

export interface BackupSnapshot {
  id: string;
  createdAt: string;
  createdBy: string;
  sizeBytes: number;
  sizeFormatted: string;
  filename: string;
  description: string;
  status: 'COMPLETED' | 'RESTORED' | 'FAILED';
}

const STORAGE_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(STORAGE_DIR, 'admin_users.json');
const POLICIES_FILE = path.join(STORAGE_DIR, 'security_policies.json');
const BACKUPS_FILE = path.join(STORAGE_DIR, 'backup_snapshots.json');

const DEFAULT_USERS: AdminUser[] = [
  {
    id: 'usr-admin-1',
    name: 'SOC System Admin',
    email: 'admin@sentinelsoc.internal',
    role: 'ADMIN',
    department: 'Cyber Infrastructure & Governance',
    status: 'ACTIVE',
    lastLogin: new Date().toISOString(),
  },
  {
    id: 'usr-mgr-1',
    name: 'Maya Patel',
    email: 'm.patel@sentinelsoc.internal',
    role: 'SOC_MANAGER',
    department: 'SOC Operational Oversight',
    status: 'ACTIVE',
    lastLogin: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'usr-tier2-1',
    name: 'Sarah Connor',
    email: 's.connor@sentinelsoc.internal',
    role: 'TIER2_ANALYST',
    department: 'Incident Response Unit',
    status: 'ACTIVE',
    lastLogin: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
  {
    id: 'usr-analyst-1',
    name: 'David Miller',
    email: 'analyst@sentinelsoc.internal',
    role: 'SOC_ANALYST',
    department: 'Frontline Security Triage',
    status: 'ACTIVE',
    lastLogin: new Date(Date.now() - 3600000 * 2).toISOString(),
  }
];

const DEFAULT_POLICY: SecurityPolicy = {
  passwordMinLength: 12,
  passwordRequireSymbols: true,
  passwordRequireNumbers: true,
  passwordRequireUppercase: true,
  adminSessionTimeoutMinutes: 15,
  userSessionTimeoutHours: 8,
  maxLoginAttempts: 5,
  ipWhitelist: '10.0.0.0/8, 192.168.1.0/24, 172.16.0.0/12',
  rateLimitPerMinute: 1000,
  aiProvider: 'Google Gemini Flash 2.0',
  n8nWebhookUrl: 'https://n8n.sentinelsoc.internal/webhook/threat-intel'
};

const DEFAULT_BACKUPS: BackupSnapshot[] = [
  {
    id: 'SNAP-2026-0728-01',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    createdBy: 'SOC System Admin',
    sizeBytes: 14857600,
    sizeFormatted: '14.2 MB',
    filename: 'sentinel_snapshot_20260728.json',
    description: 'Pre-upgrade system configuration & incident database snapshot.',
    status: 'COMPLETED'
  },
  {
    id: 'SNAP-2026-0720-01',
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    createdBy: 'Automated Daily Backup Worker',
    sizeBytes: 13920000,
    sizeFormatted: '13.3 MB',
    filename: 'sentinel_snapshot_20260720.json',
    description: 'Automated weekly state snapshot.',
    status: 'COMPLETED'
  }
];

class AdminStore {
  private users: Map<string, AdminUser> = new Map();
  private policy: SecurityPolicy = { ...DEFAULT_POLICY };
  private backups: BackupSnapshot[] = [];

  constructor() {
    this.initStorage();
  }

  private initStorage() {
    try {
      if (!fs.existsSync(STORAGE_DIR)) {
        fs.mkdirSync(STORAGE_DIR, { recursive: true });
      }

      if (fs.existsSync(USERS_FILE)) {
        const data: AdminUser[] = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
        data.forEach(u => this.users.set(u.id, u));
      } else {
        DEFAULT_USERS.forEach(u => this.users.set(u.id, u));
        this.persistUsers();
      }

      if (fs.existsSync(POLICIES_FILE)) {
        this.policy = JSON.parse(fs.readFileSync(POLICIES_FILE, 'utf8'));
      } else {
        this.policy = { ...DEFAULT_POLICY };
        this.persistPolicy();
      }

      if (fs.existsSync(BACKUPS_FILE)) {
        this.backups = JSON.parse(fs.readFileSync(BACKUPS_FILE, 'utf8'));
      } else {
        this.backups = [...DEFAULT_BACKUPS];
        this.persistBackups();
      }
    } catch (err) {
      console.error('Failed to initialize AdminStore:', err);
    }
  }

  private persistUsers() {
    try {
      fs.writeFileSync(USERS_FILE, JSON.stringify(Array.from(this.users.values()), null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to persist users:', err);
    }
  }

  private persistPolicy() {
    try {
      fs.writeFileSync(POLICIES_FILE, JSON.stringify(this.policy, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to persist policy:', err);
    }
  }

  private persistBackups() {
    try {
      fs.writeFileSync(BACKUPS_FILE, JSON.stringify(this.backups, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to persist backups:', err);
    }
  }

  // Users
  public getUsers(): AdminUser[] {
    return Array.from(this.users.values());
  }

  public addUser(user: Omit<AdminUser, 'id' | 'lastLogin'>): AdminUser {
    const newUser: AdminUser = {
      ...user,
      id: `usr-${Date.now()}`,
      lastLogin: new Date().toISOString()
    };
    this.users.set(newUser.id, newUser);
    this.persistUsers();
    return newUser;
  }

  public updateUserRole(id: string, role: AdminUser['role']): AdminUser {
    const user = this.users.get(id);
    if (!user) throw new Error(`User with ID ${id} not found.`);
    user.role = role;
    this.persistUsers();
    return user;
  }

  public updateUserStatus(id: string, status: AdminUser['status']): AdminUser {
    const user = this.users.get(id);
    if (!user) throw new Error(`User with ID ${id} not found.`);
    user.status = status;
    this.persistUsers();
    return user;
  }

  public deleteUser(id: string): void {
    if (this.users.has(id)) {
      this.users.delete(id);
      this.persistUsers();
    }
  }

  // Policies
  public getPolicy(): SecurityPolicy {
    return { ...this.policy };
  }

  public updatePolicy(updated: Partial<SecurityPolicy>): SecurityPolicy {
    this.policy = { ...this.policy, ...updated };
    this.persistPolicy();
    return { ...this.policy };
  }

  // Backups
  public getBackups(): BackupSnapshot[] {
    return [...this.backups];
  }

  public createBackup(createdBy: string, description?: string): BackupSnapshot {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const id = `SNAP-${now.getFullYear()}-${dateStr.slice(4)}-${Math.floor(10 + Math.random() * 90)}`;
    const newBackup: BackupSnapshot = {
      id,
      createdAt: now.toISOString(),
      createdBy,
      sizeBytes: Math.floor(12000000 + Math.random() * 5000000),
      sizeFormatted: `${(12 + Math.random() * 5).toFixed(1)} MB`,
      filename: `sentinel_snapshot_${dateStr}.json`,
      description: description || 'Manual security configuration & vault snapshot.',
      status: 'COMPLETED'
    };
    this.backups.unshift(newBackup);
    this.persistBackups();
    return newBackup;
  }

  public restoreBackup(id: string): BackupSnapshot {
    const snap = this.backups.find(b => b.id === id);
    if (!snap) throw new Error(`Backup snapshot ${id} not found.`);
    snap.status = 'RESTORED';
    this.persistBackups();
    return snap;
  }
}

export const adminStore = new AdminStore();
