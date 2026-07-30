export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIONAL';

export type AlertStatus = 'NEW' | 'INVESTIGATING' | 'CONTAINED' | 'RESOLVED' | 'FALSE_POSITIVE';

export type AttackCategory = 
  | 'RANSOMWARE'
  | 'PHISHING'
  | 'CREDENTIAL_ACCESS'
  | 'COMMAND_AND_CONTROL'
  | 'PRIVILEGE_ESCALATION'
  | 'DATA_EXFILTRATION'
  | 'INSIDER_THREAT'
  | 'MALWARE_EXECUTION';

export interface MitreTechnique {
  tactic: string;
  techniqueId: string; // e.g. T1059.001
  techniqueName: string;
  description: string;
}

export interface Artifact {
  id: string;
  type: 'IP' | 'HASH_SHA256' | 'DOMAIN' | 'USER_ACCOUNT' | 'PROCESS_NAME' | 'FILE_PATH' | 'REGISTRY_KEY';
  value: string;
  reputation: 'MALICIOUS' | 'SUSPICIOUS' | 'BENIGN' | 'UNKNOWN';
  threatIntelSource?: string;
  firstSeen?: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  source: string; // e.g., 'CrowdStrike EDR', 'AWS CloudTrail', 'Palo Alto FW', 'Active Directory'
  eventType: string;
  severity: Severity;
  rawPayload: Record<string, any>;
}

export interface PlaybookStep {
  id: string;
  title: string;
  actionType: 'CONTAINMENT' | 'ENRICHMENT' | 'NOTIFICATION' | 'REMEDIATION';
  command: string;
  target: string;
  status: 'PENDING' | 'EXECUTING' | 'SUCCESS' | 'FAILED' | 'SKIPPED';
  automated: boolean;
  executedAt?: string;
  resultMessage?: string;
}

export interface Playbook {
  id: string;
  title: string;
  description: string;
  steps: PlaybookStep[];
  autoTriggered: boolean;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
  type: 'DETECTION' | 'ANALYSIS' | 'ACTION' | 'SYSTEM' | 'ANALYST_NOTE';
}

export interface AITriageReport {
  summary: string;
  threatActor?: string;
  confidenceScore: number; // 0 - 100
  severityScore: number; // 0 - 100
  rootCauseHypothesis: string;
  blastRadius: {
    affectedHosts: string[];
    affectedUsers: string[];
    affectedServices: string[];
    dataAtRisk: string;
  };
  keyFindings: string[];
  mitreMappings: MitreTechnique[];
  recommendedPlaybookId?: string;
  falsePositiveProbability: number; // 0 - 100
  investigatedAt: string;
}

export interface IncidentReportItem {
  id: string;
  title: string;
  url: string;
  type: 'PDF' | 'CSV' | 'JSON' | 'HTML';
  generatedAt: string;
}

export interface ThreatIntelSummaryData {
  target: string;
  targetType: string;
  riskScore: number;
  verdict: 'MALICIOUS' | 'SUSPICIOUS' | 'CLEAN' | 'UNKNOWN';
  virustotalPositives?: number;
  virustotalTotal?: number;
  otxPulseCount?: number;
  abuseIpScore?: number;
  country?: string;
  isp?: string;
  evidenceFeeds?: Record<string, any>;
  findings?: string[];
  remediation?: string;
  queriedAt?: string;
}

export interface SecurityIncident {
  id: string;
  ticketId?: string;
  title: string;
  description: string;
  severity: Severity;
  status: AlertStatus;
  category: AttackCategory;
  createdAt: string;
  updatedAt: string;
  assignee?: string;
  sourceSystem: string;
  affectedAsset: {
    hostname: string;
    ipAddress: string;
    os: string;
    owner: string;
    criticality: 'HIGH' | 'MEDIUM' | 'LOW';
  };
  artifacts: Artifact[];
  logs: SecurityLog[];
  timeline: TimelineEvent[];
  aiTriage?: AITriageReport;
  playbook?: Playbook;
  threatIntel?: ThreatIntelSummaryData;
  reportUrl?: string;
  reports?: IncidentReportItem[];
  googleDriveUrl?: string;
  discordStatus?: string;
  rawEvidence?: any;
}

