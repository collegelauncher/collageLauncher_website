"use client";
import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthContext } from "@/provider/AuthContext";
import { useSocket } from "@/hooks/useSocket";
import { useRouter } from "next/navigation";
import {
  useDashboardStats,
  useDashboardCharts,
  useSystemHealth
} from "@/feature/dashboard/hooks/useDashboard";
import Button from "@/shared/components/ui/Button";
import toast from 'react-hot-toast';
import {
  RiUserAddLine,
  RiFileList3Line,
  RiSettings4Line,
  RiDownload2Line,
} from "react-icons/ri";
import { getActivityLogs } from "@/feature/notifications/api/notification.service";
import { exportOverviewReport } from "@/feature/reports/api/report.service";

const StatsGrid = dynamic(() => import("@/feature/dashboard/components/StatsGrid"), { ssr: false, loading: () => null });
const ChartsGrid = dynamic(() => import("@/feature/dashboard/components/ChartsGrid"), { ssr: false, loading: () => null });
const HealthMonitor = dynamic(() => import("@/feature/dashboard/components/HealthMonitor"), { ssr: false, loading: () => null });

const DefaultStats = {
  totalUsers: 0,
  monthlyRevenue: 0,
  totalApplications: 0,
  newUsersThisMonth: 0,
  newApplicationsThisMonth: 0,
  totalLeads: 0,
  totalStudents: 0,
  totalColleges: 0,
  totalCounselors: 0,
  totalAgents: 0,
  totalPayments: 0,
  completedPayments: 0,
  pendingPayments: 0,
};

const DefaultCharts = {
  userGrowth: { labels: [], datasets: [{ label: "Users", data: [], borderColor: "#3B82F6", backgroundColor: "rgba(59,130,246,0.1)", fill: true, tension: 0.4 }] },
  revenueTrend: { labels: [], datasets: [{ label: "Revenue (₹)", data: [], borderColor: "#10B981", backgroundColor: "rgba(16,185,129,0.6)", borderRadius: 6 }] },
  applicationStatus: { labels: ["No Data"], datasets: [{ data: [1], backgroundColor: ["#6B7280"], borderColor: "#fff", borderWidth: 2 }] },
  leadSource: { labels: ["No Data"], datasets: [{ data: [1], backgroundColor: ["#6B7280"], borderColor: "#fff", borderWidth: 2 }] },
};

export default function DashboardPage() {
  const { user } = useAuthContext();
  const queryClient = useQueryClient();
  const { subscribe } = useSocket(user?.id);
  const router = useRouter();

  const handleExportReport = async () => {
    try {
      const blob = await exportOverviewReport({});
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `dashboard_report_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Report exported successfully!");
    } catch (error) {
      toast.error("Failed to export report. Please try again.");
    }
  };

  const {
    data: statsData,
    isLoading: statsLoading,
  } = useDashboardStats();

  const {
    data: chartsData,
    isLoading: chartsLoading,
  } = useDashboardCharts({ months: 6 });

  const {
    data: healthData,
  } = useSystemHealth();

  // Live Activity — real data from activity-logs API (with error handling)
  const { data: activityData } = useQuery({
    queryKey: ['activity-logs', { limit: 5 }],
    queryFn: () => getActivityLogs({ limit: 5, page: 1 }),
    refetchInterval: 30000,
    retry: false,
    throwOnError: false,
  });

  const recentActivity = activityData?.data || [];

  // Use fallback values for missing data
  const stats = statsData || DefaultStats;
  const charts = chartsData || DefaultCharts;
  const health = healthData || null;

  // Safe socket subscription - only after user is loaded
  useEffect(() => {
    if (!user?.id) return;
    const unsubscribe = subscribe("dashboard-update", () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
      queryClient.invalidateQueries({ queryKey: ["system-health"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    });
    return () => unsubscribe && unsubscribe();
  }, [subscribe, queryClient, user?.id]);

  // Always render the dashboard - even with empty data
  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Welcome back! Here&apos;s what&apos;s happening today.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleExportReport}
          className="w-auto px-4 gap-2"
        >
          <RiDownload2Line className="text-base" />
          Export Report
        </Button>
      </div>

      {/* Stats Cards Section - always render */}
      <StatsGrid summary={stats} />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Main Charts - 3 columns */}
        <div className="xl:col-span-3 space-y-6">
          <ChartsGrid chartData={charts} />
        </div>

        {/* Sidebar Actions & Activity - 1 column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => router.push('/dashboard/college-approvals')}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-gray-50 text-gray-700 transition-all text-sm font-medium border border-transparent hover:border-gray-100 hover:text-primary-600 group"
              >
                <RiFileList3Line className="text-lg text-blue-500 group-hover:text-primary-600 transition-colors" />
                Verify Pending Colleges
              </button>
              <button
                onClick={() => router.push('/dashboard/counselors')}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-gray-50 text-gray-700 transition-all text-sm font-medium border border-transparent hover:border-gray-100 hover:text-primary-600 group"
              >
                <RiUserAddLine className="text-lg text-green-500 group-hover:text-primary-600 transition-colors" />
                New Counselor Assignment
              </button>
              <button
                onClick={() => router.push('/dashboard/settings')}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-gray-50 text-gray-700 transition-all text-sm font-medium border border-transparent hover:border-gray-100 hover:text-primary-600 group"
              >
                <RiSettings4Line className="text-lg text-orange-500 group-hover:text-primary-600 transition-colors" />
                System Configuration
              </button>
            </div>
          </div>

          {/* Live Activity — real data */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">
              Live Activity
            </h3>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-xs text-gray-400">No recent activity.</p>
              ) : (
                recentActivity.map((act, i) => (
                  <div key={act._id || i} className="flex gap-3 text-xs">
                    <div className="w-1 bg-primary-500 rounded-full h-[30px] mt-0.5" />
                    <div className="flex-1">
                      <p className="text-gray-900 font-semibold">
                        {act.performedBy?.name || (typeof act.user === 'object' ? act.user?.name : act.user) || 'System'}{" "}
                        <span className="font-normal text-gray-500">{act.action}</span>
                      </p>
                      <p className="text-sm text-gray-400 mt-0.5">
                        {act.createdAt
                          ? new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : ''}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* System Health Section - always render */}
      <HealthMonitor health={health} />
    </div>
  );
}
