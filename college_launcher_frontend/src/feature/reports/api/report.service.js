import api from "@/services/axios";

export const getOverviewReport = async (params) => {
  const response = await api.get("/super-admin/reports/overview", { params });
  return response.data.data;
};

export const exportOverviewReport = async (params) => {
  const response = await api.get("/super-admin/reports/overview/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

export const getStudentsReport = async (params) => {
  const response = await api.get("/super-admin/reports/students", { params });
  return response.data.data;
};

export const generateStudentsReport = async (params) => {
  const response = await api.post("/super-admin/reports/students/generate", params);
  return response.data.data;
};

export const exportStudentsReport = async (params) => {
  const response = await api.get("/super-admin/reports/students/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

export const getRevenueReport = async (params) => {
  const response = await api.get("/super-admin/reports/revenue", { params });
  return response.data.data;
};

export const generateRevenueReport = async (params) => {
  const response = await api.post("/super-admin/reports/revenue/generate", params);
  return response.data.data;
};

export const exportRevenueReport = async (params) => {
  const response = await api.get("/super-admin/reports/revenue/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

export const getAgentsReport = async (params) => {
  const response = await api.get("/super-admin/reports/agents", { params });
  return response.data.data;
};

export const generateAgentsReport = async (params) => {
  const response = await api.post("/super-admin/reports/agents/generate", params);
  return response.data.data;
};

export const exportAgentsReport = async (params) => {
  const response = await api.get("/super-admin/reports/agents/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

export const getCounselorsReport = async (params) => {
  const response = await api.get("/super-admin/reports/counselors", { params });
  return response.data.data;
};

export const exportCounselorsReport = async (params) => {
  const response = await api.get("/super-admin/reports/counselors/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

export const generateCounselorsReport = async (params) => {
  const response = await api.post("/super-admin/reports/counselors/generate", params);
  return response.data.data;
};

export const getAdsPerformanceReport = async (params) => {
  const response = await api.get("/super-admin/reports/ads-performance", { params });
  return response.data.data;
};

export const exportAdsPerformanceReport = async (params) => {
  const response = await api.get("/super-admin/reports/ads-performance/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};