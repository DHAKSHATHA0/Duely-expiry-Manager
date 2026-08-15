import logging
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from repositories import ServiceRepository
from services.search.nlu_provider import RuleBasedNLUProvider

logger = logging.getLogger("Duely.NavigationSearchAgent")

class NavigationSearchAgent:
    """
    Spotlight / Raycast Style Navigation Search Agent
    Performs intent classification, centralized index lookup, and returns
    structured navigation actions for instant client-side routing.
    """
    def __init__(self):
        self.agent_name = "Navigation Search Agent"
        self.version = "2.0.0"
        self.nlu = RuleBasedNLUProvider()

        # Centralized Core Application Index
        self.static_index = [
            # Pages
            {
                "title": "Dashboard",
                "keywords": ["home", "main", "overview", "brief", "health score", "timeline"],
                "route": "/dashboard",
                "entity_type": "page",
                "icon": "layout-dashboard",
                "priority": 100,
                "entity_id": "page_dashboard"
            },
            {
                "title": "Services & Commitments Ledger",
                "keywords": ["services", "subscriptions", "all items", "ledger", "list"],
                "route": "/services",
                "entity_type": "page",
                "icon": "list",
                "priority": 95,
                "entity_id": "page_services"
            },
            {
                "title": "Notifications & Alerts",
                "keywords": ["notifications", "alerts", "reminders", "unread", "history"],
                "route": "/notifications",
                "entity_type": "page",
                "icon": "bell",
                "priority": 85,
                "entity_id": "page_notifications"
            },
            {
                "title": "Duely AI Assistant",
                "keywords": ["ai", "assistant", "chat", "copilot", "concierge"],
                "route": "/ai",
                "entity_type": "page",
                "icon": "bot",
                "priority": 80,
                "entity_id": "page_ai"
            },
            {
                "title": "Analytics & Financial Charts",
                "keywords": ["analytics", "charts", "spending", "outflow", "reports", "costs"],
                "route": "/analytics",
                "entity_type": "page",
                "icon": "bar-chart-3",
                "priority": 80,
                "entity_id": "page_analytics"
            },
            {
                "title": "Profile & Settings",
                "keywords": ["settings", "profile", "account", "theme", "2fa", "security", "preferences"],
                "route": "/settings",
                "entity_type": "page",
                "icon": "settings",
                "priority": 85,
                "entity_id": "page_settings"
            },
            {
                "title": "Admin Console",
                "keywords": ["admin", "console", "system", "logs", "metrics"],
                "route": "/admin",
                "entity_type": "page",
                "icon": "shield-check",
                "priority": 75,
                "entity_id": "page_admin"
            },

            # Categories
            {
                "title": "Government Documents",
                "keywords": ["passport", "dl", "driving license", "aadhaar", "gov", "id", "visa", "voter id", "document"],
                "route": "/services/category/government",
                "entity_type": "category",
                "icon": "file-check",
                "priority": 90,
                "entity_id": "cat_gov",
                "category_name": "Government Documents"
            },
            {
                "title": "Streaming & OTT Subscriptions",
                "keywords": ["ott", "streaming", "media", "entertainment", "netflix", "spotify", "prime", "hotstar", "youtube"],
                "route": "/services/category/ott",
                "entity_type": "category",
                "icon": "tv",
                "priority": 90,
                "entity_id": "cat_ott",
                "category_name": "Streaming / OTT"
            },
            {
                "title": "Insurance Policies",
                "keywords": ["insurance", "health insurance", "vehicle insurance", "car insurance", "policy"],
                "route": "/services/category/insurance",
                "entity_type": "category",
                "icon": "shield",
                "priority": 88,
                "entity_id": "cat_insurance",
                "category_name": "Insurance"
            },
            {
                "title": "Utilities & Bills",
                "keywords": ["utilities", "wifi", "internet", "electricity", "broadband", "water", "bill"],
                "route": "/services/category/utilities",
                "entity_type": "category",
                "icon": "zap",
                "priority": 85,
                "entity_id": "cat_utilities",
                "category_name": "Utilities"
            },
            {
                "title": "Vehicle & Transport",
                "keywords": ["vehicle", "car", "bike", "rc", "fastag", "pollution", "puc"],
                "route": "/services/category/vehicle",
                "entity_type": "category",
                "icon": "car",
                "priority": 85,
                "entity_id": "cat_vehicle",
                "category_name": "Vehicle"
            },
            {
                "title": "Financial & Credit",
                "keywords": ["financial", "credit card", "bank", "loan", "card"],
                "route": "/services/category/financial",
                "entity_type": "category",
                "icon": "credit-card",
                "priority": 85,
                "entity_id": "cat_financial",
                "category_name": "Financial"
            },

            # Actions
            {
                "title": "+ Add New Service / Document",
                "keywords": ["add", "new", "create", "register", "upload document"],
                "route": "action:add_service",
                "entity_type": "action",
                "icon": "plus",
                "priority": 98,
                "entity_id": "act_add_service"
            }
        ]

    async def execute(self, db: Session, user_id: str, query: str) -> Dict[str, Any]:
        if not query or not query.strip():
            return {
                "query": "",
                "intent": "idle",
                "auto_navigate": False,
                "primary_target": None,
                "results": self.static_index[:6],
                "total_matches": len(self.static_index),
                "agent_version": self.version
            }

        clean_query = query.strip().lower()
        logger.info(f"[NAVIGATION SEARCH AGENT] Processing query='{clean_query}' for user_id='{user_id}'")

        # 1. NLU Intent Classification
        nlu_res = await self.nlu.interpret_query(clean_query)
        intent = nlu_res.get("intent", "lookup")

        # 2. Build Dynamic Search Index from Live Database User Records
        user_services = ServiceRepository.get_user_services(db, user_id)
        dynamic_index = list(self.static_index)

        for svc in user_services:
            is_doc = svc.category in ["Government Documents", "Vehicle", "Insurance"] or bool(svc.document_number)
            entity_type = "document" if is_doc else "service"
            
            keywords = [svc.name.lower(), svc.category.lower()]
            if svc.provider:
                keywords.append(svc.provider.lower())
            if svc.document_number:
                keywords.append(svc.document_number.lower())
            if svc.plan_name:
                keywords.append(svc.plan_name.lower())

            dynamic_index.append({
                "title": svc.name,
                "keywords": keywords,
                "route": f"/services?id={svc.id}",
                "entity_type": entity_type,
                "icon": "file-text" if is_doc else "credit-card",
                "priority": 90 if is_doc else 80,
                "entity_id": svc.id,
                "service_data": {
                    "id": svc.id,
                    "name": svc.name,
                    "category": svc.category,
                    "provider": svc.provider,
                    "renewal_date": svc.renewal_date,
                    "price": svc.price,
                    "currency": svc.currency or "₹",
                    "document_number": svc.document_number
                }
            })

        # 3. Match & Relevance Scoring Engine
        matched_results: List[Dict[str, Any]] = []

        for item in dynamic_index:
            score = 0.0
            reasons = []

            title_lower = item["title"].lower()
            keywords = [k.lower() for k in item.get("keywords", [])]

            # Exact Title Match
            if clean_query == title_lower:
                score += 1.0
                reasons.append(f"Exact match on title '{item['title']}'")
            elif clean_query in title_lower:
                score += 0.70
                reasons.append(f"Title contains '{clean_query}'")

            # Keyword & Alias Match
            for kw in keywords:
                if clean_query == kw:
                    score += 0.85
                    reasons.append(f"Exact keyword match for '{kw}'")
                    break
                elif clean_query in kw or kw in clean_query:
                    score += 0.50
                    reasons.append(f"Keyword match '{kw}'")
                    break

            # Partial Token Matching
            tokens = clean_query.split()
            matching_tokens = [t for t in tokens if t in title_lower or any(t in kw for kw in keywords)]
            if matching_tokens and score == 0.0:
                score += 0.35 * len(matching_tokens)
                reasons.append(f"Matched terms: {', '.join(matching_tokens)}")

            if score > 0.0:
                final_confidence = min(round(score, 2), 1.0)
                matched_results.append({
                    "title": item["title"],
                    "entity_type": item["entity_type"],
                    "route": item["route"],
                    "icon": item["icon"],
                    "entity_id": item["entity_id"],
                    "category_name": item.get("category_name"),
                    "confidence": final_confidence,
                    "reason": " • ".join(reasons) if reasons else "Keyword match",
                    "service_data": item.get("service_data")
                })

        # Sort results by confidence and priority
        matched_results.sort(key=lambda x: x["confidence"], reverse=True)

        # 4. Auto-Navigation Rule Evaluation
        auto_navigate = False
        primary_target: Optional[Dict[str, Any]] = None

        if len(matched_results) == 1:
            auto_navigate = True
            primary_target = matched_results[0]
            primary_target["action"] = "AUTO_NAVIGATE"
        elif len(matched_results) > 1:
            top_match = matched_results[0]
            second_match = matched_results[1]
            
            # High confidence target for explicit category, page, or action intent
            if top_match["confidence"] >= 0.95 and (
                top_match["entity_type"] in ["category", "page", "action"] or 
                (top_match["confidence"] - second_match["confidence"]) >= 0.10
            ):
                auto_navigate = True
                primary_target = top_match
                primary_target["action"] = "AUTO_NAVIGATE"

        return {
            "query": query,
            "intent": intent,
            "auto_navigate": auto_navigate,
            "primary_target": primary_target,
            "results": matched_results[:12],
            "total_matches": len(matched_results),
            "agent_version": self.version
        }

navigation_search_agent = NavigationSearchAgent()
