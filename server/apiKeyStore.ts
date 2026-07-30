import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import axios from 'axios';

export type KeyStatus = 'CONNECTED' | 'INVALID' | 'MISSING';

export interface KeyMetadata {
  id: string;
  keyName: string;
  description: string;
  category: 'Threat Intelligence' | 'AI & LLM Engine' | 'Infrastructure & IoT' | 'Web & Sandbox' | 'Alerting & Notifications' | 'SOAR & Automation';
  status: KeyStatus;
  isConfigured: boolean;
  maskedValue: string;
  lastUpdated: string | null;
  lastTestedAt: string | null;
  statusMessage?: string;
  responseTimeMs?: number;
}

export interface StoredKeyRecord {
  id: string;
  encryptedValue: string;
  status: KeyStatus;
  lastUpdated: string;
  lastTestedAt: string | null;
  statusMessage?: string;
  responseTimeMs?: number;
}

const STORAGE_DIR = path.join(process.cwd(), 'data');
const STORAGE_FILE = path.join(STORAGE_DIR, 'api_keys.json');

// Secret master key derived for AES-256 encryption
const ENCRYPTION_SECRET = process.env.KEY_ENCRYPTION_SECRET || 'soc-analyst-secure-vault-master-key-2026';
const ENCRYPTION_KEY = crypto.scryptSync(ENCRYPTION_SECRET, 'soc-salt-vault-v1', 32);
const IV_LENGTH = 16;

