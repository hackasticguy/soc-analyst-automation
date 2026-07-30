# SOC Playbook & Containment Recommendations Prompt

Generate actionable remediation steps for the incident.

Incident Category: {category}
Affected Host: {affected_host}
Affected User: {affected_user}

Respond ONLY in JSON format:
```json
{
  "immediate_containment": ["Isolate host via EDR", "Disable AD account"],
  "eradications": ["Terminate malicious process PID 4412"],
  "recovery": ["Restore host from last clean snapshot"],
  "future_prevention": ["Enforce Hardware Security Keys for MFA"]
}
```
