import api from "@/services/axios";

export const getCommissions = async (params) => {
  const response = await api.get("/super-admin/commissions", { params });
  return response.data.data;
};

export const getCommissionById = async (id) => {
  const response = await api.get(`/super-admin/commissions/${id}`);
  return response.data.data;
};

export const getCommissionStats = async () => {
  const response = await api.get("/super-admin/commissions/stats");
  return response.data.data;
};

export const approveCommission = async (id) => {
  const response = await api.patch(`/super-admin/commissions/${id}/approve`);
  return response.data.data;
};

export const rejectCommission = async (id, reason) => {
  const response = await api.patch(`/super-admin/commissions/${id}/reject`, { reason });
  return response.data.data;
};

export const payCommission = async (id) => {
  const response = await api.patch(`/super-admin/commissions/${id}/pay`);
  return response.data.data;
};