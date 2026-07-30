from typing import Any, Dict, List, Optional


class KnowledgeBase:
    """Local structured SOC knowledge base for threat actor enrichment, LotL techniques, and malware families."""

    MITRE_ATTACK_TACTICS = {
        "TA0001": "Initial Access",
        "TA0002": "Execution",
        "TA0003": "Persistence",
        "TA0004": "Privilege Escalation",
        "TA0005": "Defense Evasion",
        "TA0006": "Credential Access",
        "TA0007": "Discovery",
        "TA0008": "Lateral Movement",
        "TA0009": "Collection",
        "TA0011": "Command and Control",
        "TA0010": "Exfiltration",
        "TA0040": "Impact",
    }

    COMMON_LOTL_BINARIES = {
        "powershell.exe": {
            "technique": "T1059.001",
            "risk": "HIGH",
            "description": "PowerShell command execution / encoded script payload.",
        },
        "certutil.exe": {
            "technique": "T1105",
            "risk": "HIGH",
            "description": "Ingress Tool Transfer via certutil -urlcache.",
        },
        "vssadmin.exe": {
            "technique": "T1490",
            "risk": "CRITICAL",
            "description": "Inhibit System Recovery / Shadow Copy Deletion.",
        },
        "lsass.exe": {
            "technique": "T1003.001",
            "risk": "CRITICAL",
            "description": "LSASS Memory Credential Dumping via Mimikatz / ProcDump.",
        },
        "bitsadmin.exe": {
            "technique": "T1197",
            "risk": "MEDIUM",
            "description": "BITS Jobs used for stealthy background file downloading.",
        },
        "rundll32.exe": {
            "technique": "T1218.011",
            "risk": "HIGH",
            "description": "Signed Binary Proxy Execution via DLL export invocation.",
        },
    }

    KNOWN_THREAT_GROUPS = {
        "APT29": {
            "name": "Cozy Bear / Nobelium",
            "origin": "State-Sponsored",
            "signature_techniques": ["T1078", "T1190", "T1059.001"],
            "common_malware": ["Cobalt Strike", "MiniDuke"],
        },
        "LockBit": {
            "name": "LockBit Ransomware Gang",
            "origin": "Cybercrime Syndicate",
            "signature_techniques": ["T1490", "T1486", "T1003"],
            "common_malware": ["LockBit3.0", "StealBit"],
        },
        "FIN7": {
            "name": "Carbanak Group",
            "origin": "Financially Motivated Cybercrime",
            "signature_techniques": ["T1566.001", "T1059.003", "T1055"],
            "common_malware": ["GRIFFON", "Carbanak"],
        },
    }

    @classmethod
    def enrich_log_keywords(cls, log_text: str) -> Dict[str, Any]:
        """Scans raw telemetry log text for known LotL binaries or threat signatures."""
        detected_lotl = []
        log_lower = log_text.lower()

        for binary, details in cls.COMMON_LOTL_BINARIES.items():
            if binary in log_lower:
                detected_lotl.append({"binary": binary, **details})

        detected_groups = []
        for group_id, details in cls.KNOWN_THREAT_GROUPS.items():
            for malware in details["common_malware"]:
                if malware.lower() in log_lower:
                    detected_groups.append({"group": group_id, "details": details})

        return {
            "detected_lotl_binaries": detected_lotl,
            "detected_threat_groups": detected_groups,
            "has_known_signatures": len(detected_lotl) > 0 or len(detected_groups) > 0,
        }
