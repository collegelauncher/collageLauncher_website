import api from "@/services/axios";

export const getDashboardStats = async (params) => {
  const response = await api.get("/super-admin/dashboard/stats", { params });
  return response.data.data || response.data;
};

const COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#EF4444",
  "#10B981",
  "#06B6D4",
  "#F59E0B",
];

const buildChartJsData = (labels, data, opts = {}) => ({
  labels,
  datasets: [
    {
      label: opts.label || "",
      data,
      borderColor: opts.borderColor || COLORS[0],
      backgroundColor: opts.backgroundColor || `${COLORS[0]}33`,
      fill: opts.fill ?? false,
      tension: opts.tension ?? 0,
      borderRadius: opts.borderRadius ?? 0,
      pointRadius: opts.pointRadius ?? 3,
      pointBackgroundColor: opts.pointColor || COLORS[0],
    },
  ],
});

const PIE_COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#EF4444",
  "#10B981",
];

const buildPieData = (labels, data) => ({
  labels,
  datasets: [
    {
      data,
      backgroundColor: PIE_COLORS,
      borderColor: "#fff",
      borderWidth: 2,
    },
  ],
});

export const getDashboardCharts = async (params) => {
  const response = await api.get("/super-admin/dashboard/charts", { params });
  const raw = response.data.data || response.data;

  // Safe defaults - handle missing/undefined data
  const months = raw?.months || [];
  const users = raw?.users || [];
  const revenue = raw?.revenue || [];
  const applications = Array.isArray(raw?.applications) ? raw.applications : [];
  const leads = Array.isArray(raw?.leads) ? raw.leads : [];

  return {
    userGrowth: buildChartJsData(months, users, {
      label: "Users",
      borderColor: "#3B82F6",
      backgroundColor: "rgba(59,130,246,0.1)",
      fill: true,
      tension: 0.4,
    }),
    revenueTrend: buildChartJsData(months, revenue, {
      label: "Revenue (₹)",
      borderColor: "#10B981",
      backgroundColor: "rgba(16,185,129,0.6)",
      borderRadius: 6,
    }),
    applicationStatus: buildPieData(
      months.length > 0 ? months : ["No Data"],
      applications.every((v) => v === 0) && applications.length > 0 ? [1] : applications.length > 0 ? applications : [1]
    ),
    leadSource: buildPieData(
      months.length > 0 ? months : ["No Data"],
      leads.every((v) => v === 0) && leads.length > 0 ? [1] : leads.length > 0 ? leads : [1]
    ),
  };
};

export const getDashboardSummary = async () => {
  const response = await api.get("/super-admin/dashboard/summary");
  return response.data.data || response.data;
};

export const getSystemHealth = async () => {
  const response = await api.get("/super-admin/dashboard/health");
  return response.data.data || response.data;
};
