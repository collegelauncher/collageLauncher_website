import api from "@/services/axios";

export const getAgents = async (params) => {
  const response = await api.get("/super-admin/agents", { params });
  return response.data.data;
};

export const getAgentById = async (id) => {
  const response = await api.get(`/super-admin/agents/${id}`);
  return response.data.data;
};

export const createAgent = async (data) => {
  const response = await api.post("/super-admin/agents", data);
  return response.data.data;
};

export const updateAgent = async (id, data) => {
  const response = await api.put(`/super-admin/agents/${id}`, data);
  return response.data.data;
};

export const updateAgentStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/agents/${id}/status`, { status });
  return response.data.data;
};

export const updateAgentVerification = async (id, isVerified) => {
  const response = await api.patch(`/super-admin/agents/${id}/verify`, { isVerified });
  return response.data.data;
};

export const deleteAgent = async (id) => {
  const response = await api.delete(`/super-admin/agents/${id}`);
  return response.data.data;
};

export const getAgentStats = async () => {
  const response = await api.get("/super-admin/agents/stats");
  return response.data.data;
};

export const getAgentStudents = async (id, params) => {
  const response = await api.get(`/super-admin/agents/${id}/students`, { params });
  return response.data.data;
};

export const getAgentEarnings = async (id, params) => {
  const response = await api.get(`/super-admin/agents/${id}/earnings`, { params });
  return response.data.data;
};

export const getAgentPayouts = async (id, params) => {
  const response = await api.get(`/super-admin/agents/${id}/payouts`, { params });
  return response.data.data;
};

export const getAgentReferralStats = async (id, params) => {
  const response = await api.get(`/super-admin/agents/${id}/referral-stats`, { params });
  return response.data.data;
};

export const generateReferralLink = async (id) => {
  const response = await api.post(`/super-admin/agents/${id}/referral-link`);
  return response.data.data;
};

export const getAgentCommissions = async (id, params) => {
  const response = await api.get(`/super-admin/agents/${id}/commissions`, { params });
  return response.data.data;
};

export const exportAgents = async (params) => {
  const response = await api.get("/super-admin/agents/export", {
    params: { ...params, format: "csv" },
    responseType: 'blob'
  });
  return response.data;
};