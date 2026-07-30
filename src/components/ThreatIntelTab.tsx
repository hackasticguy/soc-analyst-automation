import React, { useState, useEffect } from 'react';
import { SecurityIncident, ThreatIntelScan } from '../types/soc';
import { 
  Globe, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  RefreshCw, 
  Server, 
  ExternalLink, 
  FileText, 
  XCircle,
  Shield,
  Database,
  HardDrive
} from 'lucide-react';
import axios from 'axios';

interface Props {
  incident: SecurityIncident;
}

export default function ThreatIntelTab({ incident }: Props) {
  const [scans, setScans] = useState<ThreatIntelScan[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScans = async () => {
    try {
      const res = await axios.get(`/api/incidents/${incident.id}/threat-intel`);
      if (res.data && res.data.data) {
        setScans(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching threat intel scans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
    // Poll every 3 seconds for active updates
    const interval = setInterval(fetchScans, 3000);
    return () => clearInterval(interval);
  }, [incident.id]);

  const handleRetry = async (scanId: string) => {
    try {
      await axios.post(`/api/threat-intel/${scanId}/retry`);
      fetchScans();
    } catch (err) {
      console.error('Error retrying scan:', err);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'FAILED': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'RUNNING': return <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />;
      default: return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const formatSourceDetails = (sourceKey: string, data: any) => {
    if (!data) return <span className="text-slate-400 text-xs">No data</span>;

    if (typeof data === 'string' || typeof data === 'number' || typeof data === 'boolean') {
      return <span className="text-xs font-mono text-slate-700">{String(data)}</span>;
    }

    if (Array.isArray(data)) {
      return (
        <div className="flex flex-wrap gap-1 mt-1">
          {data.map((item, idx) => (
            <span key={idx} className="text-[10px] bg-slate-100 text-slate-700 font-mono px-1.5 py-0.5 rounded border border-slate-200">
              {typeof item === 'object' ? JSON.stringify(item) : String(item)}
            </span>
          ))}
        </div>
      );
    }

    // Custom formatting for common threat intel providers
    const keyLower = sourceKey.toLowerCase();

    if (keyLower.includes('virustotal') || keyLower === 'vt') {
      const positives = data.positives ?? data.malicious ?? data.score ?? 'N/A';
      const total = data.total ?? data.scanned ?? 72;
      const verdict = data.verdict || (Number(positives) > 0 ? 'MALICIOUS' : 'CLEAN');
      return (
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Detections:</span>
            <span className={`font-bold font-mono ${Number(positives) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {positives} / {total}
            </span>
          </div>
          {verdict && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Verdict:</span>
              <span className="font-semibold text-slate-800">{verdict}</span>
            </div>
          )}
        </div>
      );
    }

    if (keyLower.includes('whois')) {
      return (
        <div className="space-y-1 text-xs">
          {data.registrar && <div><span className="text-slate-500">Registrar: </span><span className="font-medium text-slate-800">{data.registrar}</span></div>}
          {data.status && <div><span className="text-slate-500">Status: </span><span className="font-medium text-slate-800">{data.status}</span></div>}
          {data.createdDate && <div><span className="text-slate-500">Created: </span><span className="font-mono text-slate-600">{data.createdDate}</span></div>}
          {data.country && <div><span className="text-slate-500">Country: </span><span className="font-medium text-slate-800">{data.country}</span></div>}
          {!data.registrar && !data.status && <span className="font-mono text-slate-700 text-xs">{JSON.stringify(data)}</span>}
        </div>
      );
    }

    if (keyLower.includes('shodan') || keyLower.includes('censys')) {
      const ports = data.ports || data.open_ports;
      const vulns = data.vulns || data.vulnerabilities;
      return (
        <div className="space-y-1 text-xs">
          {data.status && <div><span className="text-slate-500">Status: </span><span className="font-medium text-slate-800">{data.status}</span></div>}
          {ports && (
            <div>
              <span className="text-slate-500">Ports: </span>
              <span className="font-mono text-slate-700">{Array.isArray(ports) ? ports.join(', ') : ports}</span>
            </div>
          )}
          {vulns && Array.isArray(vulns) && vulns.length > 0 && (
            <div className="text-rose-600 font-semibold font-mono text-[11px]">
              Vulns: {vulns.join(', ')}
            </div>
          )}
        </div>
      );
    }

    if (keyLower.includes('alienvault') || keyLower.includes('otx')) {
      const pulses = data.pulses ?? data.pulse_count ?? 'N/A';
      return (
        <div className="text-xs">
          <span className="text-slate-500">Pulses: </span>
          <span className="font-bold text-slate-900 font-mono">{pulses} Threat Pulses</span>
        </div>
      );
    }

    // Generic key-value list for other providers
    const entries = Object.entries(data).slice(0, 4);
    return (
      <div className="space-y-1 text-[11px]">
        {entries.map(([k, v]) => (
          <div key={k} className="flex justify-between truncate">
            <span className="text-slate-400 capitalize">{k}:</span>
            <span className="font-mono text-slate-700 truncate ml-2 font-medium">
              {typeof v === 'object' ? JSON.stringify(v) : String(v)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  if (loading && scans.length === 0) {
    return (
      <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm font-medium">Querying Threat Intelligence Repositories...</p>
      </div>
    );
  }

  if (scans.length === 0) {
    return (
      <div className="p-10 text-center text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
        <Globe className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-base font-medium text-slate-800">No threat intelligence scans recorded.</p>
        <p className="text-xs text-slate-500 mt-1">
          Scans trigger automatically when targets or IOCs are submitted via investigation.
        </p>
      </div>
    );
  }

  let displayScans = scans;
  if (scans.length === 0 && incident.threatIntel) {
    const ti = incident.threatIntel;
    displayScans = [{
      id: `SCAN-${incident.id}`,
      incidentId: incident.id,
      ioc: ti.target || incident.artifacts?.[0]?.value || 'N/A',
      iocType: (ti.targetType || incident.artifacts?.[0]?.type || 'IP') as any,
      status: 'COMPLETED',
      startedAt: ti.queriedAt || incident.createdAt,
      completedAt: ti.queriedAt || incident.createdAt,
      riskScore: ti.riskScore ?? 0,
      aiSummary: incident.aiTriage?.summary || incident.description,
      findings: ti.findings || incident.aiTriage?.keyFindings || [],
      remediation: ti.remediation || incident.aiTriage?.rootCauseHypothesis || 'No remediation required.',
      reportUrl: incident.reportUrl || '/api/reports/export/pdf',
      source: incident.sourceSystem || 'SentinelSOC',
      threatIntelResults: ti.evidenceFeeds || {
        virustotal: { positives: ti.virustotalPositives ?? 0, total: ti.virustotalTotal ?? 72, verdict: ti.verdict },
        alienvault: { pulses: ti.otxPulseCount ?? 0 },
        abuseipdb: { abuseScore: ti.abuseIpScore ?? 0 },
        geolocation: { country: ti.country || 'Global', isp: ti.isp || 'Verified Provider' }
      }
    }];
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            n8n Threat Intelligence Engine
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Real-time threat feed ingestion, AI summary & report generation</p>
        </div>
        <button 
          onClick={fetchScans}
          className="flex items-center space-x-2 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Feeds</span>
        </button>
      </div>

      {displayScans.map(scan => {
        const reportUrlsList: string[] = [];
        if (scan.reportUrl) reportUrlsList.push(scan.reportUrl);
        if ((scan as any).reportUrls && Array.isArray((scan as any).reportUrls)) {
          (scan as any).reportUrls.forEach((u: string) => {
            if (!reportUrlsList.includes(u)) reportUrlsList.push(u);
          });
        }

        const driveLinksList: string[] = [];
        if ((scan as any).googleDriveLinks && Array.isArray((scan as any).googleDriveLinks)) {
          (scan as any).googleDriveLinks.forEach((d: string) => {
            if (!driveLinksList.includes(d)) driveLinksList.push(d);
          });
        }
        reportUrlsList.forEach(u => {
          if (u.includes('drive.google.com') && !driveLinksList.includes(u)) {
            driveLinksList.push(u);
          }
        });

        return (
          <div key={scan.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                {getStatusIcon(scan.status)}
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-semibold text-slate-900 text-sm">{scan.ioc}</span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 font-medium">{scan.iocType}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Scan Ticket: <span className="font-mono font-medium text-slate-700">{scan.id}</span> • Started: {new Date(scan.startedAt).toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {scan.riskScore !== undefined && (
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Threat Risk Score</span>
                    <span className={`text-xl font-bold font-mono ${scan.riskScore > 70 ? 'text-rose-600' : scan.riskScore > 30 ? 'text-amber-500' : 'text-emerald-600'}`}>
                      {scan.riskScore}/100
                    </span>
                  </div>
                )}
                <button 
                  onClick={() => handleRetry(scan.id)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                  title="Re-run Scan"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Error state */}
            {scan.status === 'FAILED' && (
              <div className="p-4 bg-rose-50 border-b border-rose-100 flex items-start space-x-3 text-rose-700">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium">Scan execution failed</p>
                  <p className="text-xs mt-1">{scan.errorMessage || 'Unknown error occurred during n8n workflow execution'}</p>
                </div>
              </div>
            )}

            {/* Completed Body */}
            {(scan.status === 'COMPLETED' || scan.status === 'RUNNING') && (
              <div className="p-5 space-y-6">
                
                {/* AI Executive Summary */}
                {scan.aiSummary && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center">
                      <Server className="w-4 h-4 mr-1.5 text-blue-600" />
                      AI Executive Summary
                    </h4>
                    <div className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-md border border-slate-200">
                      {scan.aiSummary}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Key Findings */}
                  {scan.findings && scan.findings.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                        Key Investigation Findings
                      </h4>
                      <div className="bg-white border border-slate-200 rounded-md p-3 space-y-2">
                        {scan.findings.map((f, i) => (
                          <div key={i} className="text-xs text-slate-700 flex items-start space-x-2">
                            <span className="text-rose-500 font-bold">•</span>
                            <span>{typeof f === 'object' ? JSON.stringify(f) : String(f)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Remediation */}
                  {scan.remediation && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                        Actionable Remediation Protocol
                      </h4>
                      <div className="text-xs text-emerald-950 bg-emerald-50 p-3 rounded-md border border-emerald-200 leading-relaxed font-mono">
                        {scan.remediation}
                      </div>
                    </div>
                  )}
                </div>

                {/* Enrichment Sources Grid */}
                {scan.threatIntelResults && Object.keys(scan.threatIntelResults).length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-slate-500" />
                      Multi-Source Threat Feeds & IOC Results
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {Object.entries(scan.threatIntelResults).map(([source, data]: [string, any]) => (
                        <div key={source} className="border border-slate-200 rounded-md p-3 bg-slate-50/50">
                          <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2 pb-1 border-b border-slate-200">
                            {source}
                          </div>
                          {formatSourceDetails(source, data)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reports & Exports & Notifications Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                  <div className="flex flex-wrap items-center gap-3">
                    {reportUrlsList.map((url, idx) => (
                      <a 
                        key={idx}
                        href={url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center space-x-2 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-md font-medium transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                        <span>View Full Investigation Report</span>
                        <ExternalLink className="w-3 h-3 text-blue-500" />
                      </a>
                    ))}

                    {driveLinksList.map((driveUrl, idx) => (
                      <a 
                        key={idx}
                        href={driveUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center space-x-2 text-xs bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-md font-medium transition-colors"
                      >
                        <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Open in Google Drive</span>
                        <ExternalLink className="w-3 h-3 text-emerald-500" />
                      </a>
                    ))}
                  </div>

                  {scan.discordMessageId && (
                    <div className="flex items-center space-x-2 text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-md font-medium">
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Alert Dispatched to Discord Channel</span>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
