import api from "@/services/axios";

export const getRoles = async (params) => {
  const response = await api.get("/super-admin/roles", { params });
  return response.data.data;
};

export const getRoleByValue = async (value) => {
  const response = await api.get(`/super-admin/roles/${value}`);
  return response.data.data;
};

export const createRole = async (data) => {
  const response = await api.post("/super-admin/roles", data);
  return response.data.data;
};

export const updateRole = async (value, data) => {
  const response = await api.put(`/super-admin/roles/${value}`, data);
  return response.data.data;
};

export const deleteRole = async (value) => {
  const response = await api.delete(`/super-admin/roles/${value}`);
  return response.data.data;
};

export const getPermissions = async (params) => {
  const response = await api.get("/super-admin/permissions", { params });
  return response.data.data;
};

export const updateRolePermissions = async (value, permissions) => {
  const response = await api.put(`/super-admin/roles/${value}/permissions`, { permissions });
  return response.data.data;
};
