import React, { useEffect, useState } from 'react';
import { reportService } from '../services/reportService';
import { 
  BarChart3, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Globe, 
  Database, 
  Calculator, 
  PieChart as PieIcon, 
  AlertTriangle,
  Play,
  Layers,
  Code2
} from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { SkeletonCard } from '../components/SkeletonLoader';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface AnalyticsData {
  totalInvestigations: number;
  completed: number;
  running: number;
  failed: number;
  avgRiskScore: number;
  cleanTargets: number;
  maliciousTargets: number;
  providerSuccessRate: number;
  avgInvestigationTimeSec: number;
  avgCallbackTimeSec: number;
  topIocTypes: { type: string; count: number }[];
  topSeverities: { severity: string; count: number }[];
  topCountries: { country: string; count: number }[];
  mostCommonMitre: { techniqueId: string; techniqueName: string; tactic: string; count: number }[];
  formulas: Record<string, string>;
}

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: '#ef4444',
  HIGH: '#f97316',
  MEDIUM: '#eab308',
  LOW: '#22c55e',
  INFORMATIONAL: '#3b82f6',
};

const AnalyticsContent: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    reportService
      .getAnalyticsSummary()
      .then((res) => {
        if (res) setData(res);
      })
      .catch((err) => console.error('Failed to load analytics summary:', err))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard height="h-20" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <SkeletonCard key={i} height="h-24" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-lg border border-slate-200 shadow-sm">
        No analytics data available from stored investigations.
      </div>
    );
  }

  const severityPieData = (data.topSeverities || []).map((s) => ({
    name: s.severity,
    value: s.count,
    color: SEVERITY_COLORS[s.severity] || '#64748b',
  }));

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Investigation & Threat Intelligence Analytics</h2>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Real-time SOC telemetry derived strictly from stored investigation callbacks and evidence feeds. Zero hardcoded metrics.
        </p>
      </div>

      {/* KPI Cards Grid - All 10 Numerical Core Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total Investigations */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Investigations</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900">{data.totalInvestigations}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Stored Records</p>
          </div>
        </div>

        {/* Completed */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-emerald-600">{data.completed}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {data.totalInvestigations > 0 ? ((data.completed / data.totalInvestigations) * 100).toFixed(1) : 0}% of Total
            </p>
          </div>
        </div>

        {/* Running */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Running / Active</span>
            <Play className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-blue-600">{data.running}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">In Progress</p>
          </div>
        </div>

        {/* Failed */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Failed</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-rose-600">{data.failed}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Error / FP</p>
          </div>
        </div>

        {/* Average Risk Score */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Risk Score</span>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900">{data.avgRiskScore} <span className="text-xs font-normal text-slate-400">/ 100</span></span>
            <p className="text-[10px] text-slate-400 mt-0.5">Mean Severity</p>
          </div>
        </div>

        {/* Clean Targets */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Clean Targets</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-emerald-600">{data.cleanTargets}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Risk Score ≤ 20</p>
          </div>
        </div>

        {/* Malicious Targets */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Malicious Targets</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-rose-600">{data.maliciousTargets}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Risk Score ≥ 70</p>
          </div>
        </div>

        {/* Provider Success Rate */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Provider Success</span>
            <Database className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-blue-600">{data.providerSuccessRate}%</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Feeds Responded</p>
          </div>
        </div>

        {/* Average Investigation Time */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Invest. Time</span>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900">{data.avgInvestigationTimeSec}s</span>
            <p className="text-[10px] text-slate-400 mt-0.5">End-to-End Duration</p>
          </div>
        </div>

        {/* Average Callback Time */}
        <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Callback Time</span>
            <Clock className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900">{data.avgCallbackTimeSec}s</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Webhook Ingestion</p>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top IOC Types Chart */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-500" />
              Top IOC Types Breakdown
            </h3>
            <span className="text-xs text-slate-400 font-mono">Calculated Distribution</span>
          </div>
          {data.topIocTypes && data.topIocTypes.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topIocTypes} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                  <YAxis type="category" dataKey="type" stroke="#64748b" fontSize={11} width={80} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '6px', fontSize: '12px' }} 
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              No IOC artifacts found in stored investigations.
            </div>
          )}
        </div>

        {/* Top Severities Chart */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-amber-500" />
              Top Severities Distribution
            </h3>
            <span className="text-xs text-slate-400 font-mono">Backend Calculated</span>
          </div>
          {severityPieData.length > 0 ? (
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {severityPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '6px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              No incident severities recorded.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Countries */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-500" />
              Top Target / Attacker Countries
            </h3>
            <span className="text-xs text-slate-400 font-mono">GeoIP / WHOIS Feeds</span>
          </div>
          {data.topCountries && data.topCountries.length > 0 ? (
            <div className="space-y-3">
              {data.topCountries.map((c, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-md border border-slate-100">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-slate-400">#{i + 1}</span>
                    <span className="font-medium text-slate-800">{c.country}</span>
                  </div>
                  <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200">
                    {c.count} {c.count === 1 ? 'incident' : 'incidents'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">No country geolocation data captured yet.</div>
          )}
        </div>

        {/* Most Common MITRE Techniques */}
        <div className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Most Common MITRE ATT&CK Techniques
            </h3>
            <span className="text-xs text-slate-400 font-mono">Triage Map Frequencies</span>
          </div>
          {data.mostCommonMitre && data.mostCommonMitre.length > 0 ? (
            <div className="space-y-3">
              {data.mostCommonMitre.map((m, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-md border border-slate-100">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-rose-600">{m.techniqueId}</span>
                      <span className="font-medium text-slate-800">{m.techniqueName}</span>
                    </div>
                    <p className="text-[10px] text-slate-400">{m.tactic}</p>
                  </div>
                  <span className="px-2 py-0.5 text-xs font-bold bg-rose-50 text-rose-700 rounded-full border border-rose-200">
                    {m.count} hits
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">No MITRE ATT&CK mappings present in stored triage reports.</div>
          )}
        </div>
      </div>

      {/* Backend Calculation Formulas & Methodology Section */}
      <div className="p-6 rounded-lg bg-slate-900 text-slate-100 border border-slate-800 shadow-md space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
          <Calculator className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">Calculated Analytics Formulas & Methodology</h3>
        </div>
        <p className="text-xs text-slate-400">
          All metrics presented on this console are continuously evaluated on the server side from stored investigation records (<code className="text-blue-300">incidentsStore</code> and <code className="text-blue-300">threatIntelScansStore</code>). No synthetic or placeholder values are ever injected.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          {data.formulas && Object.entries(data.formulas).map(([key, formula]) => (
            <div key={key} className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-blue-400 font-semibold block uppercase tracking-wider text-[10px]">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <div className="flex items-center space-x-2 text-slate-300">
                <Code2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="truncate">{formula}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AnalyticsPage: React.FC = () => {
  return (
    <ErrorBoundary>
      <AnalyticsContent />
    </ErrorBoundary>
  );
};
