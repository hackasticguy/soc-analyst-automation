import React, { useState, useEffect } from 'react';
import { SecurityIncident } from '../types/soc';
import { threatIntelService } from '../services/threatIntelService';
import { ShieldCheck, X, ExternalLink, Globe, Database, AlertCircle, CheckCircle, Bug, Search, Loader2 } from 'lucide-react';

interface ThreatIntelPanelProps {
  incident: SecurityIncident | null;
  onClose: () => void;
}

export const ThreatIntelPanel: React.FC<ThreatIntelPanelProps> = ({ incident, onClose }) => {
  const [intelResult, setIntelResult] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  if (!incident) return null;

  const primaryArtifact = incident.artifacts?.[0] ?? {
    id: 'ART-1',
    type: 'IP',
    value: incident.affectedAsset?.ipAddress || '127.0.0.1',
    reputation: incident.severity === 'CRITICAL' ? 'MALICIOUS' : 'SUSPICIOUS',
    threatIntelSource: 'Evidence Engine',
  };

  useEffect(() => {
    if (primaryArtifact?.value) {
      setLoading(true);
      threatIntelService.lookupIOC(primaryArtifact.value)
        .then((res) => setIntelResult(res))
        .catch((err) => console.error('Failed to lookup IOC:', err))
        .finally(() => setLoading(false));
    }
  }, [primaryArtifact?.value]);

  const vt = intelResult?.evidenceFeeds?.virustotal;
  const otx = intelResult?.evidenceFeeds?.alienvault;
  const abuse = intelResult?.evidenceFeeds?.abuseipdb;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="pointer-events-auto w-screen max-w-xl bg-white border-l border-slate-200 shadow-xl flex flex-col">
          {/* Panel Header */}
          <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-md text-blue-600">
                <Search className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider block">
                  Threat Intelligence Hub
                </span>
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

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-slate-600">
            {/* Primary IOC Badge Banner */}
            <div className="bg-slate-50 border border-slate-200 rounded-md p-4 space-y-2 shadow-sm">
              <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-semibold tracking-wider">
                <span>Target IOC Artifact</span>
                <span className="text-rose-700 font-medium bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                  {intelResult?.verdict || primaryArtifact.reputation}
                </span>
              </div>
              <div className="text-sm font-medium text-slate-900 break-all">{primaryArtifact.value}</div>
              <p className="text-xs text-slate-500">
                Type: <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-700 border border-slate-200">{primaryArtifact.type}</span> | Evidence Engine Risk Score: {intelResult?.riskScore ?? 0}/100
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center p-12 text-slate-500 space-x-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Querying threat intelligence feeds...</span>
              </div>
            ) : (
              /* Vendor Score Cards */
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Vendor Feeds & Intelligence Verdicts</h3>

                {/* VirusTotal */}
                <div className="p-4 bg-white border border-slate-200 rounded-md space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4 text-blue-500" />
                      <span className="font-medium text-slate-900">VirusTotal Results</span>
                    </div>
                    <span className="text-rose-600 font-medium text-xs">
                      {vt ? `${vt.positives} / ${vt.total} Malicious` : '0 / 0 Malicious'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full" style={{ width: vt && vt.total > 0 ? `${(vt.positives / vt.total) * 100}%` : '0%' }} />
                  </div>
                </div>

                {/* AbuseIPDB */}
                {abuse && (
                  <div className="p-4 bg-white border border-slate-200 rounded-md space-y-2 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Database className="w-4 h-4 text-amber-500" />
                        <span className="font-medium text-slate-900">AbuseIPDB Score</span>
                      </div>
                      <span className="text-rose-600 font-medium text-xs">{abuse.abuseConfidenceScore}% Score</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Total Reports: {abuse.totalReports || 0}
                    </p>
                  </div>
                )}

                {/* AlienVault OTX */}
                {otx && (
                  <div className="p-4 bg-white border border-slate-200 rounded-md space-y-2 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <ShieldCheck className="w-4 h-4 text-purple-500" />
                        <span className="font-medium text-slate-900">AlienVault OTX Pulse</span>
                      </div>
                      <span className="text-purple-600 font-medium text-xs">{otx.pulse_count || 0} Active Pulses</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Panel Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium uppercase tracking-wider">Evidence Engine: Active</span>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition-colors shadow-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
