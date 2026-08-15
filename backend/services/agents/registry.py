from typing import Dict, Any

class AgentRegistry:
    def __init__(self):
        self._agents: Dict[str, Any] = {}

    def register(self, name: str, agent_instance: Any):
        self._agents[name] = agent_instance

    def get_agent(self, name: str) -> Any:
        return self._agents.get(name)

global_registry = AgentRegistry()
