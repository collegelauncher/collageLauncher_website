import api from "@/services/axios";

export const createStudent = async (data) => {
  const response = await api.post("/super-admin/students", data);
  return response.data.data;
};

export const getStudents = async (params) => {
  const response = await api.get("/super-admin/students", { params });
  return response.data.data;
};

export const getStudentById = async (id) => {
  const response = await api.get(`/super-admin/students/${id}`);
  return response.data.data;
};

export const updateStudent = async (id, data) => {
  const response = await api.put(`/super-admin/students/${id}`, data);
  return response.data.data;
};

export const updateStudentStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/students/${id}/status`, { status });
  return response.data.data;
};

export const assignCounselor = async (id, counselorId) => {
  const response = await api.patch(`/super-admin/students/${id}/assign-counselor`, { counselorId });
  return response.data.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/super-admin/students/${id}`);
  return response.data.data;
};

export const exportStudents = async (params) => {
  const response = await api.get("/super-admin/students/export", { 
    params: { ...params, format: 'csv' },
    responseType: 'blob'
  });
  return response.data;
};

export const getStudentStats = async () => {
  const response = await api.get("/super-admin/students/stats");
  return response.data.data;
};