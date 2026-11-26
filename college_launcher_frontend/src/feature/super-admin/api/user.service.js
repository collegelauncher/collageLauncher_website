import api from "@/services/axios";

export const getUsers = async (params) => {
  const response = await api.get("/super-admin/users", { params });
  return response.data.data || response.data;
};

export const getUserStats = async () => {
  const response = await api.get("/super-admin/users/stats");
  return response.data.data || response.data;
};

export const getUserById = async (id) => {
  const response = await api.get(`/super-admin/users/${id}`);
  return response.data.data;
};

export const createUser = async (data) => {
  const response = await api.post("/super-admin/users", data);
  return response.data.data;
};

export const updateUser = async (id, data) => {
  const response = await api.put(`/super-admin/users/${id}`, data);
  return response.data.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/super-admin/users/${id}`);
  return response.data.data;
};

export const updateUserStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/users/${id}/status`, { status });
  return response.data.data;
};

export const resetUserPassword = async (id, newPassword) => {
  const response = await api.post(`/super-admin/users/${id}/reset-password`, { newPassword });
  return response.data.data;
};

export const forceLogoutUser = async (id) => {
  const response = await api.post(`/super-admin/users/${id}/force-logout`);
  return response.data.data;
};

export const getUserActivity = async (id) => {
  const response = await api.get(`/super-admin/users/${id}/activity`);
  return response.data.data;
};

export const exportUsers = async (params) => {
  const response = await api.get("/super-admin/users/export", { 
    params, 
    responseType: 'blob' 
  });
  return response.data;
};