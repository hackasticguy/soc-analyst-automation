import re
from typing import Dict, List, Set
from app.models.incident import ArtifactType


class IOCService:
    """Service for IOC extraction, validation, normalization, and deduplication."""

    # Pre-compiled Regex Patterns
    PATTERNS = {
        ArtifactType.IP_ADDRESS: re.compile(
            r"\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b"
        ),
        ArtifactType.DOMAIN: re.compile(
            r"\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,6}\b"
        ),
        ArtifactType.URL: re.compile(
            r"https?://(?:[-\w.]|(?:%[\da-fA-F]{2}))+[/\w\.-]*\b"
        ),
        ArtifactType.FILE_HASH_SHA256: re.compile(
            r"\b[A-Fa-f0-9]{64}\b"
        ),
    }

    EMAIL_PATTERN = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b")
    MD5_PATTERN = re.compile(r"\b[A-Fa-f0-9]{32}\b")
    SHA1_PATTERN = re.compile(r"\b[A-Fa-f0-9]{40}\b")

    @classmethod
    def extract_iocs_from_text(cls, text: str) -> Dict[str, List[str]]:
        """Scans raw log text and extracts unique, normalized IOC strings."""
        extracted: Dict[str, Set[str]] = {
            "ips": set(),
            "domains": set(),
            "urls": set(),
            "hashes": set(),
            "emails": set(),
        }

        # Extract IPs (excluding local loopback/private ranges if needed)
        for ip in cls.PATTERNS[ArtifactType.IP_ADDRESS].findall(text):
            if not ip.startswith("127."):
                extracted["ips"].add(ip.strip())

        # Extract URLs
        for url in cls.PATTERNS[ArtifactType.URL].findall(text):
            extracted["urls"].add(url.strip())

        # Extract Domains
        for domain in cls.PATTERNS[ArtifactType.DOMAIN].findall(text):
            if not any(domain.endswith(ext) for ext in [".exe", ".png", ".jpg", ".js"]):
                extracted["domains"].add(domain.lower().strip())

        # Extract SHA256 / MD5 / SHA1 Hashes
        for sha in cls.PATTERNS[ArtifactType.FILE_HASH_SHA256].findall(text):
            extracted["hashes"].add(sha.lower().strip())

        for email in cls.EMAIL_PATTERN.findall(text):
            extracted["emails"].add(email.lower().strip())

        return {k: list(v) for k, v in extracted.items()}

    @classmethod
    def normalize_ioc(cls, ioc_type: str, value: str) -> str:
        """Normalizes IOC strings (lowercase, strip trailing spaces, defang brackets)."""
        clean = value.strip().replace("[.]", ".").replace("hxxp", "http")
        if ioc_type.upper() in ["DOMAIN", "EMAIL", "HASH", "SHA256"]:
            return clean.lower()
        return clean
