import { SecurityIncident } from '../types/soc';

export const INITIAL_INCIDENTS: SecurityIncident[] = [
  {
    id: 'INC-2026-8801',
    title: 'Suspicious PowerShell Script Execution & C2 Beaconing (LockBit Pattern)',
    description: 'EDR Agent detected encoded PowerShell command executing web request to untrusted IP 185.220.101.5 followed by shadow copy deletion (vssadmin.exe).',
    severity: 'CRITICAL',
    status: 'NEW',
    category: 'RANSOMWARE',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    assignee: 'Unassigned',
    sourceSystem: 'CrowdStrike Falcon EDR',
    affectedAsset: {
      hostname: 'FIN-WKS-802',
      ipAddress: '10.120.4.52',
      os: 'Windows 11 Enterprise x64',
      owner: 'sarah.jenkins@sentinelsoc.internal',
      criticality: 'HIGH',
    },
    artifacts: [
      {
        id: 'ART-101',
        type: 'IP',
        value: '185.220.101.5',
        reputation: 'MALICIOUS',
        threatIntelSource: 'VirusTotal (48/70 Vendors), AbuseIPDB',
        firstSeen: '2026-07-28T01:45:10Z',
      },
      {
        id: 'ART-102',
        type: 'HASH_SHA256',
        value: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        reputation: 'MALICIOUS',
        threatIntelSource: 'CrowdStrike Intelligence',
      },
      {
        id: 'ART-103',
        type: 'PROCESS_NAME',
        value: 'powershell.exe -e JABjAD0ATgBlAHcALQBPAGIAagBlAGMAdA...',
        reputation: 'SUSPICIOUS',
      },
      {
        id: 'ART-104',
        type: 'USER_ACCOUNT',
        value: 'SENTINEL\\sjenkins',
        reputation: 'BENIGN',
      }
    ],
    logs: [
      {
        id: 'LOG-9001',
        timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
        source: 'CrowdStrike Falcon EDR',
        eventType: 'Process Rollup 2',
        severity: 'CRITICAL',
        rawPayload: {
          parentProcessName: 'explorer.exe',
          processName: 'powershell.exe',
          commandLine: 'powershell.exe -ExecutionPolicy Bypass -NoProfile -EncodedCommand JABjAD0ATgBlAHcALQBPAGIAagBlAGMAdA...',
          hashSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          processId: 4892,
        }
      },
      {
        id: 'LOG-9002',
        timestamp: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
        source: 'Palo Alto Next-Gen Firewall',
        eventType: 'Network Connection Outbound',
        severity: 'HIGH',
        rawPayload: {
          srcIp: '10.120.4.52',
          destIp: '185.220.101.5',
          destPort: 443,
          protocol: 'TCP',
          bytesSent: 14200,
          bytesReceived: 884000,
          app: 'ssl-unknown-c2',
        }
      },
      {
        id: 'LOG-9003',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        source: 'Windows Event Log Sysmon',
        eventType: 'Event ID 1: Process Creation (vssadmin)',
        severity: 'CRITICAL',
        rawPayload: {
          processName: 'vssadmin.exe',
          commandLine: 'vssadmin.exe Delete Shadows /All /Quiet',
          user: 'SENTINEL\\sjenkins',
          integrityLevel: 'High',
        }
      }
    ],
    timeline: [
      {
        id: 'TL-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
        actor: 'FIN-WKS-802',
        action: 'Encoded PowerShell Execution',
        details: 'User sjenkins executed base64 payload via outlook attachment download.',
        type: 'DETECTION',
      },
      {
        id: 'TL-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
        actor: 'Network Firewall',
        action: 'C2 HTTPS Channel Established',
        details: 'High volume outbound SSL session to known Tor Exit Node 185.220.101.5.',
        type: 'DETECTION',
      },
      {
        id: 'TL-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        actor: 'vssadmin.exe',
        action: 'Shadow Copies Deleted',
        details: 'Attempt to destroy local system restore points.',
        type: 'DETECTION',
      }
    ],
    playbook: {
      id: 'PB-RANSOMWARE-01',
      title: 'Ransomware Emergency Isolation & Remediation',
      description: 'Isolate compromised endpoint, terminate ransomware process tree, block C2 IP address at firewall, and invalidate user AD tokens.',
      autoTriggered: false,
      steps: [
        {
          id: 'STEP-1',
          title: 'Isolate Host from Corporate Network',
          actionType: 'CONTAINMENT',
          command: 'EDR_HOST_ISOLATE --host-id FIN-WKS-802 --mode NETWORK_CONTAINMENT',
          target: 'FIN-WKS-802 (10.120.4.52)',
          status: 'PENDING',
          automated: true,
        },
        {
          id: 'STEP-2',
          title: 'Block Malicious Command & Control IP',
          actionType: 'CONTAINMENT',
          command: 'FIREWALL_BLOCK_IP --ip 185.220.101.5 --policy GLOBAL_DENY',
          target: 'Palo Alto Perimeter Gateway',
          status: 'PENDING',
          automated: true,
        },
        {
          id: 'STEP-3',
          title: 'Terminate Malicious PowerShell & Child Processes',
          actionType: 'REMEDIATION',
          command: 'EDR_KILL_PROCESS_TREE --pid 4892 --force',
          target: 'FIN-WKS-802',
          status: 'PENDING',
          automated: true,
        },
        {
          id: 'STEP-4',
          title: 'Revoke User Okta/AD Active Session Tokens',
          actionType: 'CONTAINMENT',
          command: 'OKTA_REVOKE_SESSIONS --user sarah.jenkins@sentinelsoc.internal',
          target: 'Okta Identity Cloud',
          status: 'PENDING',
          automated: true,
        },
      ]
    }
  },
  {
    id: 'INC-2026-8802',
    title: 'AWS CloudTrail Impossible Travel & IAM Policy Modification',
    description: 'IAM User dev-admin logged in from Tokyo and Frankfurt within 4 minutes, followed by attaching AdministratorAccess policy to a newly created service account.',
    severity: 'HIGH',
    status: 'NEW',
    category: 'CREDENTIAL_ACCESS',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    assignee: 'Alex Rivera (Tier 2 Analyst)',
    sourceSystem: 'AWS GuardDuty & CloudTrail',
    affectedAsset: {
      hostname: 'aws-us-east-1-prod',
      ipAddress: 'AWS Cloud IAM Domain',
      os: 'Cloud Infrastructure',
      owner: 'devops-lead@sentinelsoc.internal',
      criticality: 'HIGH',
    },
    artifacts: [
      {
        id: 'ART-201',
        type: 'USER_ACCOUNT',
        value: 'iam:dev-admin',
        reputation: 'SUSPICIOUS',
        threatIntelSource: 'Okta Adaptive MFA Anomaly Detector',
      },
      {
        id: 'ART-202',
        type: 'IP',
        value: '103.251.140.88',
        reputation: 'MALICIOUS',
        threatIntelSource: 'VPN / Proxy Node Database',
      },
      {
        id: 'ART-203',
        type: 'IP',
        value: '194.26.29.110',
        reputation: 'SUSPICIOUS',
      }
    ],
    logs: [
      {
        id: 'LOG-9101',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        source: 'AWS CloudTrail',
        eventType: 'ConsoleLogin',
        severity: 'MEDIUM',
        rawPayload: {
          eventName: 'ConsoleLogin',
          userArn: 'arn:aws:iam::123456789012:user/dev-admin',
          sourceIPAddress: '103.251.140.88',
          useragent: 'Mozilla/5.0 (X11; Linux x86_64)',
          location: 'Tokyo, Japan',
          mfaUsed: 'No',
        }
      },
      {
        id: 'LOG-9102',
        timestamp: new Date(Date.now() - 1000 * 60 * 41).toISOString(),
        source: 'AWS CloudTrail',
        eventType: 'ConsoleLogin',
        severity: 'HIGH',
        rawPayload: {
          eventName: 'ConsoleLogin',
          userArn: 'arn:aws:iam::123456789012:user/dev-admin',
          sourceIPAddress: '194.26.29.110',
          useragent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          location: 'Frankfurt, Germany',
          mfaUsed: 'No',
        }
      },
      {
        id: 'LOG-9103',
        timestamp: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
        source: 'AWS CloudTrail',
        eventType: 'AttachUserPolicy',
        severity: 'CRITICAL',
        rawPayload: {
          eventName: 'AttachUserPolicy',
          userArn: 'arn:aws:iam::123456789012:user/dev-admin',
          policyArn: 'arn:aws:iam::aws:policy/AdministratorAccess',
          targetUserName: 'svc-backup-runner-temp',
        }
      }
    ],
    timeline: [
      {
        id: 'TL-10',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        actor: 'dev-admin',
        action: 'Login from Tokyo IP',
        details: 'Console login without MFA enforcement from 103.251.140.88.',
        type: 'DETECTION',
      },
      {
        id: 'TL-11',
        timestamp: new Date(Date.now() - 1000 * 60 * 41).toISOString(),
        actor: 'dev-admin',
        action: 'Login from Frankfurt IP',
        details: 'Impossible travel alert triggered: 9,000 km distance in 240 seconds.',
        type: 'DETECTION',
      },
      {
        id: 'TL-12',
        timestamp: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
        actor: 'dev-admin',
        action: 'IAM Policy Escalation',
        details: 'AdministratorAccess attached to backdoor service account svc-backup-runner-temp.',
        type: 'DETECTION',
      }
    ],
    playbook: {
      id: 'PB-IAM-ESCALATION-02',
      title: 'Cloud IAM Compromise & Privilege Revocation',
      description: 'Detach administrative policies from temporary service account, delete rogue access keys, disable user login access, and force session logout across all AWS regions.',
      autoTriggered: false,
      steps: [
        {
          id: 'STEP-201',
          title: 'Detach AdministratorAccess Policy from Backdoor Account',
          actionType: 'REMEDIATION',
          command: 'AWS_IAM_DETACH_POLICY --user svc-backup-runner-temp --policy AdministratorAccess',
          target: 'arn:aws:iam::123456789012:user/svc-backup-runner-temp',
          status: 'PENDING',
          automated: true,
        },
        {
          id: 'STEP-202',
          title: 'Delete Rogue IAM Service Account',
          actionType: 'REMEDIATION',
          command: 'AWS_IAM_DELETE_USER --user svc-backup-runner-temp --force',
          target: 'AWS IAM Directory',
          status: 'PENDING',
          automated: true,
        },
        {
          id: 'STEP-203',
          title: 'Deactivate Access Keys & Force Console Logout for dev-admin',
          actionType: 'CONTAINMENT',
          command: 'AWS_IAM_DISABLE_KEYS --user dev-admin && AWS_REVOKE_SESSIONS --user dev-admin',
          target: 'AWS Security Token Service',
          status: 'PENDING',
          automated: true,
        }
      ]
    }
  },
  {
    id: 'INC-2026-8803',
    title: 'Spear Phishing with OAuth App Token Abuse & Exchange Exfiltration',
    description: 'Employee opened rogue OAuth app authorization link "DocuSign_Secure_Portal_v2" granting offline read/write access to Microsoft 365 mailbox.',
    severity: 'MEDIUM',
    status: 'INVESTIGATING',
    category: 'PHISHING',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    assignee: 'Maya Patel (Tier 1 SOC)',
    sourceSystem: 'Microsoft Defender for Office 365',
    affectedAsset: {
      hostname: 'HR-LAPTOP-014',
      ipAddress: '10.120.2.109',
      os: 'macOS Sequoia 15.1',
      owner: 'jason.bourne@sentinelsoc.internal',
      criticality: 'MEDIUM',
    },
    artifacts: [
      {
        id: 'ART-301',
        type: 'DOMAIN',
        value: 'docusign-auth-portal-verify.com',
        reputation: 'MALICIOUS',
        threatIntelSource: 'Google Safe Browsing & URLScan.io',
      },
      {
        id: 'ART-302',
        type: 'USER_ACCOUNT',
        value: 'jason.bourne@sentinelsoc.internal',
        reputation: 'BENIGN',
      }
    ],
    logs: [
      {
        id: 'LOG-9201',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        source: 'Microsoft Entra ID Audit',
        eventType: 'ConsentToApplication',
        severity: 'HIGH',
        rawPayload: {
          appDisplayName: 'DocuSign_Secure_Portal_v2',
          appId: 'a4e99f21-72bb-4022-9901-bf19230198f2',
          permissionsGranted: ['Mail.ReadWrite', 'Mail.Send', 'User.Read', 'offline_access'],
          user: 'jason.bourne@sentinelsoc.internal',
        }
      }
    ],
    timeline: [
      {
        id: 'TL-30',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        actor: 'jason.bourne',
        action: 'OAuth Application Consent Granted',
        details: 'User consented to unverified Enterprise App "DocuSign_Secure_Portal_v2".',
        type: 'DETECTION',
      }
    ],
    playbook: {
      id: 'PB-OAUTH-REVOKE-03',
      title: 'OAuth Application Revocation & Phishing Quarantine',
      description: 'Revoke rogue OAuth app permissions, block phishing domain in secure email gateway, and trigger password reset.',
      autoTriggered: false,
      steps: [
        {
          id: 'STEP-301',
          title: 'Revoke Rogue OAuth App Grants in Entra ID',
          actionType: 'CONTAINMENT',
          command: 'MS_ENTRA_REVOKE_APP_CONSENT --app-id a4e99f21-72bb-4022-9901-bf19230198f2 --user jason.bourne@sentinelsoc.internal',
          target: 'Microsoft Entra ID',
          status: 'PENDING',
          automated: true,
        },
        {
          id: 'STEP-302',
          title: 'Block Malicious Domain at Email Gateway & DNS Filter',
          actionType: 'CONTAINMENT',
          command: 'SEG_BLOCK_DOMAIN --domain docusign-auth-portal-verify.com',
          target: 'Proofpoint Email Security & Cisco Umbrella DNS',
          status: 'PENDING',
          automated: true,
        }
      ]
    }
  }
];
