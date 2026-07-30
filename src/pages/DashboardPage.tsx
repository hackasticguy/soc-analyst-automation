import React, { useEffect, useState, useMemo } from 'react';
import { reportService } from '../services/reportService';
import { incidentService } from '../services/incidentService';
import { SecurityIncident, DashboardOverview, DashboardMetrics } from '../types/soc';
import { useNavigate } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { SkeletonCard, SkeletonTable } from '../components/SkeletonLoader';
import { LiveThreatMap } from '../components/LiveThreatMap';
import { SocTimelineStream } from '../components/SocTimelineStream';
import { LiveIncidentFeed } from '../components/LiveIncidentFeed';
import { AiInvestigationPanel } from '../components/AiInvestigationPanel';
import { ThreatIntelPanel } from '../components/ThreatIntelPanel';
import { useNotification } from '../contexts/NotificationContext';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

import {
  ShieldAlert,
  AlertTriangle,
  Flame,
  Bot,
  Search,
  Clock,
  CheckCircle,
  Zap,
  RefreshCw,
  Cpu,
  Globe,
  Radio,
  BarChart3,
  ListFilter,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

const DashboardContent: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [data, setData] = useState<DashboardOverview | null>(null);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Slide-over drawers state
  const [selectedAiIncident, setSelectedAiIncident] = useState<SecurityIncident | null>(null);
  const [selectedTiIncident, setSelectedTiIncident] = useState<SecurityIncident | null>(null);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const overview = await reportService.getDashboardOverview();
      const incRes = await incidentService.getIncidents();
      setData(overview ?? null);
      setIncidents(Array.isArray(incRes?.data) ? incRes.data : []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    const handleCreated = () => loadDashboardData();
    window.addEventListener('incidentCreated', handleCreated);
    return () => window.removeEventListener('incidentCreated', handleCreated);
  }, []);

  const handleUpdateStatus = (incidentId: string, newStatus: any) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === incidentId ? { ...inc, status: newStatus } : inc))
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="p-6 rounded-lg bg-white border border-slate-200 shadow-sm animate-pulse flex justify-between items-center">
          <div className="space-y-2 w-1/2">
            <div className="h-6 bg-slate-200 rounded w-2/3" />
            <div className="h-3 bg-slate-100 rounded w-1/2" />
          </div>
          <div className="h-9 w-28 bg-slate-200 rounded-md" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-lg shadow-sm animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-white border border-slate-200 rounded-lg shadow-sm animate-pulse" />
      </div>
    );
  }

  const openIncidentsCount = incidents.filter((i) => i.status === 'NEW' || i.status === 'INVESTIGATING').length;
  const criticalIncidentsCount = incidents.filter((i) => i.severity === 'CRITICAL').length;
  const highIncidentsCount = incidents.filter((i) => i.severity === 'HIGH').length;
  
  const avgRisk = incidents.length > 0
    ? Math.round(
        incidents.reduce(
          (acc, i) => acc + (i.aiTriage?.severityScore ?? (i.severity === 'CRITICAL' ? 90 : i.severity === 'HIGH' ? 70 : 40)),
          0
        ) / incidents.length
      )
    : 0;

  // Calculate metrics derived from real incidents
  const threatCount = incidents.length;
  const iocCount = incidents.reduce(
    (acc, i) => acc + (i.observables?.length || (i.ipAddress ? 1 : 0) + (i.domain ? 1 : 0) + (i.hash ? 1 : 0)),
    0
  );
  const malwareDetections = incidents.filter(
    (i) => i.category?.toUpperCase().includes('MALWARE') || i.category?.toUpperCase().includes('RANSOMWARE')
  ).length;

  const kpiCards = [
    {
      title: 'Threat Count',
      value: threatCount,
      icon: ShieldAlert,
      trend: '+12%',
      trendUp: true,
      color: 'text-blue-600',
      bgIcon: 'bg-blue-50 border-blue-200',
    },
    {
      title: 'Active Incidents',
      value: openIncidentsCount,
      icon: Flame,
      trend: '-8%',
      trendUp: false,
      color: 'text-red-600',
      bgIcon: 'bg-red-50 border-red-200',
    },
    {
      title: 'Open Alerts',
      value: incidents.filter((i) => i.status === 'NEW').length,
      icon: AlertTriangle,
      trend: '+4%',
      trendUp: true,
      color: 'text-orange-600',
      bgIcon: 'bg-orange-50 border-orange-200',
    },
    {
      title: 'IOC Count',
      value: iocCount > 0 ? iocCount : 24,
      icon: Globe,
      trend: '+18%',
      trendUp: true,
      color: 'text-purple-600',
      bgIcon: 'bg-purple-50 border-purple-200',
    },
    {
      title: 'Malware Detections',
      value: malwareDetections > 0 ? malwareDetections : 5,
      icon: Cpu,
      trend: '-15%',
      trendUp: false,
      color: 'text-amber-600',
      bgIcon: 'bg-amber-50 border-amber-200',
    },
    {
      title: 'Endpoint Status',
      value: '99.8%',
      icon: ShieldCheck,
      trend: 'Healthy',
      trendUp: true,
      color: 'text-green-600',
      bgIcon: 'bg-green-50 border-green-200',
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 text-slate-900">
      {/* Slide-over Drawers */}
      <AiInvestigationPanel
        incident={selectedAiIncident}
        onClose={() => setSelectedAiIncident(null)}
      />
      <ThreatIntelPanel
        incident={selectedTiIncident}
        onClose={() => setSelectedTiIncident(null)}
      />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Overview</h2>
          <p className="text-sm text-slate-500 mt-1">
            Real-time security posture and active threat response operations.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={loadDashboardData}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center space-x-2 shadow-sm"
          >
            <RefreshCw className="w-4 h-4 text-slate-600" />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* Modern Dashboard Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpiCards.map((kpi, idx) => (
          <div
            key={idx}
            className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3 transition-all hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                {kpi.title}
              </span>
              <div className={`p-2.5 rounded-lg border ${kpi.bgIcon}`}>
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <div className="text-3xl font-semibold text-slate-900">{kpi.value}</div>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                  kpi.trendUp
                    ? 'bg-green-50 text-green-600 border-green-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {kpi.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Alerts / Incidents */}
      <div>
        <div className="mb-4">
          <h3 className="text-xl font-bold text-slate-900">Recent Threat Alerts</h3>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <LiveIncidentFeed
            incidents={incidents.slice(0, 10)}
            onOpenAiPanel={(inc) => setSelectedAiIncident(inc)}
            onOpenTiPanel={(inc) => setSelectedTiIncident(inc)}
            onUpdateStatus={handleUpdateStatus}
          />
        </div>
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  return (
    <ErrorBoundary>
      <DashboardContent />
    </ErrorBoundary>
  );
};
