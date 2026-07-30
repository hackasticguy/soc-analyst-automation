import React, { useState } from 'react';
import { SecurityIncident } from '../types/soc';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { SeverityBadge } from './SeverityBadge';
import {
  ShieldAlert,
  Bot,
  Search,
  ExternalLink,
  UserCheck,
  CheckCircle,
  Clock,
  Zap,
  MoreVertical,
  Flame,
} from 'lucide-react';

interface LiveIncidentFeedProps {
  incidents: SecurityIncident[];
  onOpenAiPanel: (incident: SecurityIncident) => void;
  onOpenTiPanel: (incident: SecurityIncident) => void;
  onUpdateStatus: (incidentId: string, newStatus: any) => void;
}

export const LiveIncidentFeed: React.FC<LiveIncidentFeedProps> = ({
  incidents,
  onOpenAiPanel,
  onOpenTiPanel,
  onUpdateStatus,
}) => {
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const [assigningId, setAssigningId] = useState<string | null>(null);

  const handleQuickClose = (inc: SecurityIncident) => {
    onUpdateStatus(inc.id, 'RESOLVED');
    addToast('SUCCESS', 'Incident Closed', `Incident ${inc.id} status updated to RESOLVED.`);
  };

  const handleQuickAssign = (inc: SecurityIncident, analystName: string) => {
    setAssigningId(null);
    addToast('SUCCESS', 'Analyst Assigned', `Assigned ${analystName} to ${inc.id}.`);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-red-50 border border-red-200 rounded-lg">
            <Flame className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              Real-Time Security Incident Feed
              <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full font-medium">
                {incidents.length} ACTIVE
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live threat telemetry stream with inline AI triage & automated quick actions
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/incidents')}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
        >
          <span>View All In Console</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {incidents.map((inc) => {
          const confidence = inc.aiTriage?.confidenceScore ?? 94;
          const riskScore = inc.aiTriage?.severityScore ?? (inc.severity === 'CRITICAL' ? 95 : 78);
          const mitre = inc.aiTriage?.mitreMappings?.[0]?.techniqueId ?? 'T1059.001';

          return (
            <div
              key={inc.id}
              className="p-5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl shadow-sm transition-all space-y-3 flex flex-col justify-between"
            >
              {/* Card Top Header */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-slate-600 font-semibold">{inc.id}</span>
                    <SeverityBadge severity={inc.severity} />
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-600 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md font-mono">
                      Risk: <strong className="text-red-600">{riskScore}/100</strong>
                    </span>
                  </div>
                </div>

                <h4
                  onClick={() => navigate(`/incidents/${inc.id}`)}
                  className="text-sm font-semibold text-slate-900 hover:text-blue-600 cursor-pointer transition-colors line-clamp-1"
                >
                  {inc.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{inc.description}</p>
              </div>

              {/* Badges Ribbon */}
              <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 text-[11px]">
                  <Bot className="w-3 h-3 text-purple-600" />
                  <span>AI Conf: {confidence}%</span>
                </span>

                <span className="bg-slate-50 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-mono text-[11px]">
                  MITRE: {mitre}
                </span>

                <span className="bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full text-[11px]">
                  Assignee: {inc.assignee || 'Unassigned'}
                </span>
              </div>

              {/* Quick Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onOpenAiPanel(inc)}
                    className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 font-medium transition-colors flex items-center space-x-1"
                    title="View AI Investigation"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>AI Triage</span>
                  </button>

                  <button
                    onClick={() => onOpenTiPanel(inc)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-medium transition-colors flex items-center space-x-1"
                    title="View Threat Intel"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Threat Intel</span>
                  </button>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => navigate(`/incidents/${inc.id}`)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-colors"
                  >
                    Open
                  </button>

                  <button
                    onClick={() => handleQuickClose(inc)}
                    className="px-2.5 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 font-medium transition-colors flex items-center gap-1"
                    title="Resolve Incident"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Resolve</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
