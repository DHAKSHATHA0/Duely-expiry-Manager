from typing import Dict, Any, List

class AIBriefGenerator:
    async def execute(self, user_name: str, metrics: Dict[str, Any], health_score: Dict[str, Any], timeline_urgent: List[Dict[str, Any]]) -> Dict[str, Any]:
        active_count = metrics.get("total_active_services", 0)
        doc_count = metrics.get("total_documents", 0)
        monthly_cost = metrics.get("estimated_monthly_spending", 0.0)
        score = health_score.get("overall_score", 100)
        grade = health_score.get("grade", "Excellent")

        greeting = f"Good morning, {user_name}"

        takeaways = []
        if active_count > 0:
            takeaways.append(f"{active_count} Active Tracked Services")
        if doc_count > 0:
            takeaways.append(f"{doc_count} Government Documents Secured")
        if monthly_cost > 0:
            takeaways.append(f"₹{monthly_cost:,.2f} Monthly Outflow")

        takeaways.append(f"Renewal Health: {grade} ({score}/100)")

        if timeline_urgent:
            summary = f"You have {len(timeline_urgent)} commitment(s) requiring attention this week. Your total monthly spending across {active_count} active service(s) is ₹{monthly_cost:,.2f}."
        else:
            summary = f"All your {active_count} subscriptions and {doc_count} government document verifications are currently active. Your renewal health score is {score}/100 ({grade})."

        return {
            "greeting": greeting,
            "summary_markdown": summary,
            "key_takeaways": takeaways,
            "generated_at": metrics.get("generated_at") or "2026-07-30T22:24:00Z"
        }
