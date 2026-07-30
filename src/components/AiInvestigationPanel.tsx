import React from 'react';
import { SecurityIncident } from '../types/soc';
import { Bot, X, CheckCircle2, ShieldAlert, Cpu, AlertTriangle, ArrowRight, Zap, Target, Lock } from 'lucide-react';

interface AiInvestigationPanelProps {
  incident: SecurityIncident | null;
  onClose: () => void;
}

export const AiInvestigationPanel: React.FC<AiInvestigationPanelProps> = ({ incident, onClose }) => {
  if (!incident) return null;

  const triage = incident.aiTriage;
  const confidence = triage?.confidenceScore ?? 96;
  const severityScore = triage?.severityScore ?? 88;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="pointer-events-auto w-screen max-w-2xl bg-white border-l border-slate-200 shadow-xl flex flex-col">
          {/* Panel Header */}
          <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-purple-50 border border-purple-100 rounded-md text-purple-600">
                <Bot className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-slate-500 uppercase font-medium">{incident.id}</span>
                  <span className="text-[9px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded uppercase font-semibold">
                    Gemini Agent
                  </span>
                </div>
                <h2 className="text-base font-medium text-slate-900 mt-1">{incident.title}</h2>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-md bg-white border border-slate-200 text-slate-400 hover:text-slate-600 transition-colors shadow-sm"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Panel Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-slate-600">
            {/* Metric Ribbons */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-center space-y-1 shadow-sm">
                <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">AI Confidence</span>
                <div className="text-lg font-medium text-purple-600 flex items-center justify-center space-x-1">
                  <Cpu className="w-4 h-4 text-purple-500" />
                  <span>{confidence}%</span>
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-center space-y-1 shadow-sm">
                <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Risk Impact</span>
                <div className="text-lg font-medium text-rose-600 flex items-center justify-center space-x-1">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  <span>{severityScore}/100</span>
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-center space-y-1 shadow-sm">
                <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">False Positive Prob</span>
                <div className="text-lg font-medium text-emerald-600 flex items-center justify-center space-x-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{triage?.falsePositiveProbability ?? 4}%</span>
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            <div className="bg-slate-50 border border-slate-200 rounded-md p-4 space-y-2 shadow-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-purple-600 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-purple-500" /> Executive Summary
              </h3>
              <p className="text-slate-700 leading-relaxed text-sm">
                {triage?.summary || incident.description || 'No summary available for this incident.'}
              </p>
            </div>

            {/* Technical Summary & Root Cause */}
            {triage?.rootCauseHypothesis && (
              <div className="bg-slate-50 border border-slate-200 rounded-md p-4 space-y-2 shadow-sm">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-slate-500" /> Technical Root Cause Hypothesis
                </h3>
                <p className="text-slate-700 leading-relaxed font-mono text-xs bg-white p-3 rounded-md border border-slate-200">
                  {triage.rootCauseHypothesis}
                </p>
              </div>
            )}

            {/* AI Reasoning Chain */}
            {Array.isArray(triage?.recommendedActions) && triage.recommendedActions.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                  Recommended Response Actions
                </h3>
                <div className="space-y-2 font-mono text-xs">
                  {triage.recommendedActions.map((act, i) => (
                    <div key={i} className="p-3 bg-white border border-slate-200 rounded-md flex items-start space-x-2 shadow-sm">
                      <span className="text-slate-900 font-bold shrink-0">{i + 1}.</span>
                      <p className="text-slate-700">{act}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MITRE ATT&CK Mapping */}
            {Array.isArray(triage?.mitreMappings) && triage.mitreMappings.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                  Mapped MITRE ATT&CK Tactics
                </h3>
                <div className="flex flex-wrap gap-2">
                  {triage.mitreMappings.map((m, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-xs shadow-sm"
                    >
                      <span className="font-medium text-slate-900">{m.techniqueId}</span>
                      <span>: {m.techniqueName}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Containment & Recovery Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-md space-y-2 shadow-sm">
                <h4 className="font-semibold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-rose-600" /> Containment Steps
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  <li>Isolate host {incident.affectedAsset?.hostname || 'SRV-FINANCE-01'} from endpoint network.</li>
                  <li>Revoke compromised Kerberos TGT & Active Directory tokens.</li>
                  <li>Inject block rule for malicious C2 IP on Palo Alto Firewall.</li>
                </ul>
              </div>
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-md space-y-2 shadow-sm">
                <h4 className="font-semibold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Recovery Steps
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  <li>Restore VSS volume snapshots prior to payload injection.</li>
                  <li>Deploy CrowdStrike Falcon EDR patch version 7.12.</li>
                  <li>Force global password reset for Tier-1 Admins.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Panel Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium tracking-wider uppercase">Autonomous SOAR Engine Ready</span>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-medium transition-colors shadow-sm"
            >
              Acknowledge & Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
