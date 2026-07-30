import React from 'react';
import { AlertTriangle, ShieldCheck, Clock, Cpu } from 'lucide-react';
import { SystemMetrics } from '../types/soc';

interface MetricsBarProps {
  metrics: SystemMetrics;
}

export const MetricsBar: React.FC<MetricsBarProps> = ({ metrics }) => {
  return (
    <div id="soc-metrics-bar" className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {/* Active Incidents */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">Total Active Incidents</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold text-slate-900">{metrics.activeIncidentsCount}</span>
            <span className="text-xs font-medium text-green-600">Active</span>
          </div>
        </div>
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-600">
          <AlertTriangle className="w-5 h-5" />
        </div>
      </div>

      {/* Critical Severity Alerts */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">Critical Threats</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold text-red-600">{metrics.criticalAlertsCount}</span>
            <span className="text-xs font-medium text-red-600">Requires Action</span>
          </div>
        </div>
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600">
          <ShieldCheck className="w-5 h-5" />
        </div>
      </div>

      {/* Mean Time to Respond */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">Mean Time to Respond</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold text-slate-900">{metrics.meanTimeToRespondMinutes}m</span>
            <span className="text-xs font-medium text-green-600">↓ 64% vs Avg</span>
          </div>
        </div>
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-600">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      {/* AI Automation Ratio */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">Playbook Auto-Rate</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold text-blue-600">{metrics.automationRatioPercent}%</span>
            <span className="text-xs font-medium text-blue-600">Gemini AI</span>
          </div>
        </div>
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-600">
          <Cpu className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
