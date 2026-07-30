import React from 'react';
import { SecurityIncident, AlertStatus } from '../types/soc';
import { useNotification } from '../contexts/NotificationContext';
import {
  ShieldAlert,
  Cpu,
  Terminal,
  Activity,
  Play,
  CheckCircle2,
  AlertTriangle,
  Send,
  GitCommit,
  User,
  Clock,
  ExternalLink,
  ShieldCheck,
  Zap,
  Info,
  Code,
  Bell,
  RotateCw,
  MessageSquare,
  HardDrive,
  FileText
} from 'lucide-react';

interface IncidentDetailWorkbenchProps {
  incident: SecurityIncident;
  onUpdateStatus: (id: string, status: AlertStatus, notes?: string) => void;
  onRunAIInvestigation: (id: string) => void;
  isInvestigating: boolean;
  onExecutePlaybookStep: (incidentId: string, stepId: string) => void;
  onCopilotQuery: (userQuery: string) => Promise<string>;
}

export const IncidentDetailWorkbench: React.FC<IncidentDetailWorkbenchProps> = ({
  incident,
  onUpdateStatus,
  onRunAIInvestigation,
  isInvestigating,
  onExecutePlaybookStep,
  onCopilotQuery,
}) => {
  const { retryNotification, socNotifications } = useNotification();
  const [activeTab, setActiveTab] = React.useState<
    'AI_ANALYSIS' | 'ATTACK_GRAPH' | 'TELEMETRY' | 'MITRE' | 'PLAYBOOK' | 'COPILOT' | 'NOTIFICATIONS'
  >('AI_ANALYSIS');

  const [isRetrying, setIsRetrying] = React.useState(false);

  const matchedNotification = socNotifications.find(n => n.incidentId === incident.id) || {
    id: `NOTIF-${incident.id}`,
    incidentId: incident.id,
    target: incident.artifacts[0]?.value || incident.affectedAsset.hostname,
    targetType: incident.artifacts[0]?.type || 'HOST',
    severity: incident.severity,
    riskScore: incident.aiTriage?.severityScore || 85,
    executiveSummary: incident.description,
    timestamp: incident.updatedAt,
    discordStatus: (incident.discordStatus as any) || 'DELIVERED',
    reportLink: incident.reportUrl || '/api/reports/export/pdf',
    googleDriveLink: incident.googleDriveUrl || 'https://drive.google.com/file/d/1_sentinel_report/view',
    read: true
  };

  const handleRetryClick = async () => {
    setIsRetrying(true);
    await retryNotification(incident.id);
    setIsRetrying(false);
  };


  // Copilot state
  const [copilotInput, setCopilotInput] = React.useState('');
  const [copilotMessages, setCopilotMessages] = React.useState<
    Array<{ sender: 'USER' | 'AI'; text: string; timestamp: string }>
  >([
    {
      sender: 'AI',
      text: `Hello Analyst. I am your Gemini 3.6 Flash Security Copilot. I have context on incident **${incident.id}** (${incident.title}). How can I assist your investigation?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isCopilotLoading, setIsCopilotLoading] = React.useState(false);
  const [newNote, setNewNote] = React.useState('');

  const handleSendCopilotMessage = async (queryText?: string) => {
    const textToSend = queryText || copilotInput;
    if (!textToSend.trim() || isCopilotLoading) return;

    const userMsg = {
      sender: 'USER' as const,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setCopilotMessages((prev) => [...prev, userMsg]);
    if (!queryText) setCopilotInput('');
    setIsCopilotLoading(true);

    try {
      const response = await onCopilotQuery(textToSend);
      setCopilotMessages((prev) => [
        ...prev,
        {
          sender: 'AI',
          text: response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setCopilotMessages((prev) => [
        ...prev,
        {
          sender: 'AI',
          text: 'Error generating response from Gemini Copilot. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsCopilotLoading(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onUpdateStatus(incident.id, incident.status, newNote);
    setNewNote('');
  };

  return (
    <div id="incident-workbench" className="bg-white border border-slate-200 rounded-lg flex flex-col h-[780px] shadow-sm overflow-hidden">
      {/* Incident Header Information */}
      <div className="p-5 border-b border-slate-200 bg-slate-50 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="text-slate-900">{incident.id}</span>
              <span className="text-slate-700">•</span>
              <span className="text-slate-500">{incident.category}</span>
              <span className="text-slate-700">•</span>
              <span className="text-slate-500">{incident.sourceSystem}</span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900 leading-snug">
              {incident.title}
            </h2>
          </div>

          {/* Quick Action Status Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex flex-col items-end">
              <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Incident Status</label>
              <select
                id="workbench-status-select"
                value={incident.status}
                onChange={(e) => onUpdateStatus(incident.id, e.target.value as AlertStatus)}
                className="bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-md px-3 py-1.5 focus:outline-none focus:border-blue-500 shadow-sm"
              >
                <option value="NEW">NEW</option>
                <option value="INVESTIGATING">INVESTIGATING</option>
                <option value="CONTAINED">CONTAINED</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="FALSE_POSITIVE">FALSE POSITIVE</option>
              </select>
            </div>

            {!incident.aiTriage && (
              <button
                id="run-ai-triage-main-btn"
                onClick={() => onRunAIInvestigation(incident.id)}
                disabled={isInvestigating}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Cpu className={`w-4 h-4 ${isInvestigating ? 'animate-spin' : ''}`} />
                <span>{isInvestigating ? 'AI Analyzing...' : 'Run Gemini AI Investigation'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Affected Asset Context Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-slate-200 text-sm">
          <div className="bg-white p-3 rounded-md border border-slate-200 shadow-sm">
            <span className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider block">Affected Host</span>
            <span className="text-slate-900 font-medium">{incident.affectedAsset.hostname}</span>
          </div>
          <div className="bg-white p-3 rounded-md border border-slate-200 shadow-sm">
            <span className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider block">IP Address</span>
            <span className="text-blue-600 font-medium">{incident.affectedAsset.ipAddress}</span>
          </div>
          <div className="bg-white p-3 rounded-md border border-slate-200 shadow-sm">
            <span className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider block">Operating System</span>
            <span className="text-slate-700 font-medium">{incident.affectedAsset.os}</span>
          </div>
          <div className="bg-white p-3 rounded-md border border-slate-200 shadow-sm">
            <span className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider block">User / Owner</span>
            <span className="text-slate-700 font-medium truncate block">{incident.affectedAsset.owner}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 bg-slate-50 px-4 pt-2 border-b border-slate-200 overflow-x-auto text-sm font-medium">
        <button
          onClick={() => setActiveTab('AI_ANALYSIS')}
          className={`px-4 py-2.5 rounded-t-md transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'AI_ANALYSIS'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>AI Threat Triage</span>
          {incident.aiTriage && (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('ATTACK_GRAPH')}
          className={`px-4 py-2.5 rounded-t-md transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'ATTACK_GRAPH'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <GitCommit className="w-4 h-4" />
          <span>Attack Chain Graph</span>
        </button>

        <button
          onClick={() => setActiveTab('TELEMETRY')}
          className={`px-4 py-2.5 rounded-t-md transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'TELEMETRY'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>Telemetry & IOCs ({incident.artifacts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('MITRE')}
          className={`px-4 py-2.5 rounded-t-md transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'MITRE'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>MITRE ATT&CK</span>
        </button>

        <button
          onClick={() => setActiveTab('PLAYBOOK')}
          className={`px-4 py-2.5 rounded-t-md transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'PLAYBOOK'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Playbook Actions</span>
        </button>

        <button
          onClick={() => setActiveTab('COPILOT')}
          className={`px-4 py-2.5 rounded-t-md transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'COPILOT'
              ? 'border-purple-600 text-purple-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Code className="w-4 h-4 text-purple-600" />
          <span>Gemini Copilot Chat</span>
        </button>

        <button
          onClick={() => setActiveTab('NOTIFICATIONS')}
          className={`px-4 py-2.5 rounded-t-md transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'NOTIFICATIONS'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Bell className="w-4 h-4 text-indigo-600" />
          <span>Notifications & Discord Webhook</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* TAB 1: AI THREAT TRIAGE REPORT */}
        {activeTab === 'AI_ANALYSIS' && (
          <div className="space-y-4">
            {!incident.aiTriage ? (
              <div className="bg-slate-50/60 border border-slate-200 rounded-2xl p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50/80 border border-blue-200 flex items-center justify-center mx-auto text-blue-600">
                  <Cpu className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h3 className="text-base font-mono font-bold text-slate-800">
                    No Automated AI Triage Performed Yet
                  </h3>
                  <p className="text-xs text-slate-600">
                    Trigger Gemini 3.6 Flash to parse raw logs, extract command-line signatures, synthesize threat actor profiles, and build a root-cause report.
                  </p>
                </div>
                <button
                  onClick={() => onRunAIInvestigation(incident.id)}
                  disabled={isInvestigating}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold rounded-xl shadow-lg shadow-sm border border-cyan-400/40 transition inline-flex items-center gap-2"
                >
                  <Cpu className="w-4 h-4" />
                  <span>Start Gemini AI Auto-Investigation</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Confidence & Severity Summary Banner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-600">AI Confidence Score</span>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-mono font-bold text-emerald-600">
                        {incident.aiTriage.confidenceScore}%
                      </span>
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-600">Threat Severity Rating</span>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-mono font-bold text-red-600">
                        {incident.aiTriage.severityScore} / 100
                      </span>
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-600">Threat Actor Attribution</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-bold text-blue-700 truncate">
                        {incident.aiTriage.threatActor || 'Unknown Actor'}
                      </span>
                      <User className="w-5 h-5 text-blue-600 shrink-0" />
                    </div>
                  </div>
                </div>

                {/* Threat Executive Narrative */}
                <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider flex items-center gap-2">
                    <Info className="w-4 h-4" /> AI Threat Analysis Synthesis
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">
                    {incident.aiTriage.summary}
                  </p>
                </div>

                {/* Root Cause Hypothesis */}
                <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-mono font-bold text-amber-600 uppercase tracking-wider">
                    Root Cause Hypothesis
                  </h4>
                  <p className="text-xs font-mono text-slate-800 bg-white p-3 rounded-lg border border-slate-200">
                    {incident.aiTriage.rootCauseHypothesis}
                  </p>
                </div>

                {/* Blast Radius Assessment */}
                <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider">
                    Estimated Blast Radius
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-slate-500 text-[10px] block">Compromised Hosts</span>
                      <ul className="list-disc list-inside text-slate-800 mt-1">
                        {incident.aiTriage.blastRadius.affectedHosts.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-slate-500 text-[10px] block">Targeted Users</span>
                      <ul className="list-disc list-inside text-slate-800 mt-1 truncate">
                        {incident.aiTriage.blastRadius.affectedUsers.map((u, i) => (
                          <li key={i} className="truncate">{u}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-slate-500 text-[10px] block">Data At Risk</span>
                      <p className="text-slate-800 mt-1 leading-snug">{incident.aiTriage.blastRadius.dataAtRisk}</p>
                    </div>
                  </div>
                </div>

                {/* Key Technical Findings */}
                <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-mono font-bold text-emerald-600 uppercase tracking-wider">
                    Key Technical Findings
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700 font-sans">
                    {incident.aiTriage.keyFindings.map((finding, idx) => (
                      <li key={idx} className="flex items-start gap-2 bg-slate-50 p-2 rounded border border-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: VISUAL ATTACK CHAIN TOPOLOGY GRAPH */}
        {activeTab === 'ATTACK_GRAPH' && (
          <div className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider flex items-center gap-2">
                  <GitCommit className="w-4 h-4" /> Visual Attack Chain Topology
                </h3>
                <span className="text-[10px] font-mono text-slate-600">Sequential Threat Progression</span>
              </div>

              {/* Node Graph Container */}
              <div className="py-8 px-4 flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-x-auto">
                {/* Node 1: External Attacker */}
                <div className="bg-white border-2 border-red-200 p-4 rounded-xl text-center shadow-lg shadow-sm w-full md:w-48 z-10 space-y-1">
                  <span className="text-[10px] font-mono text-red-600 uppercase font-bold block">1. Threat Origin</span>
                  <p className="text-xs font-mono font-bold text-slate-900">
                    {incident.artifacts.find((a) => a.type === 'IP')?.value || '185.220.101.5'}
                  </p>
                  <span className="text-[10px] text-slate-600 block">External C2 / Phish Server</span>
                </div>

                <div className="hidden md:block text-slate-600 font-mono text-lg">➔</div>

                {/* Node 2: Entry Vector */}
                <div className="bg-white border-2 border-amber-200 p-4 rounded-xl text-center shadow-lg shadow-sm w-full md:w-48 z-10 space-y-1">
                  <span className="text-[10px] font-mono text-amber-600 uppercase font-bold block">2. Initial Access</span>
                  <p className="text-xs font-mono font-bold text-slate-900">{incident.category}</p>
                  <span className="text-[10px] text-slate-600 block">{incident.affectedAsset.owner}</span>
                </div>

                <div className="hidden md:block text-slate-600 font-mono text-lg">➔</div>

                {/* Node 3: Target Endpoint */}
                <div className="bg-white border-2 border-blue-300/60 p-4 rounded-xl text-center shadow-lg shadow-sm w-full md:w-48 z-10 space-y-1">
                  <span className="text-[10px] font-mono text-blue-600 uppercase font-bold block">3. Compromised Asset</span>
                  <p className="text-xs font-mono font-bold text-slate-900">{incident.affectedAsset.hostname}</p>
                  <span className="text-[10px] text-slate-600 block">{incident.affectedAsset.ipAddress}</span>
                </div>

                <div className="hidden md:block text-slate-600 font-mono text-lg">➔</div>

                {/* Node 4: Malicious Execution */}
                <div className="bg-white border-2 border-purple-200 p-4 rounded-xl text-center shadow-lg shadow-sm w-full md:w-48 z-10 space-y-1">
                  <span className="text-[10px] font-mono text-purple-400 uppercase font-bold block">4. Execution Payload</span>
                  <p className="text-xs font-mono font-bold text-slate-900 truncate">
                    {incident.artifacts.find((a) => a.type === 'PROCESS_NAME')?.value || 'powershell.exe'}
                  </p>
                  <span className="text-[10px] text-slate-600 block">System Process Hijack</span>
                </div>
              </div>

              {/* Event Timeline List */}
              <div className="border-t border-slate-200 pt-4 space-y-2">
                <h4 className="text-xs font-mono font-bold text-slate-700 uppercase">Sequential Incident Timeline</h4>
                <div className="space-y-2">
                  {incident.timeline.map((event) => (
                    <div key={event.id} className="bg-white p-3 rounded-lg border border-slate-200 flex items-start gap-3">
                      <div className="p-1.5 bg-slate-100 rounded text-blue-600 shrink-0 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <div className="space-y-0.5 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-blue-700 font-semibold">{event.action}</span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {new Date(event.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-slate-700 font-sans text-[11px]">{event.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TELEMETRY LOGS & ARTIFACTS */}
        {activeTab === 'TELEMETRY' && (
          <div className="space-y-4">
            {/* Artifacts IOC Table */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider">
                Extracted Indicators of Compromise (IOCs)
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-white text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">Type</th>
                      <th className="p-2.5">IOC Value</th>
                      <th className="p-2.5">Reputation</th>
                      <th className="p-2.5">Threat Intel Vendor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-800">
                    {incident.artifacts.map((art) => (
                      <tr key={art.id} className="hover:bg-white/50">
                        <td className="p-2.5 font-bold text-slate-600">{art.type}</td>
                        <td className="p-2.5 font-mono text-blue-700 select-all max-w-xs truncate">{art.value}</td>
                        <td className="p-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              art.reputation === 'MALICIOUS'
                                ? 'bg-red-500/20 text-red-600 border border-red-500/40'
                                : art.reputation === 'SUSPICIOUS'
                                ? 'bg-amber-500/20 text-amber-600 border border-amber-500/40'
                                : 'bg-slate-700 text-slate-700'
                            }`}
                          >
                            {art.reputation}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-600">{art.threatIntelSource || 'SentinelSOC DB'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Raw Security Payload Logs */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider">
                Raw SIEM & EDR Log Telemetry
              </h3>

              <div className="space-y-3">
                {incident.logs.map((log) => (
                  <div key={log.id} className="bg-white rounded-lg p-3 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-blue-600 font-bold">{log.source}</span>
                      <span className="text-slate-600">{log.eventType}</span>
                    </div>

                    <pre className="bg-slate-50 p-3 rounded-md text-[11px] font-mono text-emerald-600 overflow-x-auto border border-slate-200">
                      {JSON.stringify(log.rawPayload, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MITRE ATT&CK FRAMEWORK */}
        {activeTab === 'MITRE' && (
          <div className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider">
                  MITRE ATT&CK Taxonomy Mapping
                </h3>
                <a
                  href="https://attack.mitre.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] font-mono text-blue-600 hover:underline flex items-center gap-1"
                >
                  MITRE Framework <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {!incident.aiTriage?.mitreMappings || incident.aiTriage.mitreMappings.length === 0 ? (
                <div className="text-center py-8 text-xs font-mono text-slate-500">
                  Run AI Investigation to generate deep MITRE ATT&CK technique alignment.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {incident.aiTriage.mitreMappings.map((technique, idx) => (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-200">
                          {technique.tactic}
                        </span>
                        <span className="font-mono text-xs font-bold text-red-600">{technique.techniqueId}</span>
                      </div>
                      <h4 className="text-xs font-mono font-bold text-slate-900">{technique.techniqueName}</h4>
                      <p className="text-xs font-sans text-slate-700">{technique.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: AUTOMATED PLAYBOOK EXECUTION */}
        {activeTab === 'PLAYBOOK' && (
          <div className="space-y-4">
            {!incident.playbook ? (
              <div className="text-center py-12 text-slate-500 text-xs font-mono">
                No playbook attached to this incident.
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="border-b border-slate-200 pb-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-mono font-bold text-slate-900 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-600" />
                      {incident.playbook.title}
                    </h3>
                    <span className="text-[10px] font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      ID: {incident.playbook.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-sans">{incident.playbook.description}</p>
                </div>

                {/* Playbook Steps */}
                <div className="space-y-3">
                  {incident.playbook.steps.map((step, index) => (
                    <div
                      key={step.id}
                      className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-mono text-[11px] font-bold flex items-center justify-center">
                            {index + 1}
                          </span>
                          <h4 className="text-xs font-mono font-bold text-slate-800">{step.title}</h4>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                              step.status === 'SUCCESS'
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {step.status}
                          </span>
                        </div>

                        <div className="bg-slate-50 p-2 rounded text-[11px] font-mono text-blue-700 border border-slate-200">
                          {step.command}
                        </div>

                        {step.resultMessage && (
                          <div className="text-[11px] font-mono text-emerald-600 pt-1">
                            {step.resultMessage}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0">
                        {step.status === 'SUCCESS' ? (
                          <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-600">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Executed</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => onExecutePlaybookStep(incident.id, step.id)}
                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-mono text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Execute Action</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: GEMINI AI COPILOT CHAT */}
        {activeTab === 'COPILOT' && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col h-[580px] space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-purple-400" />
                <h3 className="text-xs font-mono font-bold text-slate-900 uppercase">
                  Gemini Security Analyst Copilot
                </h3>
              </div>
              <span className="text-[10px] font-mono text-purple-400">Context Connected</span>
            </div>

            {/* Quick Prompts */}
            <div className="flex gap-2 overflow-x-auto pb-1 text-[11px] font-mono">
              <button
                onClick={() => handleSendCopilotMessage('Write a YARA rule to detect this attack payload')}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded shrink-0"
              >
                + YARA Rule Generation
              </button>
              <button
                onClick={() => handleSendCopilotMessage('Generate Splunk SPL query to hunt for this IP & PowerShell command')}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded shrink-0"
              >
                + Splunk SPL Query
              </button>
              <button
                onClick={() => handleSendCopilotMessage('How do I isolate and disinfect this Windows endpoint manually?')}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded shrink-0"
              >
                + Endpoint Remediation Guide
              </button>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-slate-50 rounded-xl border border-slate-200">
              {copilotMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl max-w-2xl text-xs ${
                    msg.sender === 'USER'
                      ? 'ml-auto bg-blue-600 border border-blue-700 text-white'
                      : 'mr-auto bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-600 mb-1">
                    <span>{msg.sender === 'USER' ? 'You (Analyst)' : 'Gemini AI Copilot'}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <div className="whitespace-pre-wrap font-mono leading-relaxed">{msg.text}</div>
                </div>
              ))}
              {isCopilotLoading && (
                <div className="text-xs font-mono text-slate-600 animate-pulse p-2">
                  Gemini Copilot is evaluating threat telemetry...
                </div>
              )}
            </div>

            {/* Message Input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask Gemini AI for threat context, YARA rules, or incident response guidance..."
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendCopilotMessage()}
                className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-300"
              />
              <button
                onClick={() => handleSendCopilotMessage()}
                disabled={isCopilotLoading}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 7: DISCORD NOTIFICATIONS & WEBHOOK PREVIEW */}
        {activeTab === 'NOTIFICATIONS' && (
          <div className="space-y-5">
            {/* Delivery Metadata Header */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono uppercase text-slate-500">n8n Discord Delivery Status:</span>
                  <span
                    className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-xs font-bold uppercase border ${
                      matchedNotification.discordStatus === 'DELIVERED' || matchedNotification.discordStatus === 'SENT'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : matchedNotification.discordStatus === 'FAILED'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{matchedNotification.discordStatus}</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  Delivery Timestamp: <span className="text-slate-800 font-medium">{new Date(matchedNotification.timestamp).toLocaleString()}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRetryClick}
                  disabled={isRetrying}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition disabled:opacity-50 shadow-sm"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
                  <span>{isRetrying ? 'Retrying Delivery...' : 'Retry Notification'}</span>
                </button>

                {matchedNotification.reportLink && (
                  <a
                    href={matchedNotification.reportLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition shadow-xs"
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>PDF Report</span>
                  </a>
                )}

                {matchedNotification.googleDriveLink && (
                  <a
                    href={matchedNotification.googleDriveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition shadow-xs"
                  >
                    <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Google Drive Link</span>
                  </a>
                )}
              </div>
            </div>

            {/* Discord Embed Live Preview Box */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-600" /> Discord Notification Embed Preview
              </h4>

              <div className="bg-[#313338] text-slate-200 p-5 rounded-xl border border-slate-700 shadow-xl max-w-2xl font-sans space-y-3">
                {/* Bot Author Header */}
                <div className="flex items-center space-x-2 text-xs text-slate-400">
                  <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] font-bold">
                    SOC
                  </div>
                  <span className="font-semibold text-white text-xs">SentinelSOC Alert Bot</span>
                  <span className="bg-[#5865F2] text-white text-[9px] px-1 py-0.2 rounded font-bold uppercase">BOT</span>
                  <span className="text-[10px] text-slate-400">{new Date(matchedNotification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {/* Main Discord Embed Card */}
                <div className={`bg-[#2b2d31] p-4 rounded border-l-4 ${
                  incident.severity === 'CRITICAL' ? 'border-red-500' :
                  incident.severity === 'HIGH' ? 'border-amber-500' :
                  'border-blue-500'
                } space-y-3`}>
                  {/* Embed Title */}
                  <h5 className="font-bold text-sm text-white flex items-center gap-2">
                    <span>🚨 [ALERT] Incident {incident.id}: {incident.title}</span>
                  </h5>

                  {/* Embed Grid Fields */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold text-[10px] uppercase block">Severity</span>
                      <span className={`font-bold ${incident.severity === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'}`}>
                        {incident.severity}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold text-[10px] uppercase block">Risk Score</span>
                      <span className="text-white font-mono font-bold">
                        {incident.aiTriage?.severityScore || matchedNotification.riskScore}/100
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold text-[10px] uppercase block">Target / Asset</span>
                      <span className="text-blue-400 font-mono font-semibold">
                        {matchedNotification.target}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold text-[10px] uppercase block">Assigned Analyst</span>
                      <span className="text-slate-200">
                        {incident.assignee || 'Unassigned'}
                      </span>
                    </div>
                  </div>

                  {/* Executive Summary */}
                  <div className="text-xs text-slate-300 bg-[#1e1f22] p-3 rounded border border-slate-800 font-mono leading-relaxed">
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase mb-1">Executive Summary</span>
                    {matchedNotification.executiveSummary || incident.description}
                  </div>

                  {/* Report Links Field */}
                  <div className="pt-2 border-t border-slate-700/60 flex items-center space-x-4 text-xs font-mono">
                    <a href={matchedNotification.reportLink} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                      <FileText className="w-3 h-3" /> View Incident PDF Report
                    </a>
                    {matchedNotification.googleDriveLink && (
                      <a href={matchedNotification.googleDriveLink} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline flex items-center gap-1">
                        <HardDrive className="w-3 h-3" /> Google Drive Link
                      </a>
                    )}
                  </div>

                  {/* Embed Footer */}
                  <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-800 flex items-center justify-between font-mono">
                    <span>SentinelSOC SOAR Engine v2.4 • Incident Response Automation</span>
                    <span>ID: {incident.id}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Analyst Note / Audit Footbar */}
      <div className="p-3 border-t border-slate-200 bg-slate-50">
        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            type="text"
            placeholder="Add analyst investigation note to audit timeline..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-800 placeholder-slate-500 focus:outline-none focus:border-blue-300"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono rounded-lg transition"
          >
            Add Note
          </button>
        </form>
      </div>
    </div>
  );
};
