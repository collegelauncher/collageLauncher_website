import api from "@/services/axios";
import apiPublic from "@/services/axiosPublic";

export const getLeads = async (params) => {
  const response = await api.get("/super-admin/leads", { params });
  return response.data.data;
};

export const getLeadById = async (id) => {
  const response = await api.get(`/super-admin/leads/${id}`);
  return response.data.data;
};

export const createLead = async (data) => {
  const response = await apiPublic.post("/public/leads", data);
  return response.data.data;
};

export const updateLead = async (id, data) => {
  const response = await api.put(`/super-admin/leads/${id}`, data);
  return response.data.data;
};

export const updateLeadStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/leads/${id}/status`, { status });
  return response.data.data;
};

export const assignLead = async (id, assignedToId) => {
  const response = await api.patch(`/super-admin/leads/${id}/assign`, { assignedToId });
  return response.data.data;
};

export const deleteLead = async (id) => {
  const response = await api.delete(`/super-admin/leads/${id}`);
  return response.data.data;
};

export const getLeadStats = async () => {
  const response = await api.get("/super-admin/leads/stats");
  return response.data.data;
};

export const exportLeads = async (params) => {
  const response = await api.get("/super-admin/leads/export", {
    params: { ...params, format: "csv" },
    responseType: 'blob'
  });
  return response.data;
};