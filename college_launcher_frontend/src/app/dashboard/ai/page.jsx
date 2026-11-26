"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import {
  RiRobot2Line,
  RiLightbulbFlashLine,
  RiLoader4Line,
  RiErrorWarningLine,
  RiArrowUpLine,
  RiSettings4Line,
  RiSaveLine,
  RiRefreshLine,
  RiBarChartBoxLine,
  RiBookOpenLine,
  RiCalendarLine,
  RiSettingsLine,
} from "react-icons/ri";
import * as aiService from "@/feature/ai/api/ai.service";

const emptySettings = { academics: 40, entrance: 30, location: 20, budget: 10 };

const severityStyles = {
  critical: { label: "Critical",  badge: "bg-red-500",   bg: "bg-red-50",   text: "text-red-600",   iconColor: "#DC2626" },
  warning:  { label: "Warning",   badge: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-600", iconColor: "#D97706" },
  info:     { label: "Info",      badge: "bg-blue-500",  bg: "bg-blue-50",  text: "text-blue-600",  iconColor: "#2563EB" },
  success:  { label: "Success",   badge: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-600", iconColor: "#059669" },
};

/* ─── Insight Card ─── */
function InsightCard({ insight }) {
  const s = severityStyles[insight.severity] || severityStyles.info;

  return (
    <Card className="p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${s.bg} border border-gray-100`}>
          <RiLightbulbFlashLine style={{ color: s.iconColor }} className="text-lg" />
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white ${s.badge}`}>
          {s.label}
        </span>
      </div>
      <h3 className="font-bold text-gray-900 text-sm mb-1">{insight.title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed">{insight.description}</p>
      {insight.action && (
        <p className="text-xs font-semibold text-primary-600 mt-2">{insight.action}</p>
      )}
    </Card>
  );
}

/* ─── AI Insights Section ─── */
function AIInsightsSection() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["ai-insights", { limit: 6 }],
    queryFn: () => aiService.getAiInsights({ limit: 6 }),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <RiLoader4Line className="text-4xl animate-spin text-primary-600" />
        <p className="text-sm font-medium text-gray-500 mt-3">Generating insights...</p>
      </div>
    );
  }
  if (isError) {
    return (
      <Card className="p-8">
        <div className="flex flex-col items-center gap-3">
          <RiErrorWarningLine className="text-4xl text-red-400" />
          <p className="text-sm font-medium text-gray-500">Failed to load insights</p>
          <Button variant="outline" size="sm" icon={<RiRefreshLine />} onClick={() => refetch()}>Retry</Button>
        </div>
      </Card>
    );
  }

  // Flatten nested structure: data.insights[].data.insights
  const rawGroups = data?.insights || [];
  const insights = rawGroups.flatMap((group) => group?.data?.insights || []);
  const summary = rawGroups[0]?.data?.summary || "";

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-gray-900">AI Platform Insights</h2>
          <p className="text-xs font-medium text-gray-500 mt-0.5">Latest AI-generated insights for your platform</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={<RiRefreshLine className={isFetching ? "animate-spin" : ""} />}
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Refresh
        </Button>
      </div>
      {summary && (
        <Card className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
          <p className="text-sm font-semibold text-gray-900 leading-relaxed">{summary}</p>
        </Card>
      )}
      {insights.length === 0 ? (
        <Card className="p-8">
          <p className="text-sm text-gray-400 text-center">No insights available yet.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {insights.map((insight, i) => (
            <InsightCard key={i} insight={insight} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Recommendation Settings Card ─── */
function RecommendSettingsCard() {
  const queryClient = useQueryClient();
  const { data: settingsData, isLoading } = useQuery({
    queryKey: ["recommendation-settings"],
    queryFn: aiService.getRecommendationSettings
  });

  const [draft, setDraft] = useState({ ...emptySettings });
  const [isSaved, setIsSaved] = useState(false);

  React.useEffect(() => {
    if (settingsData) {
      setDraft({
        academics: settingsData.academics ?? emptySettings.academics,
        entrance: settingsData.entrance ?? emptySettings.entrance,
        location: settingsData.location ?? emptySettings.location,
        budget: settingsData.budget ?? emptySettings.budget,
      });
    }
  }, [settingsData]);

  const mutation = useMutation({
    mutationFn: aiService.updateRecommendationSettings,
    onSuccess: () => {
      setIsSaved(true);
      queryClient.invalidateQueries({ queryKey: ["recommendation-settings"] });
    },
  });

  const sum = draft.academics + draft.entrance + draft.location + draft.budget;
  const isValid = sum === 100;

  const handleSave = () => {
    if (!isValid) return;
    mutation.mutate(draft);
    setTimeout(() => setIsSaved(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <RiLoader4Line className="text-4xl animate-spin text-primary-600" />
        <p className="text-sm font-medium text-gray-500 mt-3">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <RiSettings4Line className="text-gray-400" />
        <h2 className="text-lg font-black text-gray-900">Recommendation Settings</h2>
      </div>
      <Card className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <RiSettingsLine className="text-gray-400" />
            <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Recommendation Weights</h3>
          </div>
          {isSaved && <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Saved</span>}
        </div>
        <div className="space-y-4">
          {[
            { key: "academics", label: "Academics (Grades)" },
            { key: "entrance",  label: "Entrance Exam Score" },
            { key: "location",  label: "Location Preference" },
            { key: "budget",    label: "Budget / Fees" },
          ].map((f) => (
            <div key={f.key}>
              <label className="flex items-center justify-between text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">
                <span>{f.label}</span>
                <span className="text-gray-900">{draft[f.key]}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={draft[f.key]}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, [f.key]: Number(e.target.value) }))
                }
                className="w-full h-2 rounded-full appearance-none bg-gray-200 cursor-pointer"
                style={{ accentColor: "#3B82F6" }}
              />
            </div>
          ))}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <span
              className={`text-xs font-bold ${isValid ? "text-emerald-600" : "text-red-500"}`}
            >
              Total: {sum}% {!isValid && "— must equal 100%"}
            </span>
            <Button
              variant="primary"
              size="sm"
              icon={<RiSaveLine />}
              onClick={handleSave}
              disabled={!isValid || mutation.isPending}
              loading={mutation.isPending}
            >
              Save Settings
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ─── Predictive Analytics Section ─── */
function PredictiveSection() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["predictive-analytics"],
    queryFn: () => aiService.getPredictiveAnalytics({}),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <RiLoader4Line className="text-4xl animate-spin text-gray-400" />
        <p className="text-sm font-medium text-gray-500 mt-3">Loading predictive analytics...</p>
      </div>
    );
  }
  if (isError) {
    return (
      <Card className="p-8">
        <div className="flex flex-col items-center gap-3">
          <RiErrorWarningLine className="text-4xl text-red-400" />
          <p className="text-sm font-medium text-gray-500">Failed to load analytics</p>
          <Button variant="outline" size="sm" icon={<RiRefreshLine />} onClick={() => refetch()}>Retry</Button>
        </div>
      </Card>
    );
  }

  const summary = data?.summary || {};
  const charts = data?.charts || {};
  const accuracy = summary.overallPredictionAccuracy ?? 0;
  const trendAnalysis = summary.trendAnalysis || "stable";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RiBarChartBoxLine className="text-gray-400" />
          <h2 className="text-lg font-black text-gray-900">Predictive Analytics</h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={<RiRefreshLine className={isFetching ? "animate-spin" : ""} />}
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center bg-blue-50 border border-gray-100">
              <RiBarChartBoxLine className="text-lg text-blue-600" />
            </div>
            <div>
              <p className="text-lg font-black text-gray-900">{accuracy}%</p>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Prediction Accuracy</p>
            </div>
          </div>
        </Card>

        <Card className="p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center bg-purple-50 border border-gray-100">
              <RiCalendarLine className="text-lg text-purple-600" />
            </div>
            <div>
              <p className="text-lg font-black text-gray-900">{summary.totalPredictionsRan ?? 0}</p>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Predictions Run</p>
            </div>
          </div>
        </Card>

        <Card className="p-5 hover:shadow-md transition-shadow lg:col-span-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center bg-emerald-50 border border-gray-100">
              <RiArrowUpLine className="text-lg text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate capitalize">{trendAnalysis}</p>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Trend Analysis</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      {(charts.courseDemandTrends?.length > 0 || charts.admissionProbabilityDistribution?.length > 0) && (
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {charts.courseDemandTrends?.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Course Demand Trends</h3>
                <div className="space-y-2">
                  {charts.courseDemandTrends.map((item, i) => (
                    <TrendBar key={i} label={item.course || item._id || `Course ${i + 1}`} value={item.demand || item.count || 0} color="bg-blue-500" />
                  ))}
                </div>
              </div>
            )}
            {charts.admissionProbabilityDistribution?.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Admission Probability</h3>
                <div className="space-y-2">
                  {charts.admissionProbabilityDistribution.map((item, i) => (
                    <TrendBar key={i} label={item.range || item._id || `Range ${i + 1}`} value={item.count || item.value || 0} color="bg-emerald-500" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

/* ─── Trend Bar Helper ─── */
function TrendBar({ label, value, color }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-gray-600">{label}</span>
        <span className="text-xs font-bold text-gray-900">{value}</span>
      </div>
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} />
      </div>
    </div>
  );
}

/* ─── Trend Section ─── */
function TrendSection({ label, trends }) {
  if (!trends || trends.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="font-bold text-sm text-gray-900 mb-4 uppercase tracking-wider">{label}</h3>
        <p className="text-xs text-gray-400 text-center py-4">No data available</p>
      </Card>
    );
  }

  const maxVal = Math.max(...trends.map((t) => t.value || t.count || 0), 1);
  const total = trends.reduce((sum, t) => sum + (t.value || t.count || 0), 0);

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider">{label}</h3>
        <span className="text-xs font-bold text-gray-400">Total: {total}</span>
      </div>
      <div className="space-y-2">
        {trends.map((t, i) => {
          const val = t.value || t.count || 0;
          const pct = Math.round((val / maxVal) * 100);
          return (
            <div key={i}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-600">{t._id || t.period || t.label || `Item ${i + 1}`}</span>
                <span className="text-xs font-bold text-gray-900">{val}</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ─── Trend Analysis Section ─── */
function TrendSectionAll() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["ai-trends", { groupBy: "weekly" }],
    queryFn: () => aiService.getTrends({ groupBy: "weekly" }),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <RiLoader4Line className="text-4xl animate-spin text-gray-400" />
        <p className="text-sm font-medium text-gray-500 mt-3">Loading trends...</p>
      </div>
    );
  }
  if (isError) {
    return (
      <Card className="p-8">
        <div className="flex flex-col items-center gap-3">
          <RiErrorWarningLine className="text-4xl text-red-400" />
          <p className="text-sm font-medium text-gray-500">Failed to load trends</p>
          <Button variant="outline" size="sm" icon={<RiRefreshLine />} onClick={() => refetch()}>Retry</Button>
        </div>
      </Card>
    );
  }

  // Map new API keys to section labels
  const sections = [
    { label: "Lead Trends",        data: data?.leads || [] },
    { label: "Application Trends", data: data?.applications || [] },
    { label: "Payment Trends",     data: data?.payments || [] },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RiArrowUpLine className="text-gray-400" />
          <h2 className="text-lg font-black text-gray-900">Trend Analysis</h2>
        </div>
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Group by: Weekly</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sections.map((section, i) => (
          <TrendSection key={i} label={section.label} trends={section.data} />
        ))}
      </div>
    </div>
  );
}

/* ─── Student Recommendations Section ─── */
function StudentRecommendations() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["student-recommendations"],
    queryFn: aiService.getStudentRecommendations,
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex justify-center py-8">
          <RiLoader4Line className="text-3xl animate-spin text-gray-400" />
        </div>
      </Card>
    );
  }
  if (isError) return null;
  const recs = data?.recommendations || [];

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <RiBookOpenLine className="text-gray-400" />
          <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Your Recommendations</h3>
        </div>
        <span className="text-xs font-bold text-gray-500">{recs.length} found</span>
      </div>
      <div className="space-y-3">
        {recs.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No recommendations available yet.</p>
        ) : (
          recs.map((r, i) => {
            const collegeName = r.collegeName || r.college?.name || "College";
            const matchScore = r.matchScore ?? 0;
            const reason = r.reason || r.reasons?.join(", ") || "Matched based on profile";
            const strengths = r.strengths || r.college?.facilities || [];
            return (
              <div key={i} className="p-4 rounded-xl border border-gray-100 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-sm text-gray-900">{collegeName}</h4>
                  <span className="text-xs font-black text-primary-600">{matchScore}%</span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed mb-2">{reason}</p>
                <div className="flex flex-wrap gap-1.5">
                  {strengths.map((s, j) => (
                    <span key={j} className="text-[10px] font-semibold bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}

/* ─── Page Header ─── */
function PageHeader() {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-primary-50 border border-gray-100 flex items-center justify-center">
            <RiRobot2Line className="text-lg text-primary-600" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">AI & Predictive</h1>
        </div>
        <p className="text-sm text-gray-500 font-medium mt-1">
          AI-powered insights, predictive analytics, trend analysis, and college recommendations.
        </p>
      </div>
    </div>
  );
}

/* ─── Tab Bar ─── */
function TabBar({ activeSection, onTabChange }) {
  const tabs = [
    { id: "insights",      label: "Insights",      icon: RiLightbulbFlashLine },
    { id: "settings",      label: "Settings",      icon: RiSettings4Line },
    { id: "predictive",    label: "Analytics",     icon: RiBarChartBoxLine },
    { id: "trends",        label: "Trends",        icon: RiArrowUpLine },
    { id: "recommendations", label: "Student Recs", icon: RiBookOpenLine },
  ];

  return (
    <Card className="!p-1.5">
      <div className="flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              activeSection === t.id
                ? "bg-primary-600 text-white shadow-md shadow-primary-100"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            }`}
          >
            <t.icon className="text-sm" />
            {t.label}
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ─── Default Page Export ─── */
export default function AIPage() {
  const [activeSection, setActiveSection] = useState("insights");

  return (
    <div className="space-y-8 pb-10">
      <PageHeader />
      <TabBar activeSection={activeSection} onTabChange={setActiveSection} />

      {activeSection === "insights"       && <AIInsightsSection />}
      {activeSection === "settings"       && <RecommendSettingsCard />}
      {activeSection === "predictive"     && <PredictiveSection />}
      {activeSection === "trends"         && <TrendSectionAll />}
      {activeSection === "recommendations" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <RiBookOpenLine className="text-gray-400" />
            <h2 className="text-lg font-black text-gray-900">Student College Recommendations</h2>
          </div>
          <StudentRecommendations />
        </div>
      )}
    </div>
  );
}
