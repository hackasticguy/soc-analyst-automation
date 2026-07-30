# MITRE ATT&CK Technical Mapping Prompt

Map the provided security alert telemetry and logs to specific MITRE ATT&CK tactics, techniques, and sub-techniques.

Incident Description: {description}
Raw Telemetry: {logs}

Respond ONLY in JSON format:
```json
{
  "mitre_mappings": [
    {
      "tactic_id": "TA0001",
      "tactic_name": "Initial Access",
      "technique_id": "T1190",
      "technique_name": "Exploit Public-Facing Application",
      "confidence_score": 0.90
    }
  ]
}
```
