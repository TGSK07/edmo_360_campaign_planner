from abc import ABC, abstractmethod
from typing import Any


class BaseGenerator(ABC):
    @abstractmethod
    def generate(self, brief_data: dict[str, Any]) -> dict[str, Any]:
        """Generate campaign recommendations or draft assets from a brief."""
