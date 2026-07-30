import axiosClient from '../utils/axiosClient';
import { SoarPlaybook, SoarExecutionLog } from '../types/soc';

export const soarService = {
  async getPlaybooks(): Promise<SoarPlaybook[]> {
    try {
      const res = await axiosClient.get('/soar/playbooks');
      return res.data?.data || [];
    } catch {
      return this.getMockPlaybooks();
    }
  },

  async togglePlaybookStatus(id: string, status: 'ACTIVE' | 'DISABLED'): Promise<SoarPlaybook> {
    const res = await axiosClient.patch(`/soar/playbooks/${id}/status`, { status });
    return res.data?.data;
  },

  async executePlaybook(id: string, incidentId?: string): Promise<SoarExecutionLog> {
    const res = await axiosClient.post(`/soar/playbooks/${id}/execute`, { incidentId });
    return res.data?.data;
  },

  async getExecutionHistory(): Promise<SoarExecutionLog[]> {
    try {
      const res = await axiosClient.get('/soar/history');
      return res.data?.data || [];
    } catch {
      return this.getMockHistory();
    }
  },

  getMockPlaybooks(): SoarPlaybook[] {
    return [
      {
        id: 'PB-SOAR-001',
        name: 'Ransomware Containment',
        description: 'Automated isolation of hosts showing ransomware behavior.',
        category: 'Ransomware',
        status: 'ACTIVE',
        trigger: 'EDR Alert (Critical Severity)',
        preconditions: ['Host is online', 'Confidence > 80%'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastRunAt: new Date().toISOString(),
        lastRunStatus: 'SUCCESS',
        executionCount: 142,
        successRate: 98.5,
        actions: [
          { id: 'A1', name: 'Retrieve Threat Intel', type: 'ENRICHMENT', provider: 'VIRUSTOTAL', configuration: {}, order: 1 },
          { id: 'A2', name: 'AI Risk Analysis', type: 'AI_ANALYSIS', provider: 'SENTINEL_AI', configuration: {}, order: 2 },
          { id: 'A3', name: 'Analyst Approval', type: 'APPROVAL', provider: 'INTERNAL', configuration: {}, order: 3 },
          { id: 'A4', name: 'Isolate Host', type: 'REMEDIATION', provider: 'CROWDSTRIKE', configuration: {}, order: 4 },
        ]
      },
      {
        id: 'PB-SOAR-002',
        name: 'Phishing Email Investigation',
        description: 'Extract indicators from reported phishing emails and verify reputation.',
        category: 'Phishing Investigation',
        status: 'ACTIVE',
        trigger: 'User Reported Phishing',
        preconditions: ['Contains attachments or URLs'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        executionCount: 450,
        successRate: 99.1,
        actions: [
          { id: 'A1', name: 'Extract URLs/Hashes', type: 'INVESTIGATION', provider: 'INTERNAL', configuration: {}, order: 1 },
          { id: 'A2', name: 'Lookup Domains', type: 'ENRICHMENT', provider: 'ALIENVAULT', configuration: {}, order: 2 },
          { id: 'A3', name: 'Notify SecOps Slack', type: 'NOTIFICATION', provider: 'SLACK', configuration: {}, order: 3 },
        ]
      },
      {
        id: 'PB-SOAR-003',
        name: 'Suspicious PowerShell Execution',
        description: 'Detects and responds to encoded PowerShell commands.',
        category: 'Suspicious PowerShell',
        status: 'DISABLED',
        trigger: 'SIEM Event (EventID 4688)',
        preconditions: ['Command contains "-enc"'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        executionCount: 22,
        successRate: 85.0,
        actions: [
          { id: 'A1', name: 'Decode Base64', type: 'INVESTIGATION', provider: 'INTERNAL', configuration: {}, order: 1 },
          { id: 'A2', name: 'AI Intent Analysis', type: 'AI_ANALYSIS', provider: 'SENTINEL_AI', configuration: {}, order: 2 }
        ]
      },
      {
        id: 'PB-SOAR-004',
        name: 'Brute Force Attack Mitigation',
        description: 'Auto-blocks IPs with >50 failed login attempts in 5 minutes.',
        category: 'Brute Force Attack',
        status: 'ACTIVE',
        trigger: 'SIEM Alert (Failed Logins)',
        preconditions: ['Target is external facing API'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        executionCount: 890,
        successRate: 100,
        actions: [
          { id: 'A1', name: 'IP Reputation', type: 'ENRICHMENT', provider: 'ABUSEIPDB', configuration: {}, order: 1 },
          { id: 'A2', name: 'Block IP on Firewall', type: 'REMEDIATION', provider: 'INTERNAL', configuration: {}, order: 2 },
          { id: 'A3', name: 'Create Jira Ticket', type: 'TICKETING', provider: 'JIRA', configuration: {}, order: 3 }
        ]
      }
    ];
  },

  getMockHistory(): SoarExecutionLog[] {
    return [
      {
        id: 'EXEC-991',
        playbookId: 'PB-SOAR-001',
        playbookName: 'Ransomware Containment',
        incidentId: 'INC-2026-8801',
        status: 'SUCCESS',
        startedAt: new Date(Date.now() - 3600000).toISOString(),
        completedAt: new Date(Date.now() - 3550000).toISOString(),
        triggerSource: 'CrowdStrike EDR',
        steps: [
          { actionId: 'A1', actionName: 'Retrieve Threat Intel', status: 'SUCCESS', startedAt: new Date().toISOString(), message: 'Found 4 malicious IOCs' },
          { actionId: 'A2', actionName: 'AI Risk Analysis', status: 'SUCCESS', startedAt: new Date().toISOString(), message: 'Critical risk determined' },
          { actionId: 'A3', actionName: 'Analyst Approval', status: 'SUCCESS', startedAt: new Date().toISOString(), message: 'Approved by alex.mercer' },
          { actionId: 'A4', actionName: 'Isolate Host', status: 'SUCCESS', startedAt: new Date().toISOString(), message: 'Host PROD-DB-CLUSTER-01 isolated.' },
        ]
      }
    ];
  }
};
