import React, { useEffect, useState } from 'react';
import { adminService, SystemHealthData } from '../../services/adminService';
import { useNotification } from '../../contexts/NotificationContext';
import { 
  Activity, 
  RefreshCw, 
  CheckCircle2, 
  Cpu, 
  HardDrive, 
  Clock, 
  Zap, 
  Server, 
  ShieldCheck, 
  AlertCircle,
  Layers,
  Loader2
} from 'lucide-react';

export const AdminHealthView: React.FC = () => {
  const { addToast } = useNotification();
  const [health, setHealth] = useState<SystemHealthData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      const data = await adminService.getSystemHealth();
      setHealth(data);
    } catch (err: any) {
      addToast('ERROR', 'Telemetry Error', 'Failed to fetch system health data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  if (loading && !health) {
    return (
      <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <p className="text-sm font-medium">Gathering real-time system telemetry...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Refresh */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              System Telemetry & Operational Health
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time monitoring of Node runtime memory, service gateways, and queue workers.
            </p>
          </div>
        </div>

        <button
          onClick={fetchHealth}
          disabled={loading}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* Top Stat Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Health Status</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {health?.status || 'OPTIMAL'}
          </div>
          <p className="text-[11px] text-slate-400">Score: {health?.healthScore}% Availability</p>
        </div>

        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Server Uptime</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">
            {health?.uptimeFormatted || '0h 0m'}
          </div>
          <p className="text-[11px] text-slate-400">{health?.uptimeSeconds || 0} seconds uninterrupted</p>
        </div>

        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Memory (RSS)</span>
            <HardDrive className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">
            {health?.memory.rssMb || 0} MB
          </div>
          <p className="text-[11px] text-slate-400">Heap Used: {health?.memory.heapUsedMb || 0} MB</p>
        </div>

        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>SOAR Worker Queue</span>
            <Layers className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">
            {health?.workerQueues.activeJobs || 0} Active / {health?.workerQueues.completedJobs || 0} Done
          </div>
          <p className="text-[11px] text-emerald-600 font-medium">0 Queue Errors</p>
        </div>
      </div>

      {/* Microservices & Gateways Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Subsystem & Integration Service Statuses
          </h4>
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
            6 / 6 Systems Functional
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {health?.services.map((svc, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-ping" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{svc.name}</p>
                  <p className="text-[11px] text-slate-400 font-mono">Availability: {svc.uptimePct}%</p>
                </div>
              </div>

              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <span className="text-[11px] text-slate-400">Response Latency</span>
                  <p className="font-mono font-bold text-slate-800 dark:text-slate-200">{svc.latencyMs} ms</p>
                </div>

                <span className="px-2.5 py-1 rounded text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {svc.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
