import axios from 'axios';

export interface AuditLogItem {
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

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'SOC_MANAGER' | 'TIER2_ANALYST' | 'SOC_ANALYST';
  department: string;
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin: string;
}

export interface SystemHealthData {
  status: 'OPTIMAL' | 'DEGRADED' | 'CRITICAL';
  healthScore: number;
  uptimeFormatted: string;
  uptimeSeconds: number;
  memory: {
    rssMb: number;
    heapTotalMb: number;
    heapUsedMb: number;
  };
  services: {
    name: string;
    status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
    latencyMs: number;
    uptimePct: number;
  }[];
  workerQueues: {
    activeJobs: number;
    completedJobs: number;
    failedJobs: number;
    queueHealth: string;
  };
}

export interface SecurityPolicyData {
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

export interface BackupSnapshotItem {
  id: string;
  createdAt: string;
  createdBy: string;
  sizeBytes: number;
  sizeFormatted: string;
  filename: string;
  description: string;
  status: 'COMPLETED' | 'RESTORED' | 'FAILED';
}

export const adminService = {
  async verifyPassword(password: string): Promise<{ success: boolean; adminVerified: boolean; expiresAt: number; message: string }> {
    const res = await axios.post('/api/admin/verify-password', { password });
    return res.data;
  },

  async getAuditLogs(params?: { search?: string; status?: string; administrator?: string }): Promise<AuditLogItem[]> {
    const res = await axios.get('/api/admin/audit-logs', { params });
    return res.data?.data || [];
  },

  async exportAuditLogs(format: 'csv' | 'json' = 'csv'): Promise<void> {
    const response = await axios.get(`/api/admin/audit-logs/export?format=${format}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sentinel_audit_logs.${format}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  async getUsers(): Promise<AdminUserItem[]> {
    const res = await axios.get('/api/admin/users');
    return res.data?.data || [];
  },

  async createUser(user: { name: string; email: string; role: string; department: string }): Promise<AdminUserItem> {
    const res = await axios.post('/api/admin/users', user);
    return res.data?.data;
  },

  async updateUserRole(id: string, role: string): Promise<AdminUserItem> {
    const res = await axios.put(`/api/admin/users/${id}/role`, { role });
    return res.data?.data;
  },

  async updateUserStatus(id: string, status: string): Promise<AdminUserItem> {
    const res = await axios.put(`/api/admin/users/${id}/status`, { status });
    return res.data?.data;
  },

  async deleteUser(id: string): Promise<void> {
    await axios.delete(`/api/admin/users/${id}`);
  },

  async getSystemHealth(): Promise<SystemHealthData> {
    const res = await axios.get('/api/admin/health');
    return res.data?.data;
  },

  async getPolicies(): Promise<SecurityPolicyData> {
    const res = await axios.get('/api/admin/policies');
    return res.data?.data;
  },

  async updatePolicies(policy: Partial<SecurityPolicyData>): Promise<SecurityPolicyData> {
    const res = await axios.put('/api/admin/policies', policy);
    return res.data?.data;
  },

  async getBackups(): Promise<BackupSnapshotItem[]> {
    const res = await axios.get('/api/admin/backups');
    return res.data?.data || [];
  },

  async createBackup(description?: string): Promise<BackupSnapshotItem> {
    const res = await axios.post('/api/admin/backups/create', { description });
    return res.data?.data;
  },

  async restoreBackup(id: string): Promise<BackupSnapshotItem> {
    const res = await axios.post(`/api/admin/backups/${id}/restore`);
    return res.data?.data;
  },

  async resetSystem(): Promise<void> {
    await axios.post('/api/admin/reset');
  },
};
