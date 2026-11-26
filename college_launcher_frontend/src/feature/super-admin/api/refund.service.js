import api from "@/services/axios";

export const getRefunds = async (params) => {
  const response = await api.get("/super-admin/refunds", { params });
  return response.data.data ?? response.data;
};

export const getRefundById = async (id) => {
  const response = await api.get(`/super-admin/refunds/${id}`);
  return response.data.data;
};

export const updateRefundStatus = async (id, status, remarks = "") => {
  const response = await api.patch(`/super-admin/refunds/${id}/status`, { status, remarks });
  return response.data.data;
};

export const exportRefunds = async (params) => {
  const response = await api.get("/super-admin/refunds/export", {
    params: { ...params, format: "csv" },
    responseType: 'blob'
  });
  return response.data;
};

export const getRefundStats = async () => {
  const response = await api.get("/super-admin/refunds/stats");
  return response.data.data ?? response.data;
};