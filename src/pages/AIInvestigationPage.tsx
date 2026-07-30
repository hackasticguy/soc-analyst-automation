import React, { useState, useEffect } from 'react';
import { incidentService } from '../services/incidentService';
import { aiService } from '../services/aiService';
import { SecurityIncident } from '../types/soc';
import { useNotification } from '../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { SeverityBadge } from '../components/SeverityBadge';
import { Bot, RefreshCw, Sparkles, CheckCircle2, ArrowRight, ExternalLink, ShieldAlert } from 'lucide-react';

export const AIInvestigationPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const res = await incidentService.getIncidents();
      setIncidents(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load incidents for AI Investigation:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleBatchInvestigation = async () => {
    setIsRunning(true);
    try {
      let count = 0;
      for (const inc of incidents) {
        if (!inc.aiTriage) {
          await aiService.runInvestigation(inc.id);
          count++;
        }
      }
      await fetchIncidents();
      addToast(
        'SUCCESS',
        'Batch AI Triage Complete',
        `Google Gemini 3.6 Flash completed investigation on ${count || incidents.length} incident records.`
      );
    } catch (err: any) {
      addToast('ERROR', 'AI Triage Error', err.message || 'Failed batch investigation.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSingleTriage = async (id: string) => {
    try {
      await aiService.runInvestigation(id);
      addToast('SUCCESS', 'AI Investigation Complete', `Updated AI triage report for ${id}.`);
      await fetchIncidents();
    } catch (err: any) {
      addToast('ERROR', 'Investigation Error', err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <Bot className="w-6 h-6 text-blue-600" />
            AI Copilot & Investigation Engine
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Automated SOC triage queue and hypothesis synthesis powered by Google Gemini 3.6 Flash
          </p>
        </div>

        <button
          onClick={handleBatchInvestigation}
          disabled={isRunning || loading}
          className="flex items-center justify-center space-x-2 w-full md:w-auto px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
        >
          {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>Run Batch AI Investigation</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">Total Incidents</span>
          <p className="text-2xl font-bold text-slate-900">{incidents.length} Records</p>
          <p className="text-xs text-slate-500">Live backend telemetry pipeline</p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">AI Triaged Records</span>
          <p className="text-2xl font-bold text-slate-900">
            {incidents.filter((i) => i.aiTriage).length} / {incidents.length}
          </p>
          <p className="text-xs text-slate-500">Gemini synthesized evidence</p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">AI Model Architecture</span>
          <p className="text-2xl font-bold text-slate-900">Gemini 3.6 Flash</p>
          <p className="text-xs text-slate-500">Deterministic Evidence Engine</p>
        </div>
      </div>

      {/* Incident AI Queue List */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 flex items-center justify-between border-b border-slate-100 pb-3">
          <span>Active Incident AI Investigation Queue</span>
          <button
            onClick={fetchIncidents}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-normal"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Queue</span>
          </button>
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm animate-pulse">
            Loading backend incident records...
          </div>
        ) : incidents.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            No incidents in backend store. Trigger an investigation via 'Investigate Target'.
          </div>
        ) : (
          <div className="space-y-4">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className="p-5 bg-slate-50/50 border border-slate-200 hover:border-slate-300 rounded-xl transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-mono font-bold text-slate-900">{inc.id}</span>
                    {inc.ticketId && (
                      <span className="text-[11px] font-mono bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded">
                        TICKET: {inc.ticketId}
                      </span>
                    )}
                    <SeverityBadge severity={inc.severity} />
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleSingleTriage(inc.id)}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-medium rounded-md shadow-sm flex items-center space-x-1"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>Re-Run AI Triage</span>
                    </button>
                    <button
                      onClick={() => navigate(`/incidents/${inc.id}`)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-md shadow-sm flex items-center space-x-1"
                    >
                      <span>Inspect Record</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-slate-900">{inc.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{inc.description}</p>
                </div>

                {inc.aiTriage && (
                  <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2 text-xs shadow-xs">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="font-semibold text-slate-700">Root Cause Hypothesis:</span>
                      <span className="font-mono bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full text-[11px]">Confidence: {inc.aiTriage.confidenceScore}%</span>
                    </div>
                    <p className="text-slate-800 font-mono text-xs leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-200">
                      {inc.aiTriage.rootCauseHypothesis}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
