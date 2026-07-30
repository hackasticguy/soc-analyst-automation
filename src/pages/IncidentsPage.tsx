import React, { useEffect, useState } from 'react';
import { incidentService } from '../services/incidentService';
import { SecurityIncident, Severity, AlertStatus } from '../types/soc';
import { useNavigate } from 'react-router-dom';
import { SeverityBadge } from '../components/SeverityBadge';
import { StatusBadge } from '../components/StatusBadge';
import {
  ShieldAlert,
  Search,
  Filter,
  RefreshCw,
  Plus,
  ArrowUpRight,
  ChevronRight,
  Flame,
} from 'lucide-react';

export const IncidentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const res = await incidentService.getIncidents();
      setIncidents(res.data);
    } catch (err) {
      console.error('Failed to fetch incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
    const handleCreated = () => fetchIncidents();
    window.addEventListener('incidentCreated', handleCreated);
    return () => window.removeEventListener('incidentCreated', handleCreated);
  }, []);

  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.title.toLowerCase().includes(search.toLowerCase()) ||
      inc.id.toLowerCase().includes(search.toLowerCase()) ||
      inc.affectedAsset.hostname.toLowerCase().includes(search.toLowerCase());
    const matchesSev = severityFilter === 'ALL' || inc.severity === severityFilter;
    const matchesStat = statusFilter === 'ALL' || inc.status === statusFilter;
    return matchesSearch && matchesSev && matchesStat;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Incidents
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Realtime security alerts ingested from external providers
          </p>
        </div>
        <button
          onClick={fetchIncidents}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors shadow-sm w-full md:w-auto"
        >
          <RefreshCw className="w-4 h-4 text-slate-600" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, title, host..."
            className="w-full bg-white border border-slate-300 rounded-md pl-9 pr-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="INVESTIGATING">Investigating</option>
            <option value="CONTAINED">Contained</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Incidents Table / Cards */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500 space-y-2 flex flex-col items-center">
            <RefreshCw className="w-5 h-5 animate-spin text-slate-600" />
            <p>Loading incidents...</p>
          </div>
        ) : (
          <>
            {/* Mobile View: Stacked Cards */}
            <div className="block md:hidden divide-y divide-slate-100">
              {filteredIncidents.map((inc) => (
                <div 
                  key={inc.id}
                  onClick={() => navigate(`/incidents/${inc.id}`)}
                  className="p-4 hover:bg-slate-50 cursor-pointer transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-slate-600 text-xs">{inc.id}</span>
                    <SeverityBadge severity={inc.severity} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{inc.title}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{inc.description}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-2">
                    <span className="text-slate-600 font-mono">{inc.affectedAsset.hostname}</span>
                    <StatusBadge status={inc.status} />
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop/Tablet View: Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-medium text-xs uppercase tracking-wider">
                    <th className="p-4">ID</th>
                    <th className="p-4">Title & Details</th>
                    <th className="p-4">Severity</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Target Host</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredIncidents.map((inc) => (
                    <tr
                      key={inc.id}
                      onClick={() => navigate(`/incidents/${inc.id}`)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors group"
                    >
                      <td className="p-4 font-mono text-slate-600 text-xs">{inc.id}</td>
                      <td className="p-4">
                        <p className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">{inc.title}</p>
                        <p className="text-xs text-slate-500 truncate max-w-xs mt-0.5">{inc.description}</p>
                      </td>
                      <td className="p-4">
                        <SeverityBadge severity={inc.severity} />
                      </td>
                      <td className="p-4 text-slate-600 truncate max-w-[120px]">{inc.category}</td>
                      <td className="p-4 text-slate-600 font-mono text-xs">{inc.affectedAsset.hostname}</td>
                      <td className="p-4">
                        <StatusBadge status={inc.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
