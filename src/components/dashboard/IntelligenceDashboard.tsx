import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { DashboardIntelligenceResponse, TimelineItem, HealthScoreFactor, RecommendationItem } from '../../types/intelligence';
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Calendar,
  Info,
  X,
  Zap,
  Award,
  Lock
} from 'lucide-react';

export const IntelligenceDashboard: React.FC = () => {
  const { user, services, isAuthenticated, setSelectedService, setIsAddWizardOpen } = useApp();

  const [intel, setIntel] = useState<DashboardIntelligenceResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showScoreModal, setShowScoreModal] = useState<boolean>(false);
  const [unauthorized, setUnauthorized] = useState<boolean>(false);

  const userId = user.id || user.email;

  const loadIntelligence = async (force: boolean = false) => {
    if (!userId || !isAuthenticated) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }

    if (force) setRefreshing(true);
    else setLoading(true);

    try {
      const data = force
        ? await api.refreshDashboardIntelligence(userId)
        : await api.fetchDashboardIntelligence(userId);

      if (data) {
        setIntel(data);
        setUnauthorized(false);
      } else {
        setUnauthorized(true);
      }
    } catch (e) {
      console.warn('Failed to load dashboard intelligence:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadIntelligence(false);
  }, [services, user.id, user.email, isAuthenticated]);

  if (unauthorized || !isAuthenticated) {
    return (
      <div className="p-8 rounded-4xl bg-[#111A2C] border border-rose-500/30 text-center space-y-4 my-6">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h3 className="font-serif font-bold text-xl text-[#F5F1E3]">
          Authentication Required
        </h3>
        <p className="text-xs text-[#8A95A5] max-w-md mx-auto">
          HTTP 401 Unauthorized: Please sign in to access your isolated Level 1 Intelligence Dashboard.
        </p>
      </div>
    );
  }

  if (loading && !intel) {
    return (
      <div className="space-y-6 animate-pulse p-4">
        <div className="h-44 bg-[#111A2C] rounded-3xl border border-[#232E42]" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 bg-[#111A2C] rounded-3xl border border-[#232E42]" />
          <div className="h-64 bg-[#111A2C] md:col-span-2 rounded-3xl border border-[#232E42]" />
        </div>
      </div>
    );
  }

  const scoreData = intel?.health_score || { overall_score: 100, grade: 'Excellent', breakdown: [] };
  const briefData = intel?.daily_brief || {
    greeting: `Good morning, ${user.name}`,
    summary_markdown: 'Your renewals and government document verifications are up to date.',
    key_takeaways: ['All tracked items active'],
    generated_at: new Date().toISOString()
  };
  const metricsData = intel?.dashboard_intelligence || {
    total_active_services: services.length,
    total_documents: services.filter(s => s.category === 'Government Documents' || s.documentNumber).length,
    renewals_this_month: 0,
    expired_items: 0,
    upcoming_critical_renewals: 0,
    estimated_monthly_spending: services.reduce((acc, s) => acc + s.price, 0),
    estimated_annual_spending: services.reduce((acc, s) => acc + s.price * 12, 0),
    reminder_coverage_pct: 100,
    services_without_reminders: 0,
    notification_count: 0,
    recent_activities: []
  };

  const timelineData = intel?.timeline || {
    past_due: [],
    today: [],
    tomorrow: [],
    this_week: [],
    next_30_days: [],
    next_3_months: [],
    future: []
  };

  const recommendations = intel?.recommendations || [];

  const handleTimelineClick = (item: TimelineItem) => {
    const matchedSvc = services.find(s => s.id === item.service_id);
    if (matchedSvc) {
      setSelectedService(matchedSvc);
    }
  };

  const renderTimelineSection = (title: string, items: TimelineItem[], badgeColor: string) => {
    if (!items || items.length === 0) return null;

    return (
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#8A95A5] flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${badgeColor}`} />
            <span>{title} ({items.length})</span>
          </h4>
        </div>

        <div className="space-y-2.5">
          {items.map((item: TimelineItem) => (
            <div
              key={item.service_id}
              onClick={() => handleTimelineClick(item)}
              className="p-4 rounded-2xl bg-[#111A2C] border border-[#232E42] hover:border-[#D4AF37] transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between group"
            >
              <div className="flex items-center space-x-3 mb-2 sm:mb-0">
                <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full ${
                  item.priority === 'Critical'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    : item.priority === 'High'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    : 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30'
                }`}>
                  {item.priority}
                </span>

                <div>
                  <h5 className="font-serif font-bold text-sm text-[#F5F1E3] group-hover:text-[#D4AF37] transition-colors">
                    {item.title}
                  </h5>
                  <p className="text-xs text-[#8A95A5] mt-0.5 leading-relaxed">
                    {item.reason}
                  </p>
                </div>
              </div>

              <div className="text-right sm:text-right flex sm:flex-col justify-between items-center sm:items-end border-t sm:border-t-0 border-[#232E42] pt-2 sm:pt-0">
                <span className="text-xs font-bold text-[#F5F1E3] font-mono">
                  {item.renewal_date}
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  item.days_remaining < 0
                    ? 'text-rose-400'
                    : item.days_remaining <= 7
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}>
                  {item.days_remaining < 0
                    ? `${Math.abs(item.days_remaining)} days ago`
                    : item.days_remaining === 0
                    ? 'Today'
                    : `In ${item.days_remaining} days`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. AI DAILY BRIEF HERO CARD */}
      <div className="p-6 sm:p-8 rounded-4xl bg-gradient-to-r from-[#131C30] via-[#17233B] to-[#0C1322] border border-[#D4AF37]/30 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#232E42] pb-5 mb-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D4AF37]/20 border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-widest">
                Level 1 Duely Intelligence • Multi-Agent Engine
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#F5F1E3]">
                {briefData.greeting}
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => loadIntelligence(true)}
              disabled={refreshing}
              className="px-4 py-2 bg-[#111A2C] border border-[#232E42] hover:border-[#D4AF37] text-xs font-bold text-[#F5F1E3] rounded-full flex items-center space-x-2 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#D4AF37] ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Re-Evaluating...' : 'Refresh Intelligence'}</span>
            </button>
          </div>
        </div>

        {/* Executive Summary Content */}
        <div className="text-sm text-[#F5F1E3]/90 leading-relaxed font-sans mb-5 bg-[#0C1322]/40 p-4 rounded-2xl border border-[#232E42]">
          {briefData.summary_markdown}
        </div>

        {/* Key Takeaways Pills */}
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {briefData.key_takeaways.map((takeaway: string, idx: number) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-3 py-1 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
                <span>{takeaway}</span>
              </span>
            ))}
          </div>

          {intel?.request_id && (
            <span className="text-[10px] font-mono text-[#8A95A5]">
              Request ID: {intel.request_id}
            </span>
          )}
        </div>
      </div>

      {/* 2. HEALTH SCORE CARD & SMART METRICS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Renewal Health Score Card */}
        <div className="p-6 rounded-4xl bg-[#111A2C] border border-[#232E42] shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8A95A5] flex items-center space-x-1.5">
                <Award className="w-4 h-4 text-[#D4AF37]" />
                <span>Renewal Health Score</span>
              </span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                scoreData.grade === 'Excellent'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : scoreData.grade === 'Good'
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                  : scoreData.grade === 'Fair'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              }`}>
                {scoreData.grade}
              </span>
            </div>

            {/* Circular Gauge Score */}
            <div className="flex items-center justify-center my-4">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#17233B]"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#D4AF37] transition-all duration-1000 ease-out"
                    strokeDasharray={`${scoreData.overall_score}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-4xl font-bold text-[#F5F1E3]">
                    {scoreData.overall_score}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#8A95A5]">
                    out of 100
                  </span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowScoreModal(true)}
            className="w-full py-3 bg-[#17233B] hover:bg-[#1C2A47] text-[#D4AF37] font-bold text-xs rounded-2xl border border-[#232E42] hover:border-[#D4AF37] transition-all flex items-center justify-center space-x-2 mt-4 cursor-pointer"
          >
            <Info className="w-4 h-4" />
            <span>View Score Breakdown ({scoreData.breakdown?.length || 0} Factors)</span>
          </button>
        </div>

        {/* Smart Metrics Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-3xl bg-[#111A2C] border border-[#232E42] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A95A5]">
              Active Services
            </span>
            <div className="font-serif text-3xl font-bold text-[#F5F1E3] mt-2">
              {metricsData.total_active_services}
            </div>
            <span className="text-[11px] text-[#8A95A5] mt-1">
              Fully tracked & active
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-[#111A2C] border border-[#232E42] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A95A5]">
              Protected Documents
            </span>
            <div className="font-serif text-3xl font-bold text-[#D4AF37] mt-2">
              {metricsData.total_documents}
            </div>
            <span className="text-[11px] text-[#8A95A5] mt-1">
              Passports, DL, Aadhaar
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-[#111A2C] border border-[#232E42] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A95A5]">
              Renewals This Month
            </span>
            <div className="font-serif text-3xl font-bold text-[#F5F1E3] mt-2">
              {metricsData.renewals_this_month}
            </div>
            <span className="text-[11px] text-[#8A95A5] mt-1">
              Scheduled for renewal
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-[#111A2C] border border-[#232E42] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A95A5]">
              Monthly Outflow
            </span>
            <div className="font-serif text-2xl font-bold text-[#F5F1E3] mt-2">
              ₹{metricsData.estimated_monthly_spending.toLocaleString()}
            </div>
            <span className="text-[11px] text-[#8A95A5] mt-1">
              ₹{metricsData.estimated_annual_spending.toLocaleString()} / year
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-[#111A2C] border border-[#232E42] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A95A5]">
              Reminder Coverage
            </span>
            <div className="font-serif text-3xl font-bold text-emerald-400 mt-2">
              {metricsData.reminder_coverage_pct}%
            </div>
            <span className="text-[11px] text-[#8A95A5] mt-1">
              {metricsData.services_without_reminders} unprotected
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-[#111A2C] border border-[#232E42] flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A95A5]">
              Expired / Urgent
            </span>
            <div className={`font-serif text-3xl font-bold mt-2 ${
              metricsData.expired_items > 0 ? 'text-rose-400' : 'text-[#F5F1E3]'
            }`}>
              {metricsData.expired_items}
            </div>
            <span className="text-[11px] text-[#8A95A5] mt-1">
              Requires attention
            </span>
          </div>
        </div>
      </div>

      {/* 3. UNIFIED LIFE TIMELINE */}
      <div className="p-6 rounded-4xl bg-[#111A2C] border border-[#232E42] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#232E42] pb-4 mb-6">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="font-serif font-bold text-xl text-[#F5F1E3]">
              Unified Life Timeline
            </h3>
          </div>
          <button
            onClick={() => setIsAddWizardOpen(true)}
            className="text-xs font-bold text-[#D4AF37] hover:underline cursor-pointer"
          >
            + Add New Commitment
          </button>
        </div>

        {renderTimelineSection('Past Due', timelineData.past_due, 'bg-rose-500')}
        {renderTimelineSection('Today', timelineData.today, 'bg-rose-400')}
        {renderTimelineSection('Tomorrow', timelineData.tomorrow, 'bg-amber-400')}
        {renderTimelineSection('This Week', timelineData.this_week, 'bg-amber-300')}
        {renderTimelineSection('Next 30 Days', timelineData.next_30_days, 'bg-blue-400')}
        {renderTimelineSection('Next 3 Months', timelineData.next_3_months, 'bg-[#D4AF37]')}
        {renderTimelineSection('Future', timelineData.future, 'bg-emerald-400')}

        {Object.values(timelineData).every(arr => !arr || arr.length === 0) && (
          <div className="text-center py-8 text-xs text-[#8A95A5]">
            No timeline commitments recorded. Use "+ Add New Commitment" to add your first service.
          </div>
        )}
      </div>

      {/* 4. EXPLAINABLE RECOMMENDATIONS GRID */}
      {recommendations.length > 0 && (
        <div className="p-6 rounded-4xl bg-[#111A2C] border border-[#232E42] shadow-xl">
          <div className="flex items-center space-x-2 border-b border-[#232E42] pb-4 mb-6">
            <Zap className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="font-serif font-bold text-xl text-[#F5F1E3]">
              Explainable AI Recommendations
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec: RecommendationItem) => (
              <div
                key={rec.id}
                className="p-5 rounded-3xl bg-[#0C1322] border border-[#232E42] hover:border-[#D4AF37] transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <h4 className="font-serif font-bold text-sm text-[#F5F1E3]">
                    {rec.title}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37]">
                    Confidence {Math.round(rec.confidence * 100)}%
                  </span>
                </div>

                <p className="text-xs text-[#8A95A5] leading-relaxed">
                  {rec.action}
                </p>

                <div className="p-[#17233B]/60 p-3 rounded-2xl border border-[#232E42] space-y-1 text-[11px]">
                  <div className="text-[#D4AF37] font-semibold">
                    <span className="opacity-75">Generated Because:</span> {rec.reason}
                  </div>
                  <div className="text-[#8A95A5]">
                    <span className="text-[#F5F1E3] font-medium">Evidence:</span> {rec.evidence}
                  </div>
                  {rec.source_data && (
                    <div className="text-[10px] font-mono text-[#8A95A5]/80">
                      Source Data: {rec.source_data}
                    </div>
                  )}
                </div>

                <div className="text-[10px] text-[#8A95A5] text-right font-mono">
                  Timestamp: {rec.timestamp}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HEALTH SCORE BREAKDOWN DIALOG MODAL */}
      {showScoreModal && (
        <div className="fixed inset-0 z-50 bg-[#0C1322]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#F5F1E3] text-[#0C1322] w-full max-w-xl rounded-4xl p-6 sm:p-8 shadow-2xl border border-[#D4AF37]/30 animate-fade-in relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setShowScoreModal(false)}
              className="absolute right-6 top-6 p-2 rounded-full bg-[#0C1322]/10 text-[#0C1322] hover:bg-[#0C1322]/20 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5 border-b border-[#0C1322]/10 pb-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#0C1322]/60">
                Score Audit Trail & Factor Explanations
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#0C1322] flex items-center space-x-2">
                <span>Renewal Health Score:</span>
                <span className="text-[#D4AF37] bg-[#0C1322] px-3 py-0.5 rounded-2xl text-xl">
                  {scoreData.overall_score}/100 ({scoreData.grade})
                </span>
              </h3>
            </div>

            <div className="space-y-3">
              {(scoreData.breakdown || []).map((item: HealthScoreFactor, idx: number) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#0C1322]/5 border border-[#0C1322]/10 flex items-start justify-between"
                >
                  <div className="space-y-1 pr-3">
                    <div className="font-serif font-bold text-sm text-[#0C1322]">
                      {item.factor}
                    </div>
                    <p className="text-xs text-[#0C1322]/80 leading-relaxed">
                      {item.reason}
                    </p>
                    <div className="text-[10px] font-mono text-[#0C1322]/60">
                      Evidence: {item.evidence}
                    </div>
                  </div>

                  <span className={`text-sm font-bold font-mono px-2.5 py-1 rounded-xl whitespace-nowrap ${
                    item.impact > 0
                      ? 'bg-emerald-500/10 text-emerald-700'
                      : item.impact < 0
                      ? 'bg-rose-500/10 text-rose-700'
                      : 'bg-gray-500/10 text-gray-700'
                  }`}>
                    {item.impact > 0 ? `+${item.impact}` : item.impact}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-6 flex justify-end">
              <button
                onClick={() => setShowScoreModal(false)}
                className="px-6 py-2.5 bg-[#0C1322] text-[#D4AF37] font-bold text-xs rounded-full cursor-pointer"
              >
                Close Audit Trail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
