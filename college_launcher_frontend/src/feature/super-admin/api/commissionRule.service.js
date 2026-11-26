import api from "@/services/axios";

export const getCommissionRules = async () => {
  const response = await api.get("/super-admin/commission-rules");
  return response.data.data;
};

export const getCommissionRuleById = async (id) => {
  const response = await api.get(`/super-admin/commission-rules/${id}`);
  return response.data.data;
};

export const createCommissionRule = async (data) => {
  const response = await api.post("/super-admin/commission-rules", data);
  return response.data.data;
};

export const updateCommissionRule = async (id, data) => {
  const response = await api.put(`/super-admin/commission-rules/${id}`, data);
  return response.data.data;
};

export const deleteCommissionRule = async (id) => {
  const response = await api.delete(`/super-admin/commission-rules/${id}`);
  return response.data.data;
};