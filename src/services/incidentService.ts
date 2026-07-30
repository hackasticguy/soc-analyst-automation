import axiosClient from '../utils/axiosClient';
import { SecurityIncident, AlertStatus } from '../types/soc';

export const incidentService = {
  async getIncidents(): Promise<{ data: SecurityIncident[]; metrics: any }> {
    try {
      const res = await axiosClient.get('/incidents');
      if (res?.data && Array.isArray(res.data.data)) {
        return res.data;
      }
      return { data: Array.isArray(res?.data) ? res.data : [], metrics: {} };
    } catch (err) {
      console.warn('Failed to fetch incidents:', err);
      return { data: [], metrics: {} };
    }
  },

  async getIncidentById(id: string): Promise<SecurityIncident> {
    const res = await axiosClient.get(`/incidents/${id}`);
    return res.data.data;
  },

  async updateIncident(
    id: string,
    updates: { status?: AlertStatus; assignee?: string; notes?: string }
  ): Promise<SecurityIncident> {
    const res = await axiosClient.patch(`/incidents/${id}`, updates);
    return res.data.data;
  },

  async simulateAttack(attackType: string): Promise<SecurityIncident> {
    const res = await axiosClient.post('/incidents/simulate-attack', { attackType, mode: 'DEMO' });
    return res.data.data;
  },

  async investigateTarget(params: {
    target?: string;
    targetType?: 'IP' | 'DOMAIN' | 'URL';
    mode: 'REAL' | 'DEMO';
    attackType?: string;
  }): Promise<SecurityIncident> {
    const res = await axiosClient.post('/incidents/simulate-attack', params);
    return res.data.data;
  },
};
