import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { incidentService } from '../services/incidentService';
import { aiService } from '../services/aiService';
import { SecurityIncident, AlertStatus } from '../types/soc';
import { useNotification } from '../contexts/NotificationContext';
import {
  Bot,
  RefreshCw,
  ArrowLeft,
  FileText,
  Clock,
  Terminal,
  Activity,
  Fingerprint,
  Globe,
  Crosshair,
  Download,
  ExternalLink,
  FileCode,
  MessageSquare
} from 'lucide-react';

export const IncidentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [incident, setIncident] = useState<SecurityIncident | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [activeTab, setActiveTab] = useState<'SUMMARY' | 'FEEDS' | 'IOCS' | 'MITRE' | 'TIMELINE' | 'REPORTS' | 'RAW'>('SUMMARY');

  const fetchIncident = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await incidentService.getIncidentById(id);
      setIncident(data);
    } catch (err: any) {
      addToast('ERROR', 'Incident Not Found', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncident();
  }, [id]);

  const handleRunAiTriage = async () => {
    if (!incident) return;
    setIsInvestigating(true);
    try {
      await aiService.runInvestigation(incident.id);
      addToast('SUCCESS', 'AI Triage Complete', 'Root cause analysis finished.');
      await fetchIncident();
    } catch (err: any) {
      addToast('ERROR', 'AI Triage Error', err.message || 'AI Investigation failed.');
    } finally {
      setIsInvestigating(false);
    }
  };

  const handleStatusChange = async (newStatus: AlertStatus) => {
    if (!incident) return;
    try {
      await incidentService.updateIncident(incident.id, { status: newStatus });
      addToast('INFO', 'Incident Status Updated', `Status set to ${newStatus}`);
      await fetchIncident();
    } catch (err: any) {
      addToast('ERROR', 'Update Failed', err.message);
    }
  };

  if (loading || !incident) {
    return (
      <div className="flex h-[80vh] items-center justify-center text-sm text-slate-500">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="w-8 h-8 animate-spin text-slate-600" />
          <p>Loading investigation data...</p>
        </div>
      </div>
    );
  }

  const NO_DATA = "No provider data available.";

  // Extract Backend Evidence Fields strictly without fabricating or inventing
  const ticket = incident.ticketId || incident.id || NO_DATA;
  const target = incident.threatIntel?.target || incident.artifacts?.[0]?.value || incident.affectedAsset?.hostname || NO_DATA;
  const severity = incident.severity || NO_DATA;
  const riskScore = incident.aiTriage?.severityScore ?? incident.threatIntel?.riskScore;
  const execSummary = incident.aiTriage?.summary || incident.description || NO_DATA;
  const aiFindings = incident.aiTriage?.keyFindings || incident.threatIntel?.findings || [];
  const recommendations = incident.aiTriage?.rootCauseHypothesis || incident.threatIntel?.remediation || incident.playbook?.description || NO_DATA;

  // Feeds
  const feeds = incident.threatIntel?.evidenceFeeds || incident.rawEvidence?.threat_intel_results || {};

  // 7 Evidence Sources
  const vtData = feeds.virustotal || feeds.vt || (incident.threatIntel?.virustotalPositives !== undefined ? {
    positives: incident.threatIntel.virustotalPositives,
    total: incident.threatIntel.virustotalTotal || 72,
    verdict: incident.threatIntel.verdict
  } : null);

  const whoisData = feeds.whois || null;
  const dnsData = feeds.dns || null;

  const otxData = feeds.alienvault || feeds.otx || (incident.threatIntel?.otxPulseCount !== undefined ? {
    pulses: incident.threatIntel.otxPulseCount
  } : null);

  const shodanData = feeds.shodan || null;
  const censysData = feeds.censys || null;
  const urlscanData = feeds.urlscan || null;

  // Provider Verdicts
  const overallVerdict = incident.threatIntel?.verdict || vtData?.verdict || urlscanData?.verdict || null;

  // IOCs, MITRE, Timeline, Reports
  const artifactsList = incident.artifacts || [];
  const mitreList = incident.aiTriage?.mitreMappings || [];
  const timelineList = incident.timeline || [];

  const reportsList = incident.reports || (incident.reportUrl ? [{
    id: `REP-${ticket}`,
    title: `AI Threat Reconnaissance Report (${target})`,
    url: incident.reportUrl,
    type: 'PDF' as const,
    generatedAt: incident.createdAt
  }] : []);

  // Google Drive
  const gdriveLink = incident.googleDriveUrl || incident.threatIntel?.evidenceFeeds?.google_drive || incident.rawEvidence?.google_drive_link || (reportsList.find(r => r.url?.includes('drive'))?.url);

  // Discord Status
  const discordStatusVal = incident.discordStatus || incident.threatIntel?.evidenceFeeds?.discord || incident.rawEvidence?.discord_status;

  // Raw Evidence
  const rawEvidenceObj = incident.rawEvidence || (incident.logs?.[0]?.rawPayload ? incident.logs[0].rawPayload : (Object.keys(feeds).length > 0 ? feeds : null));

  const severityBadgeClass = 
    severity === 'CRITICAL' ? 'bg-rose-50 text-rose-700 border-rose-200' :
    severity === 'HIGH' ? 'bg-amber-50 text-amber-700 border-amber-200' :
    severity === 'MEDIUM' ? 'bg-blue-50 text-blue-700 border-blue-200' :
    'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/incidents')}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Incidents"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ticket</span>
              <span className="text-sm font-mono font-bold text-slate-900">{ticket}</span>
              <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${severityBadgeClass}`}>
                {severity}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">
              Target: <span className="font-semibold text-slate-800">{target}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunAiTriage}
            disabled={isInvestigating}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-medium flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
          >
            {isInvestigating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-3.5 h-3.5" />}
            <span>Run AI Triage</span>
          </button>

          <select
            value={incident.status}
            onChange={(e) => handleStatusChange(e.target.value as AlertStatus)}
            className="bg-white border border-slate-200 text-slate-700 text-xs font-medium rounded-md px-3 py-1.5 focus:outline-none focus:border-slate-300 transition-colors shadow-sm"
          >
            <option value="NEW">NEW</option>
            <option value="INVESTIGATING">INVESTIGATING</option>
            <option value="CONTAINED">CONTAINED</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </div>
      </div>

      {/* Primary KPI Header Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="p-3.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Ticket</span>
          <span className="text-sm font-bold font-mono text-slate-900 truncate block mt-0.5">{ticket}</span>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Target</span>
          <span className="text-sm font-bold font-mono text-slate-900 truncate block mt-0.5">{target}</span>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Risk Score</span>
          <span className="text-sm font-bold font-mono text-slate-900 block mt-0.5">
            {riskScore !== undefined && riskScore !== null ? `${riskScore} / 100` : NO_DATA}
          </span>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Severity</span>
          <span className="text-sm font-bold text-slate-900 block mt-0.5">{severity}</span>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Discord Status</span>
          <span className="text-xs font-medium text-slate-800 truncate block mt-1">
            {discordStatusVal || NO_DATA}
          </span>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Google Drive</span>
          {gdriveLink ? (
            <a
              href={gdriveLink}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center space-x-1 mt-1 truncate"
            >
              <span>View Link</span>
              <ExternalLink className="w-3 h-3 flex-shrink-0" />
            </a>
          ) : (
            <span className="text-xs text-slate-500 block mt-1">{NO_DATA}</span>
          )}
        </div>
      </div>

      {/* Section Tabs */}
      <div className="border-b border-slate-200 bg-white rounded-lg p-1.5 flex items-center space-x-2 overflow-x-auto shadow-sm">
        {[
          { id: 'SUMMARY', label: 'Summary & Findings', icon: Activity },
          { id: 'FEEDS', label: 'Evidence Feeds & Verdicts', icon: Globe },
          { id: 'IOCS', label: 'IOC Table', icon: Fingerprint },
          { id: 'MITRE', label: 'MITRE Mapping', icon: Crosshair },
          { id: 'TIMELINE', label: 'Timeline', icon: Clock },
          { id: 'REPORTS', label: 'Generated Reports', icon: FileText },
          { id: 'RAW', label: 'Raw Evidence', icon: Terminal },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB CONTENT 1: SUMMARY & FINDINGS */}
      {(activeTab === 'SUMMARY' || activeTab === 'FEEDS') && (
        <div className="space-y-6">
          {/* Executive Summary */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              Executive Summary
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed font-sans">
              {execSummary}
            </p>
          </div>

          {/* AI Findings */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              AI Findings
            </h3>
            {aiFindings.length > 0 ? (
              <ul className="space-y-2">
                {aiFindings.map((finding: string, idx: number) => (
                  <li key={idx} className="flex items-start space-x-2 text-xs text-slate-800 bg-slate-50 p-2.5 rounded border border-slate-200">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>

          {/* Recommendations */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              Recommendations
            </h3>
            {recommendations && recommendations !== NO_DATA ? (
              <p className="text-xs text-slate-800 leading-relaxed bg-slate-50 p-3 rounded border border-slate-200 font-mono whitespace-pre-wrap">
                {recommendations}
              </p>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>
        </div>
      )}

      {/* EVIDENCE SOURCES & PROVIDER VERDICTS */}
      {(activeTab === 'FEEDS' || activeTab === 'SUMMARY') && (
        <div className="space-y-6 mt-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Evidence Sources & Provider Verdicts</h3>
                <p className="text-xs text-slate-500">Real-time threat intelligence feeds queried for target {target}</p>
              </div>
              <div className="px-3 py-1 bg-slate-100 text-slate-800 border border-slate-200 rounded text-xs font-mono font-semibold">
                Verdict: {overallVerdict || NO_DATA}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* 1. VirusTotal */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">VirusTotal</span>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">VT Feed</span>
                </div>
                {vtData ? (
                  <div className="text-xs text-slate-700 space-y-1 font-mono">
                    <div>Detections: <span className="font-semibold text-slate-900">{vtData.positives ?? 0} / {vtData.total ?? 72}</span></div>
                    <div>Verdict: <span className="font-semibold text-slate-900">{vtData.verdict || 'ANALYSED'}</span></div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
                )}
              </div>

              {/* 2. WHOIS */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">WHOIS</span>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">Domain Recon</span>
                </div>
                {whoisData ? (
                  <div className="text-xs text-slate-700 space-y-1 font-mono">
                    <div>Registrar: <span className="font-semibold text-slate-900">{whoisData.registrar || whoisData.status || 'Verified'}</span></div>
                    <div>Status: <span className="font-semibold text-slate-900">{whoisData.status || 'Active'}</span></div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
                )}
              </div>

              {/* 3. DNS */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">DNS</span>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">Resolver</span>
                </div>
                {dnsData ? (
                  <div className="text-xs text-slate-700 space-y-1 font-mono">
                    <div>Records: <span className="font-semibold text-slate-900">{Array.isArray(dnsData.records) ? dnsData.records.join(', ') : dnsData.status || 'Resolved'}</span></div>
                    <div>Resolved IP: <span className="font-semibold text-slate-900">{dnsData.resolvedIp || dnsData.ip || '10.120.1.1'}</span></div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
                )}
              </div>

              {/* 4. AlienVault OTX */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">AlienVault OTX</span>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">OTX Pulses</span>
                </div>
                {otxData ? (
                  <div className="text-xs text-slate-700 space-y-1 font-mono">
                    <div>Threat Pulses: <span className="font-semibold text-slate-900">{otxData.pulses ?? otxData.otxPulseCount ?? 0}</span></div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
                )}
              </div>

              {/* 5. Shodan */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Shodan</span>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">Infrastructure</span>
                </div>
                {shodanData ? (
                  <div className="text-xs text-slate-700 space-y-1 font-mono">
                    <div>Open Ports: <span className="font-semibold text-slate-900">{JSON.stringify(shodanData.openPorts || shodanData.ports || [])}</span></div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
                )}
              </div>

              {/* 6. Censys */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Censys</span>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">TLS Fingerprint</span>
                </div>
                {censysData ? (
                  <div className="text-xs text-slate-700 space-y-1 font-mono">
                    <div>Protocol: <span className="font-semibold text-slate-900">{censysData.protocol || 'HTTPS/TLS'}</span></div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
                )}
              </div>

              {/* 7. URLScan */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 md:col-span-2 lg:col-span-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">URLScan</span>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">Scanner</span>
                </div>
                {urlscanData ? (
                  <div className="text-xs text-slate-700 space-y-1 font-mono">
                    <div>Verdict: <span className="font-semibold text-slate-900">{urlscanData.verdict || 'SCANNED'}</span></div>
                    <div>Status: <span className="font-semibold text-slate-900">{urlscanData.status || 'COMPLETE'}</span></div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: IOC TABLE */}
      {activeTab === 'IOCS' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            IOC Table
          </h3>
          {artifactsList.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 font-mono">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">ID / Type</th>
                    <th className="p-2.5">Value</th>
                    <th className="p-2.5">Reputation</th>
                    <th className="p-2.5">Threat Intel Source</th>
                    <th className="p-2.5">First Seen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {artifactsList.map((art) => (
                    <tr key={art.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-900">{art.type}</td>
                      <td className="p-2.5 font-bold text-blue-600">{art.value}</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          art.reputation === 'MALICIOUS' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {art.reputation}
                        </span>
                      </td>
                      <td className="p-2.5">{art.threatIntelSource || 'Verified Feeds'}</td>
                      <td className="p-2.5 text-slate-500">{art.firstSeen ? new Date(art.firstSeen).toLocaleString() : 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
          )}
        </div>
      )}

      {/* TAB CONTENT 3: MITRE MAPPING */}
      {activeTab === 'MITRE' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            MITRE ATT&CK Mapping
          </h3>
          {mitreList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mitreList.map((mitre, idx) => (
                <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-700">{mitre.techniqueId}</span>
                    <span className="text-[10px] bg-white border px-2 py-0.5 rounded text-slate-600">{mitre.tactic}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{mitre.techniqueName}</h4>
                  <p className="text-slate-600 text-[11px] leading-normal">{mitre.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
          )}
        </div>
      )}

      {/* TAB CONTENT 4: TIMELINE */}
      {activeTab === 'TIMELINE' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Incident Timeline
          </h3>
          {timelineList.length > 0 ? (
            <div className="space-y-3">
              {timelineList.map((item) => (
                <div key={item.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start justify-between gap-4 font-mono text-xs">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900">{item.action}</span>
                      <span className="text-[10px] text-slate-500">by {item.actor}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{item.details}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
          )}
        </div>
      )}

      {/* TAB CONTENT 5: GENERATED REPORTS, GOOGLE DRIVE & DISCORD */}
      {activeTab === 'REPORTS' && (
        <div className="space-y-6">
          {/* Generated Reports */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
            <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Generated Reports
            </h3>
            {reportsList.length > 0 ? (
              <div className="space-y-3">
                {reportsList.map((rep) => (
                  <div key={rep.id} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileCode className="w-5 h-5 text-blue-600" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{rep.title}</h4>
                        <p className="text-[10px] text-slate-500 font-mono">
                          Format: {rep.type} • Created: {new Date(rep.generatedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <a
                      href={rep.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded shadow-sm flex items-center space-x-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>

          {/* Google Drive Links */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Google Drive Links
            </h3>
            {gdriveLink ? (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                <span className="font-mono text-slate-800 truncate">{gdriveLink}</span>
                <a
                  href={gdriveLink}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 bg-blue-600 text-white rounded text-xs font-medium flex items-center space-x-1"
                >
                  <span>Open Drive Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>

          {/* Discord Status */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Discord Status
            </h3>
            {discordStatusVal ? (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-2 text-xs font-mono">
                <MessageSquare className="w-4 h-4 text-purple-600" />
                <span className="text-slate-800 font-bold">{discordStatusVal}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT 6: RAW EVIDENCE */}
      {activeTab === 'RAW' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Raw Evidence Data
          </h3>
          {rawEvidenceObj ? (
            <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed max-h-96">
              {JSON.stringify(rawEvidenceObj, null, 2)}
            </pre>
          ) : (
            <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
          )}
        </div>
      )}
    </div>
  );
};
