from typing import Any

from app.generators.base import BaseGenerator


class TemplateGenerator(BaseGenerator):
    def generate(self, brief_data: dict[str, Any]) -> dict[str, Any]:
        title = brief_data.get("title", "Untitled Campaign")
        audience = brief_data.get("target_audience", "General Audience")
        return {
            "source": "template",
            "headline": f"{title} — Tailored for {audience}",
            "channels": ["email", "social", "search"],
        }
