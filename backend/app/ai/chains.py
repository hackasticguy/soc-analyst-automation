from typing import Any, Dict, Optional
from app.ai.context_builder import StandardizedIncidentContext
from app.ai.reasoning_engine import ReasoningEngine


class InvestigationChains:
    """Sequenced AI execution chain orchestrator."""

    def __init__(self, reasoning_engine: Optional[ReasoningEngine] = None):
        self.reasoning_engine = reasoning_engine or ReasoningEngine()

    async def run_full_investigation_chain(self, context: StandardizedIncidentContext) -> Dict[str, Any]:
        """Runs sequential reasoning chain: Triage -> Risk Engine -> Playbook Recommendations."""
        # Step 1: Core investigation analysis
        analysis_result = await self.reasoning_engine.analyze_incident(context)

        # Step 2: Ensure attack narrative & MITRE mappings are structured
        if "mitre_mappings" not in analysis_result:
            analysis_result["mitre_mappings"] = context.mitre_mappings

        return analysis_result