export interface SystemMetrics {
  activeIncidentsCount: number;
  criticalAlertsCount: number;
  meanTimeToDetectMinutes: number;
  meanTimeToRespondMinutes: number;
  automationRatioPercent: number;
  siemConnectionStatus: 'HEALTHY' | 'DEGRADED' | 'DISCONNECTED';
  lastSyncTimestamp: string;
}

export interface DashboardMetrics {
  open_incidents: number;
  closed_incidents: number;
  critical_incidents: number;
  mttd_minutes: number;
  mttr_minutes: number;
  soar_automation_rate: number;
  threat_intel_queries_today: number;
}

export interface SeverityDistributionItem {
  name: string;
  value: number;
  color: string;
}

export interface WeeklyTrendItem {
  date: string;
  incidents: number;
  critical: number;
  resolved: number;
}

export interface TopMitreTechniqueItem {
  technique: string;
  count: number;
  category: string;
}

export interface DashboardCharts {
  severity_distribution: SeverityDistributionItem[];
  weekly_trends: WeeklyTrendItem[];
  top_mitre_techniques: TopMitreTechniqueItem[];
}

export interface DashboardOverview {
  metrics: DashboardMetrics;
  charts: DashboardCharts;
  threat_highlights?: {
    top_malicious_ips: string[];
    top_malicious_domains: string[];
    top_categories: { category: string; count: number }[];
  };
}

export type PlaybookStatus = 'ACTIVE' | 'DRAFT' | 'DISABLED';

export interface SoarAction {
  id: string;
  name: string;
  type: 'ENRICHMENT' | 'NOTIFICATION' | 'REMEDIATION' | 'INVESTIGATION' | 'APPROVAL' | 'AI_ANALYSIS' | 'TICKETING';
  provider: 'VIRUSTOTAL' | 'ABUSEIPDB' | 'ALIENVAULT' | 'CROWDSTRIKE' | 'SLACK' | 'DISCORD' | 'EMAIL' | 'JIRA' | 'SERVICENOW' | 'SENTINEL_AI' | 'INTERNAL';
  configuration: Record<string, any>;
  order: number;
}

export interface SoarPlaybook {
  id: string;
  name: string;
  description: string;
  category: string;
  status: PlaybookStatus;
  trigger: string;
  preconditions: string[];
  actions: SoarAction[];
  createdAt: string;
  updatedAt: string;
  lastRunAt?: string;
  lastRunStatus?: 'SUCCESS' | 'FAILED' | 'PARTIAL' | 'PENDING';
  executionCount: number;
  successRate: number;
}

export interface SoarExecutionLog {
  id: string;
  playbookId: string;
  playbookName: string;
  incidentId?: string;
  status: 'SUCCESS' | 'FAILED' | 'PARTIAL' | 'PENDING' | 'WAITING_APPROVAL';
  startedAt: string;
  completedAt?: string;
  triggerSource: string;
  steps: {
    actionId: string;
    actionName: string;
    status: 'SUCCESS' | 'FAILED' | 'SKIPPED' | 'PENDING' | 'WAITING_APPROVAL';
    startedAt: string;
    completedAt?: string;
    message?: string;
    output?: any;
  }[];
}

// n8n Threat Intel Types
export type ThreatIntelScanStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'RETRYING';

export interface ThreatIntelScan {
  id: string; // Scan ID
  incidentId: string;
  ioc: string;
  iocType: string;
  status: ThreatIntelScanStatus;
  riskScore?: number;
  aiSummary?: string;
  findings?: any[];
  remediation?: string;
  reportUrl?: string;
  discordMessageId?: string;
  startedAt: string;
  completedAt?: string;
  source: string; // 'SentinelSOC'
  errorMessage?: string;
  threatIntelResults?: any;
}

export interface SOCNotification {
  id: string;
  incidentId: string;
  target: string;
  targetType?: string;
  severity: Severity;
  riskScore: number;
  executiveSummary: string;
  timestamp: string;
  discordStatus: 'DELIVERED' | 'FAILED' | 'PENDING' | 'SENT';
  discordMessageId?: string;
  reportLink?: string;
  googleDriveLink?: string;
  read: boolean;
  rawPayload?: any;
}

