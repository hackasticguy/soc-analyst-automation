import React, { useEffect, useState } from 'react';
import { adminService, SecurityPolicyData } from '../../services/adminService';
import { useAdmin } from '../../contexts/AdminContext';
import { useNotification } from '../../contexts/NotificationContext';
import { 
  Lock, 
  ShieldCheck, 
  Clock, 
  Sliders, 
  Check, 
  Save, 
  Loader2, 
  Globe, 
  Bot, 
  Webhook, 
  Key, 
  AlertCircle 
} from 'lucide-react';

interface AdminPoliciesViewProps {
  isReadOnly?: boolean;
}

export const AdminPoliciesView: React.FC<AdminPoliciesViewProps> = ({ isReadOnly = false }) => {
  const { addToast } = useNotification();
  const { requireElevatedAdmin } = useAdmin();

  const [policy, setPolicy] = useState<SecurityPolicyData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const fetchPolicy = async () => {
    try {
      setLoading(true);
      const data = await adminService.getPolicies();
      setPolicy(data);
    } catch (err: any) {
      addToast('ERROR', 'Policy Error', 'Failed to fetch security governance policies.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicy();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !policy) {
      addToast('ERROR', 'Access Denied', 'Read-only access: Cannot modify policies.');
      return;
    }

    await requireElevatedAdmin('Modify Security Policies', async () => {
      try {
        setSaving(true);
        const updated = await adminService.updatePolicies(policy);
        setPolicy(updated);
        addToast('SUCCESS', 'Policy Saved', 'Security governance policies saved and enforced system-wide.');
      } catch (err: any) {
        addToast('ERROR', 'Save Failed', err.message || 'Failed to update security policies.');
      } finally {
        setSaving(false);
      }
    });
  };

  if (loading || !policy) {
    return (
      <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <p className="text-sm font-medium">Loading security governance policies...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header & Save Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <Lock className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Security Governance Policies
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Configure system-wide administrative session timeouts, password rules, IP Whitelisting, and LLM integrations.
          </p>
        </div>

        <button
          type="submit"
          disabled={isReadOnly || saving}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-sm disabled:opacity-40 cursor-pointer shrink-0"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>Save Security Policies</span>
        </button>
      </div>

      {/* Policy Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Session Governance */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-blue-600" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Session & Timeout Governance
            </h4>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Elevated Administrator Session Duration
              </label>
              <p className="text-[11px] text-slate-500 mb-1">Duration elevated admin permissions remain active after password verification.</p>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={policy.adminSessionTimeoutMinutes}
                  onChange={(e) => setPolicy({ ...policy, adminSessionTimeoutMinutes: parseInt(e.target.value) || 15 })}
                  disabled={isReadOnly}
                  className="w-24 h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs font-mono font-bold"
                />
                <span className="text-xs text-slate-600 dark:text-slate-400">minutes (Default: 15 mins)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Standard Analyst Idle Session Timeout
              </label>
              <div className="flex items-center space-x-2 mt-1">
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={policy.userSessionTimeoutHours}
                  onChange={(e) => setPolicy({ ...policy, userSessionTimeoutHours: parseInt(e.target.value) || 8 })}
                  disabled={isReadOnly}
                  className="w-24 h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs font-mono font-bold"
                />
                <span className="text-xs text-slate-600 dark:text-slate-400">hours</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI & Webhook Configuration */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Bot className="w-4 h-4 text-purple-600" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              AI Triage Model & Webhook Gateway
            </h4>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Primary LLM Triage Provider Engine
              </label>
              <select
                value={policy.aiProvider}
                onChange={(e) => setPolicy({ ...policy, aiProvider: e.target.value as any })}
                disabled={isReadOnly}
                className="w-full h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs text-slate-900 dark:text-slate-100 mt-1"
              >
                <option value="Google Gemini Flash 2.0">Google Gemini Flash 2.0 (Recommended)</option>
                <option value="Google Gemini Pro 1.5">Google Gemini Pro 1.5 (High Reasoning)</option>
                <option value="Custom Enterprise LLM Gateway">Custom Enterprise LLM Gateway</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                n8n Webhook SOAR Dispatcher Endpoint
              </label>
              <input
                type="url"
                value={policy.n8nWebhookUrl}
                onChange={(e) => setPolicy({ ...policy, n8nWebhookUrl: e.target.value })}
                disabled={isReadOnly}
                placeholder="https://n8n.sentinelsoc.internal/webhook/threat-intel"
                className="w-full h-9 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 text-xs font-mono text-slate-900 dark:text-slate-100 mt-1"
              />
            </div>
          </div>
        </div>

        {/* Network & IP Whitelisting */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm space-y-4 md:col-span-2">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Globe className="w-4 h-4 text-emerald-600" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Network Access Control & IP Whitelisting
            </h4>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Allowed Subnets & CIDR Blocks (Comma separated)
            </label>
            <textarea
              rows={2}
              value={policy.ipWhitelist}
              onChange={(e) => setPolicy({ ...policy, ipWhitelist: e.target.value })}
              disabled={isReadOnly}
              placeholder="10.0.0.0/8, 192.168.1.0/24, 172.16.0.0/12"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded p-3 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
