from typing import Any

from app.core.config import settings
from app.generators.base import BaseGenerator


class LLMGenerator(BaseGenerator):
    def __init__(self, model: str | None = None):
        self.model = model or settings.LLM_MODEL

    def generate(self, brief_data: dict[str, Any]) -> dict[str, Any]:
        # Placeholder for LLM provider integration
        return {
            "source": "llm",
            "model": self.model,
            "headline": f"[AI Draft] {brief_data.get('title', 'Campaign')}",
            "channels": ["social", "display", "video"],
        }
