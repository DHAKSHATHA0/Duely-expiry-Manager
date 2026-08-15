import sys
import os

agents_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.dirname(os.path.dirname(agents_dir))

if agents_dir not in sys.path:
    sys.path.insert(0, agents_dir)
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

import asyncio
import time
import json
import uuid
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session

from repositories import UserRepository, ServiceRepository, SnapshotRepository
from registry import global_registry
from timeline_agent import TimelineAgent
from dashboard_intelligence_agent import DashboardIntelligenceAgent
from health_score_agent import HealthScoreAgent
from ai_brief_generator import AIBriefGenerator
from search_agent import SearchAgent
from navigation_search_agent import NavigationSearchAgent

logger = logging.getLogger("Duely.OrchestratorAgent")
logging.basicConfig(level=logging.INFO)

# Register default agents into global registry
global_registry.register("TimelineAgent", TimelineAgent())
global_registry.register("DashboardIntelligenceAgent", DashboardIntelligenceAgent())
global_registry.register("HealthScoreAgent", HealthScoreAgent())
global_registry.register("AIBriefGenerator", AIBriefGenerator())
global_registry.register("SearchAgent", SearchAgent())
global_registry.register("NavigationSearchAgent", NavigationSearchAgent())

class DuelyOrchestratorAgent:
    def __init__(self):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self.cache_ttl_seconds = 300 # 5 Minutes TTL

    def invalidate_user_cache(self, user_id: str):
        """Event-Driven Cache Invalidation Hook"""
        if user_id in self._cache:
            del self._cache[user_id]
            logger.info(f"[CACHE INVALIDATED] Cleared intelligence cache for user_id='{user_id}'")

    def invalidate_all_caches(self):
        self._cache.clear()
        logger.info("[CACHE INVALIDATED] Cleared all intelligence caches.")

    async def get_dashboard_intelligence(self, db: Session, user_id: str, force_refresh: bool = False) -> Dict[str, Any]:
        request_id = f"req_{uuid.uuid4().hex[:8]}"
        start_time = time.time()
        now = datetime.utcnow()
        db_path = os.path.abspath("duely.db")

        user = UserRepository.get_user_or_create(db, user_id)
        live_services = ServiceRepository.get_user_services(db, user_id)
        live_services_count = len(live_services)
        live_docs_count = len([s for s in live_services if s.category in ["Government Documents", "Vehicle", "Insurance"] or bool(s.document_number)])

        logger.info(f"============================ INTELLIGENCE ENGINE DEBUG ============================")
        logger.info(f"[{request_id}] AUTHENTICATED USER ID : {user.id} ({user.name} <{user.email}>)")
        logger.info(f"[{request_id}] DATABASE FILE PATH     : {db_path}")
        logger.info(f"[{request_id}] LIVE DB SERVICES COUNT  : {live_services_count}")
        logger.info(f"[{request_id}] LIVE DB DOCUMENTS COUNT : {live_docs_count}")

        if not force_refresh and user_id in self._cache:
            cached_entry = self._cache[user_id]
            expires_at = cached_entry.get("_expires_at_dt")
            cached_svc_count = cached_entry.get("_services_count", -1)

            if cached_svc_count != live_services_count:
                logger.info(f"[{request_id}] [CACHE MISMATCH] Cached count ({cached_svc_count}) != Live DB count ({live_services_count}). Auto-invalidating cache.")
                self.invalidate_user_cache(user_id)
            elif expires_at and now < expires_at:
                logger.info(f"[{request_id}] [CACHE HIT] Returning valid cached intelligence for user_id='{user_id}'")
                res = dict(cached_entry["payload"])
                res["request_id"] = request_id
                logger.info(f"===================================================================================")
                return res

        logger.info(f"[{request_id}] [CACHE MISS / REFRESH] Executing Multi-Agent pipeline from live SQLAlchemy models")

        user_name = user.name or "User"

        timeline_agent: TimelineAgent = global_registry.get_agent("TimelineAgent")
        intel_agent: DashboardIntelligenceAgent = global_registry.get_agent("DashboardIntelligenceAgent")
        health_agent: HealthScoreAgent = global_registry.get_agent("HealthScoreAgent")
        brief_generator: AIBriefGenerator = global_registry.get_agent("AIBriefGenerator")

        timeline_task = asyncio.create_task(timeline_agent.execute(db, user_id))
        intel_task = asyncio.create_task(intel_agent.execute(db, user_id))
        health_task = asyncio.create_task(health_agent.execute(db, user_id))

        timeline_res, intel_res, health_res = await asyncio.gather(
            timeline_task, intel_task, health_task
        )

        urgent_list = timeline_res.get("past_due", []) + timeline_res.get("today", []) + timeline_res.get("this_week", [])

        brief_res = await brief_generator.execute(
            user_name=user_name,
            metrics=intel_res,
            health_score=health_res,
            timeline_urgent=urgent_list
        )

        combined_recs = health_res.get("recommendations", [])
        execution_time_ms = round((time.time() - start_time) * 1000, 2)

        gen_at = datetime.utcnow()
        cache_exp = gen_at + timedelta(seconds=self.cache_ttl_seconds)

        payload = {
            "timeline": timeline_res,
            "dashboard_intelligence": intel_res,
            "health_score": health_res,
            "daily_brief": brief_res,
            "recommendations": combined_recs,
            "generated_at": gen_at.isoformat() + "Z",
            "cache_expires_at": cache_exp.isoformat() + "Z",
            "engine_version": "1.0.0",
            "request_id": request_id
        }

        try:
            SnapshotRepository.save_snapshot(
                db=db,
                user_id=user.id,
                health_score=health_res.get("overall_score", 100),
                monthly_spending=intel_res.get("estimated_monthly_spending", 0.0),
                active_services=intel_res.get("total_active_services", 0),
                expired_services=intel_res.get("expired_items", 0),
                recommendations_json=json.dumps(combined_recs)
            )
        except Exception as snap_err:
            logger.warning(f"Failed to persist dashboard snapshot: {snap_err}")

        self._cache[user_id] = {
            "_expires_at_dt": cache_exp,
            "_services_count": live_services_count,
            "payload": payload
        }

        logger.info(f"[{request_id}] Pipeline completed in {execution_time_ms}ms. Active Services={intel_res.get('total_active_services')}, Documents={intel_res.get('total_documents')}, Score={health_res.get('overall_score')}")
        logger.info(f"===================================================================================")

        return payload

orchestrator = DuelyOrchestratorAgent()
