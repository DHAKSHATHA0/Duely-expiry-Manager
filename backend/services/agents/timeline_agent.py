from datetime import datetime, timedelta
from typing import Dict, Any, List
from sqlalchemy.orm import Session
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from repositories import ServiceRepository

class TimelineAgent:
    async def execute(self, db: Session, user_id: str) -> Dict[str, Any]:
        services = ServiceRepository.get_user_services(db, user_id)
        today = datetime.utcnow().date()

        past_due = []
        today_items = []
        tomorrow_items = []
        this_week = []
        next_30_days = []
        next_3_months = []
        future = []

        for svc in services:
            if not svc.renewal_date:
                continue

            try:
                ren_date = datetime.strptime(svc.renewal_date, "%Y-%m-%d").date()
            except Exception:
                continue

            days_remaining = (ren_date - today).days

            item = {
                "service_id": svc.id,
                "category": svc.category,
                "title": svc.name,
                "renewal_date": svc.renewal_date,
                "days_remaining": days_remaining,
                "status": "Active" if days_remaining >= 0 else "Expired",
                "priority": "Critical" if days_remaining <= 7 else ("High" if days_remaining <= 30 else "Medium"),
                "reason": f"Renewal scheduled on {svc.renewal_date} ({days_remaining} days)" if days_remaining >= 0 else f"Expired {abs(days_remaining)} days ago!"
            }

            if days_remaining < 0:
                past_due.append(item)
            elif days_remaining == 0:
                today_items.append(item)
            elif days_remaining == 1:
                tomorrow_items.append(item)
            elif days_remaining <= 7:
                this_week.append(item)
            elif days_remaining <= 30:
                next_30_days.append(item)
            elif days_remaining <= 90:
                next_3_months.append(item)
            else:
                future.append(item)

        return {
            "past_due": past_due,
            "today": today_items,
            "tomorrow": tomorrow_items,
            "this_week": this_week,
            "next_30_days": next_30_days,
            "next_3_months": next_3_months,
            "future": future
        }
