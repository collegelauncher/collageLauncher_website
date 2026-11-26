import api from "@/services/axios";

export const getGstReports = async (params) => {
  const response = await api.get("/super-admin/gst-reports", { params });
  return response.data.data;
};

export const getRevenueReport = async (params) => {
  const response = await api.get("/super-admin/revenue", { params });
  return response.data.data;
};