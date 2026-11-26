import api from "@/services/axios";

export const getCounselors = async (params) => {
  const response = await api.get("/super-admin/counselors", { params });
  return response.data.data;
};

export const getCounselorById = async (id) => {
  const response = await api.get(`/super-admin/counselors/${id}`);
  return response.data.data;
};

export const createCounselor = async (data) => {
  const response = await api.post("/super-admin/counselors", data);
  return response.data.data;
};

export const updateCounselor = async (id, data) => {
  const response = await api.put(`/super-admin/counselors/${id}`, data);
  return response.data.data;
};

export const updateCounselorStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/counselors/${id}/status`, { status });
  return response.data.data;
};

export const deleteCounselor = async (id) => {
  const response = await api.delete(`/super-admin/counselors/${id}`);
  return response.data.data;
};

export const getCounselorStats = async () => {
  const response = await api.get("/super-admin/counselors/stats");
  return response.data.data;
};

export const getCounselorStudents = async (id, params) => {
  const response = await api.get(`/super-admin/counselors/${id}/students`, { params });
  return response.data.data;
};

export const getCounselorPerformance = async (id, params) => {
  const response = await api.get(`/super-admin/counselors/${id}/performance`, { params });
  return response.data.data;
};

export const assignStudentsToCounselor = async (id, studentIds) => {
  const response = await api.post(`/super-admin/counselors/${id}/assign-students`, { studentIds });
  return response.data.data;
};

export const assignLeadsToCounselor = async (id, leadIds) => {
  const response = await api.post(`/super-admin/counselors/${id}/assign-leads`, { leadIds });
  return response.data.data;
};

export const exportCounselors = async (params) => {
  const response = await api.get("/super-admin/counselors/export", {
    params: { ...params, format: "csv" },
    responseType: 'blob'
  });
  return response.data;
};