# Security Risk Score Assessment Prompt

Evaluate the composite security risk level for the incident based on IOC reputation, asset criticality, and attack severity.

Incident Title: {title}
Severity: {severity}
Threat Intel Reputation: {threat_intel_reputation}

Respond ONLY in JSON format:
```json
{
  "risk_score": 85,
  "risk_level": "CRITICAL",
  "justification": "Known malicious C2 connection combined with critical database host exposure."
}
```
