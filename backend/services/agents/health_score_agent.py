from typing import Dict, Any, List
from sqlalchemy.orm import Session
from datetime import datetime
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from repositories import ServiceRepository

class HealthScoreAgent:
    async def execute(self, db: Session, user_id: str) -> Dict[str, Any]:
        services = ServiceRepository.get_user_services(db, user_id)
        today = datetime.utcnow().date()

        score = 100.0
        breakdown: List[Dict[str, Any]] = []

        expired_count = 0
        unprotected_count = 0
        upcoming_critical = 0

        for svc in services:
            if not svc.reminder_enabled:
                unprotected_count += 1

            if svc.renewal_date:
                try:
                    ren_dt = datetime.strptime(svc.renewal_date, "%Y-%m-%d").date()
                    days = (ren_dt - today).days

                    if days < 0:
                        expired_count += 1
                    elif days <= 7:
                        upcoming_critical += 1
                except Exception:
                    pass

        if expired_count > 0:
            penalty = min(expired_count * 20, 50)
            score -= penalty
            breakdown.append({
                "factor": "Expired Subscriptions / Documents",
                "impact": -float(penalty),
                "reason": f"{expired_count} item(s) are past due and require immediate renewal action.",
                "evidence": f"Expired count = {expired_count}"
            })
        else:
            breakdown.append({
                "factor": "No Expired Subscriptions Bonus",
                "impact": 10.0,
                "reason": "All tracked services and documents are currently active.",
                "evidence": "Expired count = 0"
            })

        if unprotected_count > 0:
            penalty = min(unprotected_count * 5, 20)
            score -= penalty
            breakdown.append({
                "factor": "Unprotected Services (Reminders Disabled)",
                "impact": -float(penalty),
                "reason": f"{unprotected_count} service(s) do not have automated reminders enabled.",
                "evidence": f"Disabled reminders count = {unprotected_count}"
            })

        final_score = max(0, min(100, round(score)))

        grade = "Excellent"
        if final_score < 50:
            grade = "Critical"
        elif final_score < 75:
            grade = "Fair"
        elif final_score < 90:
            grade = "Good"

        recs = []
        if expired_count > 0:
            recs.append({
                "id": "rec_expired",
                "title": "Renew Expired Commitments",
                "action": f"Review and update renewal status for {expired_count} expired item(s).",
                "reason": "Prevent service interruptions or official compliance penalties.",
                "evidence": f"Expired items detected: {expired_count}",
                "source_data": "database.services.status",
                "confidence": 0.95,
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })

        return {
            "overall_score": final_score,
            "grade": grade,
            "breakdown": breakdown,
            "recommendations": recs
        }
