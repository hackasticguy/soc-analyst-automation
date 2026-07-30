from pathlib import Path
from typing import Any, Dict, Optional
from app.core.logging import logger


class PromptManager:
    """Loads and formats versioned markdown prompt templates from app/ai/prompts/."""

    PROMPT_DIR = Path(__file__).parent / "prompts"

    @classmethod
    def get_prompt(cls, prompt_name: str, **kwargs: Any) -> str:
        """Loads prompt markdown file and interpolates format variables."""
        file_path = cls.PROMPT_DIR / f"{prompt_name}.md"

        if not file_path.exists():
            logger.warning("Prompt template file not found, falling back to default", file=str(file_path))
            return f"Analyze SOC incident: {kwargs}"

        try:
            template_content = file_path.read_text(encoding="utf-8")
            return template_content.format(**kwargs)
        except Exception as e:
            logger.error("Failed to format prompt template", prompt=prompt_name, error=str(e))
            return template_content
