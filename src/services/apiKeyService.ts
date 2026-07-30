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

export interface TestConnectionResult {
  success: boolean;
  status: KeyStatus;
  message: string;
  responseTimeMs: number;
}

export const apiKeyService = {
  async getKeys(): Promise<KeyMetadata[]> {
    const res = await axios.get('/api/keys');
    return res.data?.data || [];
  },

  async saveKey(id: string, keyValue: string): Promise<KeyMetadata> {
    const res = await axios.post('/api/keys', { id, keyValue });
    return res.data?.data;
  },

  async deleteKey(id: string): Promise<void> {
    await axios.delete(`/api/keys/${id}`);
  },

  async testConnection(id: string, keyValue?: string): Promise<TestConnectionResult> {
    const res = await axios.post(`/api/keys/${id}/test`, { keyValue });
    return res.data?.data;
  },
};
