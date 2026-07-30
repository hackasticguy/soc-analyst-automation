from typing import Dict, List
from app.schemas.investigation import MitreAttackMapping


class MitreService:
    """Service for auto-mapping SOC security alerts to MITRE ATT&CK Framework."""

    TACTIC_MAPPINGS: Dict[str, Dict[str, str]] = {
        "SSH_BRUTE_FORCE": {
            "tactic_id": "TA0001",
            "tactic_name": "Initial Access",
            "technique_id": "T1078",
            "technique_name": "Valid Accounts / Brute Force",
        },
        "RANSOMWARE": {
            "tactic_id": "TA0040",
            "tactic_name": "Impact",
            "technique_id": "T1486",
            "technique_name": "Data Encrypted for Impact",
        },
        "CREDENTIAL_STUFFING": {
            "tactic_id": "TA0006",
            "tactic_name": "Credential Access",
            "technique_id": "T1110",
            "technique_name": "Brute Force",
        },
        "ANOMALOUS_OUTBOUND": {
            "tactic_id": "TA0011",
            "tactic_name": "Command and Control",
            "technique_id": "T1071",
            "technique_name": "Application Layer Protocol",
        },
    }

    @classmethod
    def map_incident_to_mitre(cls, category: str, description: str) -> List[MitreAttackMapping]:
        mappings = []
        desc_upper = description.upper()
        cat_upper = category.upper()

        if "SSH" in desc_upper or "BRUTE" in desc_upper or "AUTH" in cat_upper:
            m = cls.TACTIC_MAPPINGS["SSH_BRUTE_FORCE"]
            mappings.append(
                MitreAttackMapping(
                    tactic_id=m["tactic_id"],
                    tactic_name=m["tactic_name"],
                    technique_id=m["technique_id"],
                    technique_name=m["technique_name"],
                    confidence_score=0.95,
                )
            )

        if "RANSOMWARE" in desc_upper or "ENCRYPT" in desc_upper or "MALWARE" in cat_upper:
            m = cls.TACTIC_MAPPINGS["RANSOMWARE"]
            mappings.append(
                MitreAttackMapping(
                    tactic_id=m["tactic_id"],
                    tactic_name=m["tactic_name"],
                    technique_id=m["technique_id"],
                    technique_name=m["technique_name"],
                    confidence_score=0.92,
                )
            )

        if not mappings:
            m = cls.TACTIC_MAPPINGS["ANOMALOUS_OUTBOUND"]
            mappings.append(
                MitreAttackMapping(
                    tactic_id=m["tactic_id"],
                    tactic_name=m["tactic_name"],
                    technique_id=m["technique_id"],
                    technique_name=m["technique_name"],
                    confidence_score=0.85,
                )
            )

        return mappings
