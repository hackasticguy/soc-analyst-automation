import React from 'react';
import { SecurityIncident, Severity, AlertStatus } from '../types/soc';
import { ShieldAlert, Search, Filter, Cpu, CheckCircle2, AlertCircle, ChevronRight, Server } from 'lucide-react';

interface IncidentListProps {
  incidents: SecurityIncident[];
  selectedIncidentId: string | null;
  onSelectIncident: (id: string) => void;
  onRunAIInvestigation: (id: string) => void;
  investigatingIds: string[];
}

export const IncidentList: React.FC<IncidentListProps> = ({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  onRunAIInvestigation,
  investigatingIds,
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [severityFilter, setSeverityFilter] = React.useState<string>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.affectedAsset.hostname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.sourceSystem.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = severityFilter === 'ALL' || incident.severity === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || incident.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const getSeverityBadgeClass = (severity: Severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-500/10 border-red-500/40 text-red-600';
      case 'HIGH':
        return 'bg-amber-500/10 border-amber-500/40 text-amber-600';
      case 'MEDIUM':
        return 'bg-yellow-500/10 border-yellow-500/40 text-yellow-300';
      case 'LOW':
        return 'bg-blue-500/10 border-blue-500/40 text-blue-400';
      default:
        return 'bg-slate-500/10 border-slate-500/40 text-slate-600';
    }
  };

  const getStatusBadgeClass = (status: AlertStatus) => {
    switch (status) {
      case 'NEW':
        return 'bg-red-500/10 border-red-500/30 text-red-600 animate-pulse';
      case 'INVESTIGATING':
        return 'bg-cyan-500/10 border-blue-200 text-blue-600';
      case 'CONTAINED':
        return 'bg-emerald-500/10 border-emerald-200 text-emerald-600';
      case 'RESOLVED':
        return 'bg-slate-500/10 border-slate-500/30 text-slate-600';
      case 'FALSE_POSITIVE':
        return 'bg-slate-700/30 border-slate-600/30 text-slate-600';
    }
  };

  return (
    <div id="soc-incident-list" className="bg-white border border-slate-200 rounded-2xl flex flex-col h-[780px] shadow-xl overflow-hidden">
      {/* Header & Controls */}
      <div className="p-4 border-b border-slate-200 space-y-3 bg-slate-50/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-blue-600" />
            <h2 className="font-mono text-sm font-bold text-slate-900 uppercase tracking-wider">
              Incident Stream ({filteredIncidents.length})
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-600">SIEM & EDR Ingestion</span>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            id="incident-search-input"
            type="text"
            placeholder="Search incident ID, host, threat title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 placeholder-slate-500 focus:outline-none focus:border-blue-300/50"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 pt-1">
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-600">
            <Filter className="w-3 h-3 text-blue-600" />
          </div>

          <select
            id="severity-filter-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded px-2 py-1 text-[11px] font-mono focus:outline-none focus:border-blue-300/50"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            id="status-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded px-2 py-1 text-[11px] font-mono focus:outline-none focus:border-blue-300/50"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New Alert</option>
            <option value="INVESTIGATING">Investigating</option>
            <option value="CONTAINED">Contained</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Incident Item Feed */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-2 space-y-2">
        {filteredIncidents.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs font-mono">
            No incident matching search filter found.
          </div>
        ) : (
          filteredIncidents.map((incident) => {
            const isSelected = incident.id === selectedIncidentId;
            const isInvestigating = investigatingIds.includes(incident.id);

            return (
              <div
                key={incident.id}
                onClick={() => onSelectIncident(incident.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                  isSelected
                    ? 'bg-slate-100/90 border-blue-300/60 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                    : 'bg-slate-50/40 hover:bg-slate-100/40 border-slate-200'
                }`}
              >
                {/* Header row: ID, Severity, Status */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-800">{incident.id}</span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getSeverityBadgeClass(
                        incident.severity
                      )}`}
                    >
                      {incident.severity}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                      incident.status
                    )}`}
                  >
                    {incident.status}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xs font-sans font-medium text-slate-800 line-clamp-2 leading-snug">
                  {incident.title}
                </h3>

                {/* Asset details & Source */}
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 pt-1 border-t border-slate-200/50">
                  <div className="flex items-center gap-1.5 truncate">
                    <Server className="w-3 h-3 text-blue-600 shrink-0" />
                    <span className="text-slate-700 truncate">{incident.affectedAsset.hostname}</span>
                  </div>

                  <span className="text-slate-500 text-[10px] truncate">{incident.sourceSystem}</span>
                </div>

                {/* AI Triage Status Indicator or Quick Investigate Action */}
                <div className="flex items-center justify-between pt-1">
                  {incident.aiTriage ? (
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>AI Triaged ({incident.aiTriage.confidenceScore}% Conf)</span>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRunAIInvestigation(incident.id);
                      }}
                      disabled={isInvestigating}
                      className="px-2.5 py-1 bg-blue-50/80 hover:bg-cyan-900 border border-blue-200 text-blue-700 rounded text-[10px] font-mono font-semibold flex items-center gap-1 transition disabled:opacity-50"
                    >
                      <Cpu className={`w-3 h-3 ${isInvestigating ? 'animate-spin text-blue-600' : ''}`} />
                      <span>{isInvestigating ? 'Analyzing...' : 'Auto-Investigate'}</span>
                    </button>
                  )}

                  <div className="flex items-center gap-1 text-[10px] font-mono text-slate-600 group-hover:text-blue-600">
                    <span>View</span>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
