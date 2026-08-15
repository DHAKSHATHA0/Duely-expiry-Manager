from datetime import datetime
from typing import Dict, Any
from sqlalchemy.orm import Session
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from repositories import ServiceRepository, NotificationRepository, ActivityRepository

class DashboardIntelligenceAgent:
    async def execute(self, db: Session, user_id: str) -> Dict[str, Any]:
        services = ServiceRepository.get_user_services(db, user_id)
        notifications = NotificationRepository.get_user_notifications(db, user_id)
        activities = ActivityRepository.get_user_activities(db, user_id)

        today = datetime.utcnow().date()
        this_month = today.month
        this_year = today.year

        total_active = len(services)
        total_docs = len([s for s in services if s.category in ["Government Documents", "Vehicle", "Insurance"] or bool(s.document_number)])

        renewals_this_month = 0
        expired_count = 0
        upcoming_critical = 0
        monthly_spending = 0.0
        services_with_reminders = 0

        for svc in services:
            if svc.reminder_enabled:
                services_with_reminders += 1

            if svc.price and svc.price > 0:
                monthly_spending += svc.price

            if svc.renewal_date:
                try:
                    ren_dt = datetime.strptime(svc.renewal_date, "%Y-%m-%d").date()
                    days = (ren_dt - today).days

                    if ren_dt.month == this_month and ren_dt.year == this_year:
                        renewals_this_month += 1

                    if days < 0:
                        expired_count += 1
                    elif days <= 7:
                        upcoming_critical += 1
                except Exception:
                    pass

        reminder_coverage_pct = round((services_with_reminders / total_active * 100)) if total_active > 0 else 100

        recent_act_list = [
            {
                "id": a.id,
                "title": a.title,
                "description": a.description,
                "timestamp": a.timestamp,
                "type": a.type
            } for a in activities[:5]
        ]

        return {
            "total_active_services": total_active,
            "total_documents": total_docs,
            "renewals_this_month": renewals_this_month,
            "expired_items": expired_count,
            "upcoming_critical_renewals": upcoming_critical,
            "estimated_monthly_spending": round(monthly_spending, 2),
            "estimated_annual_spending": round(monthly_spending * 12, 2),
            "reminder_coverage_pct": reminder_coverage_pct,
            "services_without_reminders": total_active - services_with_reminders,
            "notification_count": len(notifications),
            "recent_activities": recent_act_list
        }
