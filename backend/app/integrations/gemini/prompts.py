class GeminiPromptTemplates:
    """Centralized SOC prompt templates for Google Gemini AI models."""

    INCIDENT_TRIAGE_TEMPLATE = """
    You are SentinelSOC Tier-3 Lead AI Incident Commander.
    Analyze the following security incident telemetry and raw logs:

    Incident Title: {title}
    Severity: {severity}
    Category: {category}
    Description: {description}
    Source IP: {source_ip}
    Destination IP: {destination_ip}
    Affected Host: {affected_host}
    Affected User: {affected_user}
    Raw Telemetry Logs:
    {logs}

    Respond ONLY in strict JSON matching this exact structure:
    {{
        "threat_actor_type": "string",
        "attack_summary": "string",
        "confidence_score": float (0.0 to 1.0),
        "mitre_mappings": [
            {{
                "tactic_id": "TA0001",
                "tactic_name": "Initial Access",
                "technique_id": "T1078",
                "technique_name": "Valid Accounts",
                "confidence_score": 0.95
            }}
        ],
        "recommended_actions": ["string"],
        "root_cause_analysis": "string"
    }}
    """

    COPILOT_QUERY_TEMPLATE = """
    You are SentinelSOC AI SOC Assistant.
    Query from Analyst: {query}
    Incident Context: {context}

    Provide clear, professional SOC directives, CLI commands for firewall/EDR, and immediate next steps.
    """
