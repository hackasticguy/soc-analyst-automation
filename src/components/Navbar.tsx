import React from 'react';
import { ShieldAlert, Cpu, Activity, Zap, RefreshCw, Radio, BookOpen } from 'lucide-react';
import { SystemMetrics } from '../types/soc';

interface NavbarProps {
  metrics: SystemMetrics;
  onSimulateAttack: (type: string) => void;
  isSimulating: boolean;
  onRefresh: () => void;
  onOpenPhaseModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  metrics,
  onSimulateAttack,
  isSimulating,
  onRefresh,
  onOpenPhaseModal,
}) => {
  const [showSimModal, setShowSimModal] = React.useState(false);

  return (
    <header id="soc-navbar" className="bg-white border-b border-slate-200 text-slate-900 px-6 py-3.5 sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand & Platform Status */}
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center p-2.5 bg-indigo-600 rounded-lg shadow-[0_0_15px_rgba(99,102,241,0.25)]">
            <ShieldAlert className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans text-xl font-extrabold tracking-tight text-white uppercase flex items-center gap-1.5">
                SENTINEL<span className="text-indigo-400">SOC</span>
              </h1>
              <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> AI ENGINE: ACTIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-600 font-semibold uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
              <span>AI Autonomous Incident Investigation Platform</span>
              <span className="text-slate-600">•</span>
              <span className="text-indigo-400 font-mono">Phase 1 Approved</span>
            </p>
          </div>
        </div>

        {/* Operational Indicators & Actions */}
        <div className="flex items-center gap-3">
          {/* Phase Planning Blueprint Button */}
          {onOpenPhaseModal && (
            <button
              onClick={onOpenPhaseModal}
              className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-semibold transition flex items-center gap-1.5"
              title="Open Project Blueprint & Phase 1 Document"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Project Blueprint</span>
            </button>
          )}

          {/* SIEM Connector Status Badge */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-700">
            <Activity className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-slate-500">SIEM BRIDGE:</span>
            <span className="text-emerald-600 font-bold">HEALTHY</span>
          </div>

          {/* Refresh Button */}
          <button
            id="refresh-soc-data-btn"
            onClick={onRefresh}
            className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-mono transition flex items-center gap-1.5"
            title="Refresh SOC Telemetry Data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* Trigger Attack Simulation */}
          <button
            id="simulate-attack-modal-btn"
            onClick={() => setShowSimModal(true)}
            disabled={isSimulating}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg shadow-lg shadow-indigo-950/40 border border-indigo-400/30 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5 fill-current animate-bounce" />
            <span>{isSimulating ? 'Injecting Attack...' : 'Simulate Cyber Attack'}</span>
          </button>
        </div>
      </div>

      {/* Attack Simulation Selection Modal */}
      {showSimModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-lg font-mono font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                Inject Real-time Attack Scenario
              </h3>
              <button
                onClick={() => setShowSimModal(false)}
                className="text-slate-600 hover:text-slate-800 text-lg font-mono"
              >
                ×
              </button>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Select an attack archetype to simulate real-time telemetry streaming into the SentinelSOC ingestion pipeline. Gemini AI will automatically perform threat analysis on arrival.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  onSimulateAttack('RANSOMWARE');
                  setShowSimModal(false);
                }}
                className="p-3 bg-slate-50 hover:bg-red-950/40 border border-slate-200 hover:border-red-500/50 rounded-xl text-left transition space-y-1 group"
              >
                <div className="text-xs font-mono font-bold text-red-600 group-hover:text-red-300">LockBit Ransomware</div>
                <div className="text-[11px] text-slate-600">PowerShell payload, vssadmin shadow copy deletion & outbound C2 beaconing.</div>
              </button>

              <button
                onClick={() => {
                  onSimulateAttack('CREDENTIAL_ACCESS');
                  setShowSimModal(false);
                }}
                className="p-3 bg-slate-50 hover:bg-amber-50/40 border border-slate-200 hover:border-amber-500/50 rounded-xl text-left transition space-y-1 group"
              >
                <div className="text-xs font-mono font-bold text-amber-600 group-hover:text-amber-300">Cloud IAM Escalation</div>
                <div className="text-[11px] text-slate-600">AWS GuardDuty impossible travel + temporary admin policy attachment.</div>
              </button>

              <button
                onClick={() => {
                  onSimulateAttack('PHISHING');
                  setShowSimModal(false);
                }}
                className="p-3 bg-slate-50 hover:bg-blue-950/40 border border-slate-200 hover:border-blue-500/50 rounded-xl text-left transition space-y-1 group"
              >
                <div className="text-xs font-mono font-bold text-blue-400 group-hover:text-blue-300">OAuth Phishing Consent</div>
                <div className="text-[11px] text-slate-600">Rogue DocuSign OAuth consent grant with offline M365 Mail.ReadWrite.</div>
              </button>

              <button
                onClick={() => {
                  onSimulateAttack('DATA_EXFILTRATION');
                  setShowSimModal(false);
                }}
                className="p-3 bg-slate-50 hover:bg-purple-950/40 border border-slate-200 hover:border-purple-500/50 rounded-xl text-left transition space-y-1 group"
              >
                <div className="text-xs font-mono font-bold text-purple-400 group-hover:text-purple-300">Database Exfiltration</div>
                <div className="text-[11px] text-slate-600">SQL injection payload dumping customer PII tables to external FTP endpoint.</div>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowSimModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-mono"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
