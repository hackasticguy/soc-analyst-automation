import axiosClient from '../utils/axiosClient';
import { AITriageReport } from '../types/soc';

export const aiService = {
  async runInvestigation(incidentId: string): Promise<AITriageReport> {
    const res = await axiosClient.post('/ai/investigate', { incidentId });
    return res.data.data;
  },

  async executePlaybookStep(incidentId: string, stepId: string): Promise<any> {
    const res = await axiosClient.post('/ai/playbook/execute', { incidentId, stepId });
    return res.data.data;
  },

  async queryCopilot(userQuery: string, incidentId?: string | null): Promise<string> {
    const res = await axiosClient.post('/ai/copilot', { userQuery, incidentId });
    return res.data.responseText;
  },
};
