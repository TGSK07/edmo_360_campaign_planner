from abc import ABC, abstractmethod
from typing import Any


class ContentGenerator(ABC):
    """Common interface for campaign content generators."""

    @abstractmethod
    def generate(self, brief_data: dict[str, Any]) -> list[dict[str, Any]]:
        """Generate structured campaign assets from an event brief."""
