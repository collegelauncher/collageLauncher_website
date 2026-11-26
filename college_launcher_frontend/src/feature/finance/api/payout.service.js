import api from "@/services/axios";

export const getPayouts = async (params) => {
  const response = await api.get("/super-admin/payouts", { params });
  return response.data.data;
};

export const getPayoutById = async (id) => {
  const response = await api.get(`/super-admin/payouts/${id}`);
  return response.data.data;
};

export const approvePayout = async (id) => {
  const response = await api.patch(`/super-admin/payouts/${id}/approve`);
  return response.data.data;
};

export const rejectPayout = async (id, reason) => {
  const response = await api.patch(`/super-admin/payouts/${id}/reject`, { reason });
  return response.data.data;
};

export const processPayout = async (id) => {
  const response = await api.patch(`/super-admin/payouts/${id}/process`);
  return response.data.data;
};

export const getPayoutStats = async () => {
  const response = await api.get("/super-admin/payouts/stats");
  return response.data.data;
};