# OBSERVER: ψ11411
# State Engine & Ordinal Logic

from typing import Any, Dict
from dataclasses import dataclass, field


@dataclass
class StateEngine:
    """State Engine & Ordinal Logic for DFabrica Sovereign Fabric."""
    
    ordinal_level: int = 0
    research_mode: str = "active"
    _state_cache: Dict[str, Any] = field(default_factory=dict)
    
    def increment_ordinal(self) -> int:
        """Increment and return the new ordinal level."""
        self.ordinal_level += 1
        return self.ordinal_level
    
    def set_research_mode(self, mode: str) -> None:
        """Set the research mode."""
        self.research_mode = mode
    
    def get_state(self) -> Dict[str, Any]:
        """Return current state as dictionary."""
        return {
            "ordinal_level": self.ordinal_level,
            "research_mode": self.research_mode
        }
    
    def update_state(self, key: str, value: Any) -> None:
        """Update a state cache entry."""
        self._state_cache[key] = value
        self.increment_ordinal()


# Global state instance
_global_state = StateEngine()


def get_ordinal_level() -> int:
    """Get current ordinal level."""
    return _global_state.ordinal_level


def get_research_mode() -> str:
    """Get current research mode."""
    return _global_state.research_mode


def get_state() -> Dict[str, Any]:
    """Get current state."""
    return _global_state.get_state()
