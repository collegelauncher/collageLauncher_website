"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getOverviewReport,
  exportOverviewReport,
  getStudentsReport,
  exportStudentsReport,
  getRevenueReport,
  exportRevenueReport,
  getAgentsReport,
  exportAgentsReport,
  getCounselorsReport,
  exportCounselorsReport,
  getAdsPerformanceReport,
  exportAdsPerformanceReport
} from "@/feature/reports/api/report.service";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import DataTable from "@/shared/components/ui/DataTable";

import {
  RiDownloadLine,
  RiBarChart2Line,
  RiUserLine,
  RiMoneyRupeeCircleLine,
  RiShieldLine,
  RiTeamLine,
  RiAdvertisementLine,
  RiCalendarLine
} from "react-icons/ri";

const TABS = [
  { id: "overview", label: "Overview", icon: RiBarChart2Line },
  { id: "students", label: "Students", icon: RiUserLine },
  { id: "revenue", label: "Revenue", icon: RiMoneyRupeeCircleLine },
  { id: "agents", label: "Agents", icon: RiShieldLine },
  { id: "counselors", label: "Counselors", icon: RiTeamLine },
  { id: "ads", label: "Ads Performance", icon: RiAdvertisementLine }
];

const formatDate = (dateString) => {
  if (!dateString) return "—";
  try {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch (e) {
    return "—";
  }
};

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: ""
  });

  // =========================
  // Queries
  // =========================

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["reports-overview", dateRange],
    queryFn: () => getOverviewReport(dateRange)
  });

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ["reports-students", dateRange],
    queryFn: () => getStudentsReport(dateRange),
    enabled: activeTab === "students"
  });

  const { data: revenue, isLoading: revenueLoading } = useQuery({
    queryKey: ["reports-revenue", dateRange],
    queryFn: () => getRevenueReport(dateRange),
    enabled: activeTab === "revenue"
  });

  const { data: agents, isLoading: agentsLoading } = useQuery({
    queryKey: ["reports-agents", dateRange],
    queryFn: () => getAgentsReport(dateRange),
    enabled: activeTab === "agents"
  });

  const { data: counselors, isLoading: counselorsLoading } = useQuery({
    queryKey: ["reports-counselors", dateRange],
    queryFn: () => getCounselorsReport(dateRange),
    enabled: activeTab === "counselors"
  });

  const { data: ads, isLoading: adsLoading } = useQuery({
    queryKey: ["reports-ads", dateRange],
    queryFn: () => getAdsPerformanceReport(dateRange),
    enabled: activeTab === "ads"
  });

  // =========================
  // Export
  // =========================

  const exportMutation = useMutation({
    mutationFn: async ({ exportFn, filename }) => {
      const blob = await exportFn(dateRange);

      const url = window.URL.createObjectURL(new Blob([blob]));

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${filename}_${new Date().getTime()}.csv`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  });

  const handleExport = (exportFn, filename) => {
    exportMutation.mutate({
      exportFn,
      filename
    });
  };

  // =========================
  // Overview Stats
  // =========================

  const statItems = [
    {
      label: "Total Students",
      value: overview?.metrics?.totalStudents?.value || 0,
      icon: RiUserLine,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      label: "Total Revenue",
      value: `₹${(
        overview?.metrics?.totalRevenue?.value || 0
      ).toLocaleString()}`,
      icon: RiMoneyRupeeCircleLine,
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    },
    {
      label: "Conversion Rate",
      value: `${overview?.metrics?.conversionRate?.value || 0}%`,
      icon: RiBarChart2Line,
      color: "text-amber-600",
      bg: "bg-amber-50"
    },
    {
      label: "Active Agents",
      value: overview?.metrics?.activeAgents?.value || 0,
      icon: RiShieldLine,
      color: "text-indigo-600",
      bg: "bg-indigo-50"
    }
  ];

  // =========================
  // Common Table Props
  // =========================

  const commonTableProps = {
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    itemsPerPage: 10,
    onPageChange: () => { },
    searchValue: "",
    onSearch: () => { },
    filters: [],
    filterValues: {},
    onFilter: () => { },
    showDetailPanel: false
  };

  // =========================
  // Students
  // =========================

  const studentColumns = useMemo(
    () => [
      {
        key: "name",
        label: "Student",
        render: (item) => {
          const studentName = item.studentId?.userId?.name || "N/A";
          const studentEmail = item.studentId?.userId?.email || "N/A";
          return (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <RiUserLine className="text-lg" />
              </div>

              <div>
                <p className="font-semibold text-gray-900 text-sm">
                  {studentName}
                </p>

                <p className="text-xs text-gray-500">
                  {studentEmail}
                </p>
              </div>
            </div>
          );
        }
      },
      {
        key: "college",
        label: "College",
        render: (item) => (
          <span className="text-sm text-gray-700">
            {item.collegeId?.name || "—"}
          </span>
        )
      },
      {
        key: "status",
        label: "Status",
        render: (item) => (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
              item.status === "active" || item.status === "enrolled" || item.status === "approved"
                ? "bg-emerald-50 text-emerald-600"
                : "bg-amber-50 text-amber-600"
            }`}
          >
            {item.status}
          </span>
        )
      },
      {
        key: "created",
        label: "Created",
        render: (item) => (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <RiCalendarLine />
            {formatDate(item.createdAt)}
          </div>
        )
      }
    ],
    []
  );

  // =========================
  // Revenue
  // =========================

  const revenueColumns = useMemo(
    () => [
      {
        key: "date",
        label: "Date",
        render: (item) => (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <RiCalendarLine />
            {formatDate(item.createdAt)}
          </div>
        )
      },
      {
        key: "amount",
        label: "Amount",
        render: (item) => (
          <p className="font-bold text-gray-900">
            ₹{item.amount?.toLocaleString()}
          </p>
        )
      },
      {
        key: "type",
        label: "Type",
        render: (item) => (
          <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2 py-1 rounded-lg">
            {item.source || item.type}
          </span>
        )
      },
      {
        key: "status",
        label: "Status",
        render: (item) => (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${item.status === "success"
              ? "bg-emerald-50 text-emerald-600"
              : "bg-amber-50 text-amber-600"
              }`}
          >
            {item.status}
          </span>
        )
      },
      {
        key: "reference",
        label: "Reference",
        render: (item) => (
          <span className="text-sm text-gray-700">
            {item.description || item.referenceId || "—"}
          </span>
        )
      }
    ],
    []
  );

  // =========================
  // Agents
  // =========================

  const agentColumns = useMemo(
    () => [
      {
        key: "name",
        label: "Agent",
        render: (item) => (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <RiShieldLine className="text-lg" />
            </div>

            <div>
              <p className="font-semibold text-gray-900 text-sm">
                {item.name}
              </p>

              <p className="text-xs text-gray-500">
                {item.email}
              </p>
            </div>
          </div>
        )
      },
      {
        key: "students",
        label: "Students",
        render: (item) => (
          <span className="font-semibold text-gray-900">
            {item.studentsCount}
          </span>
        )
      },
      {
        key: "revenue",
        label: "Revenue",
        render: (item) => (
          <span className="font-semibold text-emerald-600">
            ₹{item.revenue?.toLocaleString()}
          </span>
        )
      },
      {
        key: "commission",
        label: "Commission",
        render: (item) => (
          <span className="font-semibold text-blue-600">
            ₹{item.commission?.toLocaleString()}
          </span>
        )
      }
    ],
    []
  );

  // =========================
  // Counselors
  // =========================

  const counselorColumns = useMemo(
    () => [
      {
        key: "name",
        label: "Counselor",
        render: (item) => (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <RiTeamLine className="text-lg" />
            </div>

            <div>
              <p className="font-semibold text-gray-900 text-sm">
                {item.name}
              </p>

              <p className="text-xs text-gray-500">
                {item.email}
              </p>
            </div>
          </div>
        )
      },
      {
        key: "studentsAssigned",
        label: "Students",
        render: (item) => (
          <span className="font-semibold text-gray-900">
            {item.studentsAssigned}
          </span>
        )
      },
      {
        key: "leads",
        label: "Leads",
        render: (item) => (
          <span className="font-semibold text-gray-900">
            {item.leads}
          </span>
        )
      },
      {
        key: "status",
        label: "Status",
        render: (item) => (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${item.status === "active"
              ? "bg-emerald-50 text-emerald-600"
              : "bg-gray-100 text-gray-500"
              }`}
          >
            {item.status}
          </span>
        )
      }
    ],
    []
  );

  // =========================
  // Ads
  // =========================

  const adsColumns = useMemo(
    () => [
      {
        key: "campaign",
        label: "Campaign",
        render: (item) => (
          <div>
            <p className="font-semibold text-gray-900 text-sm">
              {item.adName || item.campaign}
            </p>

            <p className="text-xs text-gray-500">
              {item.platform}
            </p>
          </div>
        )
      },
      {
        key: "impressions",
        label: "Impressions",
        render: (item) => (
          <span className="font-semibold text-gray-900">
            {item.impressions?.toLocaleString()}
          </span>
        )
      },
      {
        key: "clicks",
        label: "Clicks",
        render: (item) => (
          <span className="font-semibold text-gray-900">
            {item.clicks?.toLocaleString()}
          </span>
        )
      },
      {
        key: "spend",
        label: "Spend",
        render: (item) => (
          <span className="font-semibold text-rose-600">
            ₹{item.spend?.toLocaleString()}
          </span>
        )
      },
      {
        key: "conversions",
        label: "Conversions",
        render: (item) => (
          <span className="font-semibold text-emerald-600">
            {item.conversions}
          </span>
        )
      }
    ],
    []
  );

  // =========================
  // Loading
  // =========================

  const LoadingState = () => (
    <div className="animate-pulse space-y-4">
      <div className="h-32 bg-gray-200 rounded-2xl" />
      <div className="h-96 bg-gray-200 rounded-2xl" />
    </div>
  );

  // =========================
  // Render Content
  // =========================

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        if (overviewLoading) return <LoadingState />;

        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {statItems.map((item, index) => (
                <Card
                  key={index}
                  className="p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-12 w-12 rounded-2xl flex items-center justify-center ${item.bg}`}
                    >
                      <item.icon
                        className={`text-2xl ${item.color}`}
                      />
                    </div>

                    <div>
                      <p className="text-2xl font-black text-gray-900">
                        {item.value}
                      </p>

                      <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                        {item.label}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Overview Summary
                  </h3>

                  <p className="text-sm text-gray-500">
                    Platform analytics summary
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-2xl p-5 text-center">
                  <p className="text-3xl font-black text-gray-900">
                    {overview?.metrics?.newStudents || 0}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    New Students
                  </p>
                </div>

                <div className="bg-gray-50 rounded-2xl p-5 text-center">
                  <p className="text-3xl font-black text-gray-900">
                    ₹
                    {(
                      overview?.metrics?.revenueThisMonth || 0
                    ).toLocaleString()}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    This Month Revenue
                  </p>
                </div>

                <div className="bg-gray-50 rounded-2xl p-5 text-center">
                  <p className="text-3xl font-black text-gray-900">
                    {overview?.metrics?.activeCounselors || 0}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Active Counselors
                  </p>
                </div>

                <div className="bg-gray-50 rounded-2xl p-5 text-center">
                  <p className="text-3xl font-black text-gray-900">
                    ₹
                    {(
                      overview?.metrics?.payoutPending || 0
                    ).toLocaleString()}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Pending Payouts
                  </p>
                </div>
              </div>
            </Card>
          </div>
        );

      case "students":
        if (studentsLoading) return <LoadingState />;

        return (
          <DataTable
            {...commonTableProps}
            data={students?.data || []}
            columns={studentColumns}
            isLoading={studentsLoading}
            searchPlaceholder="Search students..."
            emptyMessage="No students report found"
            tableId="students-report"
            onExport={() =>
              handleExport(
                exportStudentsReport,
                "students_report"
              )
            }
            isExporting={exportMutation.isPending}
          />
        );

      case "revenue":
        if (revenueLoading) return <LoadingState />;

        return (
          <DataTable
            {...commonTableProps}
            data={revenue?.data || []}
            columns={revenueColumns}
            isLoading={revenueLoading}
            searchPlaceholder="Search revenue..."
            emptyMessage="No revenue report found"
            tableId="revenue-report"
            onExport={() =>
              handleExport(
                exportRevenueReport,
                "revenue_report"
              )
            }
            isExporting={exportMutation.isPending}
          />
        );

      case "agents":
        if (agentsLoading) return <LoadingState />;

        return (
          <DataTable
            {...commonTableProps}
            data={agents?.data || []}
            columns={agentColumns}
            isLoading={agentsLoading}
            searchPlaceholder="Search agents..."
            emptyMessage="No agents report found"
            tableId="agents-report"
            onExport={() =>
              handleExport(exportAgentsReport, "agents_report")
            }
            isExporting={exportMutation.isPending}
          />
        );

      case "counselors":
        if (counselorsLoading) return <LoadingState />;

        return (
          <DataTable
            {...commonTableProps}
            data={counselors?.data || []}
            columns={counselorColumns}
            isLoading={counselorsLoading}
            searchPlaceholder="Search counselors..."
            emptyMessage="No counselors report found"
            tableId="counselors-report"
            onExport={() =>
              handleExport(
                exportCounselorsReport,
                "counselors_report"
              )
            }
            isExporting={exportMutation.isPending}
          />
        );

      case "ads":
        if (adsLoading) return <LoadingState />;

        return (
          <DataTable
            {...commonTableProps}
            data={ads?.data || []}
            columns={adsColumns}
            isLoading={adsLoading}
            searchPlaceholder="Search campaigns..."
            emptyMessage="No ads report found"
            tableId="ads-report"
            onExport={() =>
              handleExport(
                exportAdsPerformanceReport,
                "ads_performance_report"
              )
            }
            isExporting={exportMutation.isPending}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Reports & Analytics
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            View platform metrics, reports & analytics
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2">
            <RiCalendarLine className="text-gray-400" />

            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) =>
                setDateRange((prev) => ({
                  ...prev,
                  startDate: e.target.value
                }))
              }
              className="outline-none text-sm bg-transparent"
            />

            <span className="text-gray-300">—</span>

            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) =>
                setDateRange((prev) => ({
                  ...prev,
                  endDate: e.target.value
                }))
              }
              className="outline-none text-sm bg-transparent"
            />
          </div>

          <Button
            variant="outline"
            onClick={() =>
              handleExport(
                exportOverviewReport,
                "overview_report"
              )
            }
            loading={exportMutation.isPending}
            icon={<RiDownloadLine />}
          >
            Export Overview
          </Button>
        </div>
      </div>

      {/* Tabs */}

      <Card className="p-2 border border-gray-100 shadow-sm overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {TABS.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === tab.id
                  ? "bg-primary-600 text-white shadow-lg shadow-primary-100"
                  : "text-gray-600 hover:bg-gray-100"
                  }`}
              >
                <Icon className="text-lg" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Content */}

      {renderContent()}
    </div>
  );
};

export default ReportsPage;

