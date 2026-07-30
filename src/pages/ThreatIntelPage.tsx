import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentService } from '../services/incidentService';
import { threatIntelService, ThreatIntelResult } from '../services/threatIntelService';
import { SecurityIncident } from '../types/soc';
import { useNotification } from '../contexts/NotificationContext';
import {
  Search,
  Shield,
  Globe,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Clock,
  Terminal,
  Activity,
  Fingerprint,
  ArrowRight,
  RefreshCw,
  Database,
  Layers,
  AlertCircle
} from 'lucide-react';

export const ThreatIntelPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useNotification();

  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIncident, setSelectedIncident] = useState<SecurityIncident | null>(null);
  const [lookupResult, setLookupResult] = useState<ThreatIntelResult | null>(null);
  const [searching, setSearching] = useState(false);

  const NO_DATA = "No provider data available.";

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await incidentService.getIncidents();
      const list = Array.isArray(res?.data) ? res.data : [];
      setIncidents(list);
      if (list.length > 0 && !selectedIncident) {
        setSelectedIncident(list[0]);
      }
    } catch (err: any) {
      console.error('Failed to load incident history for threat intel:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSelectHistoryItem = (inc: SecurityIncident) => {
    setSelectedIncident(inc);
    setLookupResult(null);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    // Check if query matches any existing stored callback results/incidents
    const match = incidents.find((inc) => {
      const t = inc.threatIntel?.target || inc.artifacts?.[0]?.value || inc.affectedAsset?.hostname || inc.id;
      return t?.toLowerCase().includes(query.toLowerCase()) || inc.id?.toLowerCase().includes(query.toLowerCase());
    });

    if (match) {
      setSelectedIncident(match);
      setLookupResult(null);
      addToast('INFO', 'Stored Record Loaded', `Loaded stored callback results for ${query}`);
      return;
    }

    // Otherwise, perform direct threat feed lookup without running attack/investigation simulation
    setSearching(true);
    try {
      const res = await threatIntelService.lookupIOC(query);
      setLookupResult(res);
      setSelectedIncident(null);
      addToast('SUCCESS', 'Threat Intel Feed Result', `Lookup completed for ${query}`);
    } catch (err: any) {
      addToast('ERROR', 'Lookup Error', err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleDownloadJson = (data: any) => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `threat_intel_${data.id || data.query || 'export'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('SUCCESS', 'JSON Exported', 'Threat intelligence record exported to JSON file.');
  };

  const handleDownloadPdf = (reportUrl?: string) => {
    window.open(reportUrl || '/api/reports/export/pdf', '_blank');
  };

  // Determine active view data
  const isStoredRecord = !!selectedIncident;

  const currentTarget = selectedIncident
    ? (selectedIncident.threatIntel?.target || selectedIncident.artifacts?.[0]?.value || selectedIncident.affectedAsset?.hostname || 'N/A')
    : (lookupResult?.query || searchQuery || 'N/A');

  const currentType = selectedIncident
    ? (selectedIncident.threatIntel?.targetType || selectedIncident.artifacts?.[0]?.type || 'IP')
    : (lookupResult?.type || 'IP');

  const currentVerdict = selectedIncident
    ? (selectedIncident.threatIntel?.verdict || (selectedIncident.severity === 'CRITICAL' || selectedIncident.severity === 'HIGH' ? 'MALICIOUS' : 'SUSPICIOUS'))
    : (lookupResult?.verdict || 'UNKNOWN');

  const currentRiskScore = selectedIncident
    ? (selectedIncident.aiTriage?.severityScore ?? selectedIncident.threatIntel?.riskScore ?? (selectedIncident.severity === 'CRITICAL' ? 88 : 45))
    : (lookupResult?.reputationScore ?? 0);

  const execSummary = selectedIncident
    ? (selectedIncident.aiTriage?.summary || selectedIncident.description || NO_DATA)
    : (lookupResult ? `Threat Intelligence lookup result for ${lookupResult.query}. Reputation score: ${lookupResult.reputationScore}/100. Provider verdict: ${lookupResult.verdict}.` : NO_DATA);

  // Feeds extraction
  const feeds = selectedIncident?.threatIntel?.evidenceFeeds || selectedIncident?.rawEvidence?.threat_intel_results || {};

  const vtData = feeds.virustotal || feeds.vt || (selectedIncident?.threatIntel?.virustotalPositives !== undefined ? {
    positives: selectedIncident.threatIntel.virustotalPositives,
    total: selectedIncident.threatIntel.virustotalTotal || 72,
    verdict: selectedIncident.threatIntel.verdict
  } : (lookupResult ? { positives: lookupResult.virustotalPositives ?? 0, total: lookupResult.virustotalTotal ?? 72, verdict: lookupResult.verdict } : null));

  const otxData = feeds.alienvault || feeds.otx || (selectedIncident?.threatIntel?.otxPulseCount !== undefined ? {
    pulses: selectedIncident.threatIntel.otxPulseCount
  } : (lookupResult ? { pulses: lookupResult.otxPulseCount ?? 0 } : null));

  const whoisData = feeds.whois || null;
  const dnsData = feeds.dns || null;
  const urlscanData = feeds.urlscan || null;
  const shodanData = feeds.shodan || null;
  const censysData = feeds.censys || null;

  const artifactsList = selectedIncident?.artifacts || [];
  const timelineList = selectedIncident?.timeline || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Console Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            Threat Intelligence Console
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Read-only examination of stored callback results, multi-source feeds, and threat telemetry
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium rounded-md shadow-sm flex items-center space-x-1.5 self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Stored Feeds</span>
        </button>
      </div>

      {/* Search Bar & Stored History Selector */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search target IP, domain, URL, or incident ticket ID..."
              className="w-full bg-slate-50 border border-slate-200 rounded-md pl-10 pr-4 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-300 shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-6 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {searching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Search Records</span>
          </button>
        </form>

        {/* Stored History Target Chips */}
        {incidents.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">
              Stored Callback Results History (Click to view without rerunning investigation):
            </span>
            <div className="flex flex-wrap gap-2">
              {incidents.map((inc) => {
                const targetVal = inc.threatIntel?.target || inc.artifacts?.[0]?.value || inc.affectedAsset?.hostname || inc.id;
                const isSelected = selectedIncident?.id === inc.id;
                return (
                  <button
                    key={inc.id}
                    onClick={() => handleSelectHistoryItem(inc)}
                    className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center space-x-2 border ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{targetVal}</span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                      inc.severity === 'CRITICAL' ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-800'
                    }`}>
                      {inc.severity || 'STORED'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Console Target Overview Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <span className="text-xs text-slate-500 uppercase font-semibold">Queried Target</span>
              <span className="text-lg font-bold font-mono text-slate-900">{currentTarget}</span>
              <span className="text-xs px-2.5 py-0.5 rounded font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                {currentType}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Source: <span className="font-semibold text-slate-800">{isStoredRecord ? selectedIncident?.sourceSystem || 'Stored Pipeline Callback' : 'External Feed Query'}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded flex items-center space-x-3">
              <div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Verdict</span>
                <span className={`text-xs font-bold uppercase ${
                  currentVerdict === 'MALICIOUS' ? 'text-rose-600' : currentVerdict === 'SUSPICIOUS' ? 'text-amber-600' : 'text-slate-800'
                }`}>
                  {currentVerdict}
                </span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Risk Score</span>
                <span className="text-xs font-bold font-mono text-slate-900">{currentRiskScore} / 100</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleDownloadJson(selectedIncident || lookupResult || { target: currentTarget })}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium rounded-md shadow-sm flex items-center space-x-1.5"
                title="Download JSON"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JSON</span>
              </button>

              <button
                onClick={() => handleDownloadPdf(selectedIncident?.reportUrl)}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium rounded-md shadow-sm flex items-center space-x-1.5"
                title="Download PDF"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>Download PDF</span>
              </button>

              {selectedIncident && (
                <button
                  onClick={() => navigate(`/incidents/${selectedIncident.id}`)}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-md shadow-sm flex items-center space-x-1.5"
                >
                  <span>Open Incident</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* AI Summary Card */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Summary</h3>
          <p className="text-xs text-slate-800 leading-relaxed bg-slate-50 p-3.5 rounded border border-slate-200 font-sans">
            {execSummary}
          </p>
        </div>
      </div>

      {/* 7 Provider Feeds / Evidence Sources */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
          Threat Intelligence Provider Feeds
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. VirusTotal */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">VirusTotal</span>
              <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">VT Engine</span>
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

          {/* 2. AlienVault */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">AlienVault</span>
              <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">OTX Feed</span>
            </div>
            {otxData ? (
              <div className="text-xs text-slate-700 space-y-1 font-mono">
                <div>Threat Pulses: <span className="font-semibold text-slate-900">{otxData.pulses ?? otxData.otxPulseCount ?? 0}</span></div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>

          {/* 3. WHOIS */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">WHOIS</span>
              <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">Registrar</span>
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

          {/* 4. DNS */}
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

          {/* 5. URLScan */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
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

          {/* 6. Shodan */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Shodan</span>
              <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">Ports & Host</span>
            </div>
            {shodanData ? (
              <div className="text-xs text-slate-700 space-y-1 font-mono">
                <div>Open Ports: <span className="font-semibold text-slate-900">{JSON.stringify(shodanData.openPorts || shodanData.ports || [])}</span></div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>

          {/* 7. Censys */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 md:col-span-2 lg:col-span-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Censys</span>
              <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border text-slate-600">TLS Fingerprint</span>
            </div>
            {censysData ? (
              <div className="text-xs text-slate-700 space-y-1 font-mono">
                <div>Protocol: <span className="font-semibold text-slate-900">{censysData.protocol || 'HTTPS / TLS 1.3'}</span></div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
            )}
          </div>
        </div>
      </div>

      {/* Evidence Cards */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
          Evidence Cards
        </h3>
        {artifactsList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {artifactsList.map((art) => (
              <div key={art.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{art.type}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    art.reputation === 'MALICIOUS' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {art.reputation}
                  </span>
                </div>
                <p className="font-bold text-blue-600 break-all">{art.value}</p>
                <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200 flex justify-between">
                  <span>Source: {art.threatIntelSource || 'Verified Feeds'}</span>
                  <span>{art.firstSeen ? new Date(art.firstSeen).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">{NO_DATA}</p>
        )}
      </div>

      {/* Timeline */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
          Target Timeline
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
    </div>
  );
};
