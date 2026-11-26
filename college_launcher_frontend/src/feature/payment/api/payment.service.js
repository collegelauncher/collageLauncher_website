import api from "@/services/axios";

export const getPayments = async (params) => {
  const response = await api.get("/super-admin/payments", { params });
  return response.data.data;
};

export const getPaymentById = async (id) => {
  const response = await api.get(`/super-admin/payments/${id}`);
  return response.data.data;
};

export const getPaymentStats = async () => {
  const response = await api.get("/super-admin/payments/stats");
  return response.data.data;
};

export const updatePaymentStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/payments/${id}/status`, { status });
  return response.data.data;
};

export const processRefund = async (data) => {
  const response = await api.post("/super-admin/payments/refund", data);
  return response.data.data;
};

export const exportPayments = async (params) => {
  const response = await api.get("/super-admin/payments/export", {
    params: { ...params, format: "csv" },
    responseType: 'blob'
  });
  return response.data;
};