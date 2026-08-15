import logging
import re
from datetime import datetime
from typing import Dict, Any, List
from sqlalchemy.orm import Session
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from repositories import ServiceRepository, UserRepository

logger = logging.getLogger("Duely.SearchAgent")

class SearchAgent:
    """
    Intelligent Life Search Agent
    Performs multi-field semantic query interpretation, intent classification,
    relevance scoring, and explainable match reasoning over SQLite database records.
    """
    def __init__(self):
        self.agent_name = "Duely Intelligent Search Agent"
        self.version = "1.0.0"

    async def execute(self, db: Session, user_id: str, query: str) -> Dict[str, Any]:
        if not query or not query.strip():
            return {
                "query": "",
                "intent": "empty_query",
                "summary": "Enter a keyword, category, or natural request to search your life ledger.",
                "results": [],
                "total_matches": 0,
                "agent_version": self.version
            }

        clean_query = query.strip().lower()
        logger.info(f"[SEARCH AGENT] Executing search query='{clean_query}' for user_id='{user_id}'")

        # 1. Fetch user services from database
        services = ServiceRepository.get_user_services(db, user_id)
        if not services:
            return {
                "query": query,
                "intent": "no_records",
                "summary": f"No active database records found for user '{user_id}'.",
                "results": [],
                "total_matches": 0,
                "agent_version": self.version
            }

        # 2. Intent & Query Pattern Recognition
        intent = "general_keyword"
        if any(word in clean_query for word in ["passport", "dl", "aadhaar", "license", "gov", "document", "id"]):
            intent = "document_lookup"
        elif any(word in clean_query for word in ["expire", "expiring", "renewal", "due", "urgent", "soon"]):
            intent = "expiry_query"
        elif any(word in clean_query for word in ["cost", "price", "spending", "monthly", "expensive", "rupee", "₹"]):
            intent = "cost_query"
        elif any(word in clean_query for word in ["stream", "media", "entertainment", "netflix", "prime", "spotify"]):
            intent = "subscription_filter"

        today = datetime.utcnow().date()
        results: List[Dict[str, Any]] = []

        # 3. Intelligent Ranking & Match Scoring Engine
        for svc in services:
            score = 0.0
            reasons = []

            svc_name = (svc.name or "").lower()
            svc_cat = (svc.category or "").lower()
            svc_prov = (svc.provider or "").lower()
            svc_doc = (svc.document_number or "").lower()
            svc_plan = (svc.plan_name or "").lower()
            svc_notes = (svc.notes or "").lower()

            # Exact Title / Name Match
            if clean_query in svc_name:
                score += 0.50
                reasons.append(f"Title matches '{svc.name}'")

            # Provider / Issuer Match
            if svc_prov and clean_query in svc_prov:
                score += 0.35
                reasons.append(f"Provider matches '{svc.provider}'")

            # Category Match
            if clean_query in svc_cat or (intent == "document_lookup" and "document" in svc_cat):
                score += 0.40
                reasons.append(f"Category matches '{svc.category}'")

            # Document Number Match
            if svc_doc and clean_query in svc_doc:
                score += 0.60
                reasons.append(f"Document number matches '{svc.document_number}'")

            # Plan Name / Notes Match
            if (svc_plan and clean_query in svc_plan) or (svc_notes and clean_query in svc_notes):
                score += 0.25
                reasons.append("Plan or notes match query keywords")

            # Intent Specific Boosting
            if intent == "expiry_query" and svc.renewal_date:
                try:
                    ren_dt = datetime.strptime(svc.renewal_date, "%Y-%m-%d").date()
                    days = (ren_dt - today).days
                    if days <= 30:
                        score += 0.45
                        reasons.append(f"Expiring in {days} days")
                except Exception:
                    pass

            if intent == "cost_query" and svc.price and svc.price > 0:
                score += 0.30
                reasons.append(f"Billing price ₹{svc.price}")

            # Partial Word Token Matching
            query_tokens = clean_query.split()
            token_matches = [tok for tok in query_tokens if tok in svc_name or tok in svc_cat or tok in svc_prov]
            if token_matches and score == 0.0:
                score += 0.20 * len(token_matches)
                reasons.append(f"Matched keyword terms: {', '.join(token_matches)}")

            if score > 0.0:
                days_left = 0
                if svc.renewal_date:
                    try:
                        ren_dt = datetime.strptime(svc.renewal_date, "%Y-%m-%d").date()
                        days_left = (ren_dt - today).days
                    except Exception:
                        pass

                results.append({
                    "service_id": svc.id,
                    "name": svc.name,
                    "category": svc.category,
                    "provider": svc.provider,
                    "plan_name": svc.plan_name,
                    "price": svc.price,
                    "currency": svc.currency or "₹",
                    "renewal_date": svc.renewal_date,
                    "document_number": svc.document_number,
                    "days_remaining": days_left,
                    "status": svc.status or "Active",
                    "match_score": min(round(score, 2), 1.0),
                    "match_reason": " • ".join(reasons) if reasons else "Keyword match",
                    "suggested_action": "Inspect commitment details" if days_left > 30 else "Prepare renewal checklist"
                })

        # Sort by match score descending
        results.sort(key=lambda x: x["match_score"], reverse=True)

        summary_text = (
            f"Found {len(results)} matching commitment(s) for '{query}'"
            if results
            else f"No commitments found matching '{query}'. Try searching for 'Passport', 'Netflix', or 'Insurance'."
        )

        logger.info(f"[SEARCH AGENT COMPLETE] Query='{query}' -> {len(results)} matches")

        return {
            "query": query,
            "intent": intent,
            "summary": summary_text,
            "results": results[:10],
            "total_matches": len(results),
            "agent_version": self.version
        }

search_agent = SearchAgent()
