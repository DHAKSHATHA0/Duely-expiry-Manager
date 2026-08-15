export interface TimelineItem {
  service_id: string;
  category: string;
  title: string;
  renewal_date: string;
  days_remaining: number;
  status: 'Active' | 'Expiring Soon' | 'Expired';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  reason: string;
}

export interface TimelineGroup {
  past_due: TimelineItem[];
  today: TimelineItem[];
  tomorrow: TimelineItem[];
  this_week: TimelineItem[];
  next_30_days: TimelineItem[];
  next_3_months: TimelineItem[];
  future: TimelineItem[];
}

export interface DashboardIntelligenceData {
  total_active_services: number;
  total_documents: number;
  renewals_this_month: number;
  expired_items: number;
  upcoming_critical_renewals: number;
  estimated_monthly_spending: number;
  estimated_annual_spending: number;
  most_expensive_subscription?: {
    id: string;
    name: string;
    price: number;
    currency: string;
    billing_cycle: string;
  };
  longest_valid_document?: {
    id: string;
    name: string;
    renewal_date: string;
    days_remaining: number;
  };
  reminder_coverage_pct: number;
  services_without_reminders: number;
  notification_count: number;
  recent_activities: Array<{
    id: string;
    title: string;
    description: string;
    timestamp: string;
    type: string;
  }>;
}

export interface HealthScoreFactor {
  factor: string;
  impact: number;
  reason: string;
  evidence: string;
}

export interface HealthScoreData {
  overall_score: number;
  grade: 'Excellent' | 'Good' | 'Fair' | 'Critical';
  breakdown: HealthScoreFactor[];
}

export interface RecommendationItem {
  id: string;
  title: string;
  action: string;
  reason: string;
  evidence: string;
  source_data: string;
  confidence: number;
  timestamp: string;
}

export interface AIBriefData {
  greeting: string;
  summary_markdown: string;
  key_takeaways: string[];
  generated_at: string;
}

export interface DashboardIntelligenceResponse {
  timeline: TimelineGroup;
  dashboard_intelligence: DashboardIntelligenceData;
  health_score: HealthScoreData;
  daily_brief: AIBriefData;
  recommendations: RecommendationItem[];
  generated_at: string;
  cache_expires_at: string;
  engine_version: string;
  request_id: string;
}