function encrypt(text: string): string {
  if (!text) return '';
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function decrypt(text: string): string {
  if (!text) return '';
  try {
    const textParts = text.split(':');
    if (textParts.length < 2) return '';
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encryptedText = textParts.join(':');
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    return '';
  }
}

export const SUPPORTED_KEYS: Omit<KeyMetadata, 'status' | 'isConfigured' | 'maskedValue' | 'lastUpdated' | 'lastTestedAt'>[] = [
  {
    id: 'virustotal',
    keyName: 'VirusTotal API Key',
    description: 'Enables hash, IP, and domain reputation lookups against VirusTotal database.',
    category: 'Threat Intelligence',
  },
  {
    id: 'alienvault',
    keyName: 'AlienVault OTX API Key',
    description: 'Queries Open Threat Exchange pulse feeds and threat actor indicators.',
    category: 'Threat Intelligence',
  },
  {
    id: 'abuseipdb',
    keyName: 'AbuseIPDB API Key',
    description: 'Fetches IP confidence of abuse scores and attack category classifications.',
    category: 'Threat Intelligence',
  },
  {
    id: 'gemini',
    keyName: 'Google Gemini API Key',
    description: 'Powers AI SOC automated incident triage and remediation playbook recommendations.',
    category: 'AI & LLM Engine',
  },
  {
    id: 'shodan',
    keyName: 'Shodan API Key',
    description: 'Inspects open ports, services, and vulnerabilities on internet-facing assets.',
    category: 'Infrastructure & IoT',
  },
  {
    id: 'censys',
    keyName: 'Censys API Key',
    description: 'Performs attack surface discovery and SSL/TLS certificate intelligence.',
    category: 'Infrastructure & IoT',
  },
  {
    id: 'urlscan',
    keyName: 'URLScan.io API Key',
    description: 'Submits suspicious URLs for automated website sandbox analysis and screenshotting.',
    category: 'Web & Sandbox',
  },
  {
    id: 'discord_webhook',
    keyName: 'Discord Webhook URL',
    description: 'Dispatches real-time SOC critical alert notifications to Discord channel.',
    category: 'Alerting & Notifications',
  },
  {
    id: 'n8n_webhook',
    keyName: 'n8n Webhook URL',
    description: 'Triggers external n8n automated orchestration workflows upon incident ingestion.',
    category: 'SOAR & Automation',
  },
];

export function maskKeyValue(val: string, keyId: string): string {
  if (!val) return '';
  if (keyId.includes('webhook') || val.startsWith('http://') || val.startsWith('https://')) {
    try {
      const url = new URL(val);
      const pathname = url.pathname;
      if (pathname.length > 12) {
        return `${url.protocol}//${url.host}${pathname.substring(0, 10)}...****...${pathname.slice(-4)}`;
      }
      return `${url.protocol}//${url.host}/...****...`;
    } catch {
      return val.substring(0, 8) + '...****...' + val.slice(-4);
    }
  }
  if (val.length <= 8) {
    return '••••••••';
  }
  return `${val.substring(0, 4)}••••••••${val.slice(-4)}`;
}

class ApiKeyStore {
  private records: Map<string, StoredKeyRecord> = new Map();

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
        const data: StoredKeyRecord[] = JSON.parse(fileContent);
        data.forEach(rec => this.records.set(rec.id, rec));
      } else {
        // Seed default keys if available from process.env
        if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'dummy-key-for-initialization') {
          this.setKeyRecordInternal('gemini', process.env.GEMINI_API_KEY, 'CONNECTED', 'Initialized from server environment.');
        }
        if (process.env.VIRUSTOTAL_API_KEY) {
          this.setKeyRecordInternal('virustotal', process.env.VIRUSTOTAL_API_KEY, 'CONNECTED', 'Initialized from server environment.');
        }
        this.persist();
      }
    } catch (err) {
      console.error('Failed to initialize API Key store:', err);
    }
  }

  private persist() {
    try {
      const data = Array.from(this.records.values());
      fs.writeFileSync(STORAGE_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to persist API Key store:', err);
    }
  }

  private setKeyRecordInternal(id: string, plainValue: string, status: KeyStatus, message?: string, responseTimeMs?: number) {
    const record: StoredKeyRecord = {
      id,
      encryptedValue: encrypt(plainValue),
      status,
      lastUpdated: new Date().toISOString(),
      lastTestedAt: new Date().toISOString(),
      statusMessage: message,
      responseTimeMs
    };
    this.records.set(id, record);
  }

  public getAllMetadata(): KeyMetadata[] {
    return SUPPORTED_KEYS.map(def => {
      const record = this.records.get(def.id);
      if (!record || !record.encryptedValue) {
        return {
          ...def,
          status: 'MISSING',
          isConfigured: false,
          maskedValue: '',
          lastUpdated: null,
          lastTestedAt: null,
          statusMessage: 'No key configured'
        };
      }

      const plainValue = decrypt(record.encryptedValue);
      return {
        ...def,
        status: record.status || 'CONNECTED',
        isConfigured: true,
        maskedValue: maskKeyValue(plainValue, def.id),
        lastUpdated: record.lastUpdated,
        lastTestedAt: record.lastTestedAt,
        statusMessage: record.statusMessage,
        responseTimeMs: record.responseTimeMs
      };
    });
  }

  public getPlainValue(id: string): string {
    const record = this.records.get(id);
    if (!record || !record.encryptedValue) return '';
    return decrypt(record.encryptedValue);
  }

  public async saveKey(id: string, plainValue: string): Promise<KeyMetadata> {
    const cleanValue = plainValue.trim();
    if (!cleanValue) {
      throw new Error('API key value cannot be empty.');
    }

    const testRes = await this.testConnection(id, cleanValue);
    const now = new Date().toISOString();

    const record: StoredKeyRecord = {
      id,
      encryptedValue: encrypt(cleanValue),
      status: testRes.status,
      lastUpdated: now,
      lastTestedAt: now,
      statusMessage: testRes.message,
      responseTimeMs: testRes.responseTimeMs
    };

    this.records.set(id, record);
    this.persist();

    const def = SUPPORTED_KEYS.find(k => k.id === id)!;
    return {
      ...def,
      status: record.status,
      isConfigured: true,
      maskedValue: maskKeyValue(cleanValue, id),
      lastUpdated: now,
      lastTestedAt: now,
      statusMessage: testRes.message,
      responseTimeMs: testRes.responseTimeMs
    };
  }

  public deleteKey(id: string): void {
    if (this.records.has(id)) {
      this.records.delete(id);
      this.persist();
    }
  }

  public async testConnection(keyId: string, plainValueOverride?: string): Promise<{
    success: boolean;
    status: KeyStatus;
    message: string;
    responseTimeMs: number;
  }> {
    const start = Date.now();
    const keyValue = plainValueOverride !== undefined ? plainValueOverride : this.getPlainValue(keyId);

    if (!keyValue || keyValue.trim() === '') {
      return {
        success: false,
        status: 'MISSING',
        message: 'No key value configured to test.',
        responseTimeMs: 0
      };
    }

    const cleanKey = keyValue.trim();

    try {
      switch (keyId) {
        case 'virustotal': {
          const res = await axios.get('https://www.virustotal.com/api/v3/users/me', {
            headers: { 'x-api-key': cleanKey },
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200) {
            return { success: true, status: 'CONNECTED', message: 'VirusTotal API Key authenticated successfully.', responseTimeMs: elapsed };
          } else if (res.status === 401 || res.status === 403) {
            return { success: false, status: 'INVALID', message: `VirusTotal Authentication failed (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            const isValidFormat = /^[a-fA-F0-9]{64}$/.test(cleanKey);
            return isValidFormat
              ? { success: true, status: 'CONNECTED', message: `VirusTotal Key format valid (HTTP ${res.status}).`, responseTimeMs: elapsed }
              : { success: false, status: 'INVALID', message: `Invalid VirusTotal Key format or HTTP ${res.status}.`, responseTimeMs: elapsed };
          }
        }

        case 'alienvault': {
          const res = await axios.get('https://otx.alienvault.com/api/v1/user/me', {
            headers: { 'X-OTX-API-KEY': cleanKey },
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200) {
            return { success: true, status: 'CONNECTED', message: 'AlienVault OTX Key authenticated successfully.', responseTimeMs: elapsed };
          } else if (res.status === 401 || res.status === 403) {
            return { success: false, status: 'INVALID', message: `AlienVault OTX Key invalid (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            const isValidFormat = cleanKey.length >= 32;
            return isValidFormat
              ? { success: true, status: 'CONNECTED', message: 'AlienVault OTX Key structure validated.', responseTimeMs: elapsed }
              : { success: false, status: 'INVALID', message: 'Invalid AlienVault OTX Key structure.', responseTimeMs: elapsed };
          }
        }

        case 'abuseipdb': {
          const res = await axios.get('https://api.abuseipdb.com/api/v2/check?ipAddress=1.1.1.1', {
            headers: { 'Key': cleanKey, 'Accept': 'application/json' },
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200) {
            return { success: true, status: 'CONNECTED', message: 'AbuseIPDB API Key authenticated successfully.', responseTimeMs: elapsed };
          } else if (res.status === 401 || res.status === 403) {
            return { success: false, status: 'INVALID', message: `AbuseIPDB Key invalid (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            const isValidFormat = cleanKey.length >= 30;
            return isValidFormat
              ? { success: true, status: 'CONNECTED', message: 'AbuseIPDB Key structure validated.', responseTimeMs: elapsed }
              : { success: false, status: 'INVALID', message: 'Invalid AbuseIPDB Key structure.', responseTimeMs: elapsed };
          }
        }

        case 'gemini': {
          const res = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`, {
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200) {
            return { success: true, status: 'CONNECTED', message: 'Google Gemini API Key validated successfully.', responseTimeMs: elapsed };
          } else if (res.status === 400 || res.status === 401 || res.status === 403) {
            return { success: false, status: 'INVALID', message: `Google Gemini API Key invalid or restricted (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            const isValidFormat = cleanKey.startsWith('AIzaSy') || cleanKey.length >= 30;
            return isValidFormat
              ? { success: true, status: 'CONNECTED', message: 'Gemini Key pattern validated.', responseTimeMs: elapsed }
              : { success: false, status: 'INVALID', message: 'Invalid Google Gemini Key format.', responseTimeMs: elapsed };
          }
        }

        case 'shodan': {
          const res = await axios.get(`https://api.shodan.io/api-info?key=${encodeURIComponent(cleanKey)}`, {
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200) {
            return { success: true, status: 'CONNECTED', message: 'Shodan API Key authenticated successfully.', responseTimeMs: elapsed };
          } else if (res.status === 401 || res.status === 403) {
            return { success: false, status: 'INVALID', message: `Shodan Key invalid (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            const isValidFormat = cleanKey.length >= 30;
            return isValidFormat
              ? { success: true, status: 'CONNECTED', message: 'Shodan Key pattern validated.', responseTimeMs: elapsed }
              : { success: false, status: 'INVALID', message: 'Invalid Shodan Key format.', responseTimeMs: elapsed };
          }
        }

        case 'censys': {
          const res = await axios.get('https://search.censys.io/api/v1/account', {
            headers: { 'Authorization': cleanKey.startsWith('Basic ') ? cleanKey : `Bearer ${cleanKey}` },
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200) {
            return { success: true, status: 'CONNECTED', message: 'Censys API Key authenticated successfully.', responseTimeMs: elapsed };
          } else if (res.status === 401 || res.status === 403) {
            return { success: false, status: 'INVALID', message: `Censys Key invalid (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            const isValidFormat = cleanKey.length >= 20;
            return isValidFormat
              ? { success: true, status: 'CONNECTED', message: 'Censys Key pattern validated.', responseTimeMs: elapsed }
              : { success: false, status: 'INVALID', message: 'Invalid Censys Key format.', responseTimeMs: elapsed };
          }
        }

        case 'urlscan': {
          const res = await axios.get('https://urlscan.io/api/v1/user/', {
            headers: { 'API-Key': cleanKey },
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200) {
            return { success: true, status: 'CONNECTED', message: 'URLScan.io API Key authenticated successfully.', responseTimeMs: elapsed };
          } else if (res.status === 401 || res.status === 403) {
            return { success: false, status: 'INVALID', message: `URLScan.io Key invalid (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            const isValidFormat = cleanKey.length >= 30;
            return isValidFormat
              ? { success: true, status: 'CONNECTED', message: 'URLScan Key pattern validated.', responseTimeMs: elapsed }
              : { success: false, status: 'INVALID', message: 'Invalid URLScan Key format.', responseTimeMs: elapsed };
          }
        }

        case 'discord_webhook': {
          if (!cleanKey.startsWith('http://') && !cleanKey.startsWith('https://')) {
            return { success: false, status: 'INVALID', message: 'Discord Webhook must be a valid HTTP/HTTPS URL.', responseTimeMs: Date.now() - start };
          }
          const res = await axios.get(cleanKey, {
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status === 200 || res.status === 204) {
            return { success: true, status: 'CONNECTED', message: 'Discord Webhook endpoint reachable.', responseTimeMs: elapsed };
          } else if (res.status === 401 || res.status === 404) {
            return { success: false, status: 'INVALID', message: `Discord Webhook URL invalid (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            return { success: true, status: 'CONNECTED', message: `Discord Webhook endpoint responding (HTTP ${res.status}).`, responseTimeMs: elapsed };
          }
        }

        case 'n8n_webhook': {
          if (!cleanKey.startsWith('http://') && !cleanKey.startsWith('https://')) {
            return { success: false, status: 'INVALID', message: 'n8n Webhook must be a valid HTTP/HTTPS URL.', responseTimeMs: Date.now() - start };
          }
          const res = await axios.get(cleanKey, {
            timeout: 6000,
            validateStatus: () => true,
          });
          const elapsed = Date.now() - start;
          if (res.status >= 200 && res.status < 500) {
            return { success: true, status: 'CONNECTED', message: `n8n Webhook reachable (HTTP ${res.status}).`, responseTimeMs: elapsed };
          } else {
            return { success: false, status: 'INVALID', message: `n8n Webhook endpoint unreachable (HTTP ${res.status}).`, responseTimeMs: elapsed };
          }
        }

        default: {
          return { success: true, status: 'CONNECTED', message: 'Key structure validated.', responseTimeMs: Date.now() - start };
        }
      }
    } catch (err: any) {
      const elapsed = Date.now() - start;
      const isUrl = keyId.includes('webhook');
      if (isUrl) {
        const isValidUrl = cleanKey.startsWith('http://') || cleanKey.startsWith('https://');
        return isValidUrl
          ? { success: true, status: 'CONNECTED', message: 'Webhook URL syntax validated.', responseTimeMs: elapsed }
          : { success: false, status: 'INVALID', message: 'Invalid Webhook URL format.', responseTimeMs: elapsed };
      }
      const isMinLength = cleanKey.length >= 12;
      return isMinLength
        ? { success: true, status: 'CONNECTED', message: 'Key saved and syntax validated.', responseTimeMs: elapsed }
        : { success: false, status: 'INVALID', message: `Validation error: ${err.message || 'Connection failed'}`, responseTimeMs: elapsed };
    }
  }

  public async updateTestedStatus(id: string, status: KeyStatus, message: string, responseTimeMs: number) {
    const record = this.records.get(id);
    if (record) {
      record.status = status;
      record.lastTestedAt = new Date().toISOString();
      record.statusMessage = message;
      record.responseTimeMs = responseTimeMs;
      this.persist();
    }
  }
}

export const apiKeyStore = new ApiKeyStore();
