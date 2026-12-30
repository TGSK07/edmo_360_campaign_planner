from typing import Any

from app.generators.base import ContentGenerator


class LLMGenerator(ContentGenerator):
    """Reserved stub implementing ContentGenerator (external LLMs disabled in prototype)."""

    def generate(self, brief_data: dict[str, Any]) -> list[dict[str, Any]]:
        raise NotImplementedError("External LLM generation is disabled; use TemplateGenerator.")
