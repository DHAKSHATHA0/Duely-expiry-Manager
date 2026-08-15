from abc import ABC, abstractmethod
from typing import Dict, Any, List

class NLUQueryInterpreter(ABC):
    @abstractmethod
    async def interpret_query(self, query: str) -> Dict[str, Any]:
        pass

class RuleBasedNLUProvider(NLUQueryInterpreter):
    async def interpret_query(self, query: str) -> Dict[str, Any]:
        clean_q = query.strip().lower()
        
        # Action Intents
        if any(word in clean_q for word in ["add", "new", "create", "register service", "+"]):
            return {"intent": "action", "action_type": "ADD_SERVICE", "confidence": 0.95}

        # Page Intents
        if clean_q in ["settings", "profile", "preferences", "account"]:
            return {"intent": "navigate", "target_route": "/settings", "confidence": 0.98}
        if clean_q in ["analytics", "charts", "spending", "reports"]:
            return {"intent": "navigate", "target_route": "/analytics", "confidence": 0.98}
        if clean_q in ["admin", "console"]:
            return {"intent": "navigate", "target_route": "/admin", "confidence": 0.98}
        if clean_q in ["notifications", "alerts", "reminders"]:
            return {"intent": "navigate", "target_route": "/notifications", "confidence": 0.98}
        if clean_q in ["ai", "assistant", "chat"]:
            return {"intent": "navigate", "target_route": "/ai", "confidence": 0.98}

        # Category Filter Intents
        if any(word in clean_q for word in ["ott", "stream", "streaming", "media", "entertainment", "netflix", "spotify", "prime", "hotstar"]):
            return {"intent": "filter", "category": "Streaming / OTT", "confidence": 0.95}
        if any(word in clean_q for word in ["passport", "dl", "driving license", "aadhaar", "gov", "document", "id"]):
            return {"intent": "filter", "category": "Government Documents", "confidence": 0.95}
        if any(word in clean_q for word in ["insurance", "policy", "vehicle insurance", "health insurance"]):
            return {"intent": "filter", "category": "Insurance", "confidence": 0.95}
        if any(word in clean_q for word in ["utility", "wifi", "internet", "electricity", "water", "bill"]):
            return {"intent": "filter", "category": "Utilities", "confidence": 0.95}

        return {"intent": "lookup", "confidence": 0.70}
