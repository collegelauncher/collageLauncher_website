import api from "@/services/axios";

export const getApplications = async (params) => {
  const response = await api.get("/super-admin/applications", { params });
  return response.data.data;
};

export const getApplicationById = async (id) => {
  const response = await api.get(`/super-admin/applications/${id}`);
  return response.data.data;
};

export const updateApplicationStatus = async (id, data) => {
  const response = await api.patch(`/super-admin/applications/${id}/status`, data);
  return response.data.data;
};

export const assignCounselorToApplication = async (id, counselorId) => {
  const response = await api.patch(`/super-admin/applications/${id}/assign-counselor`, { counselorId });
  return response.data.data;
};

export const deleteApplication = async (id) => {
  const response = await api.delete(`/super-admin/applications/${id}`);
  return response.data.data;
};

export const getApplicationStats = async () => {
  const response = await api.get("/super-admin/applications/stats");
  return response.data.data;
};

export const exportApplications = async (params) => {
  const response = await api.get("/super-admin/applications/export", {
    params,
    responseType: "blob",
  });
  return response.data;
};

export const getApplicationDocuments = async (applicationId) => {
  const response = await api.get("/super-admin/verification/documents", {
    params: { applicationId, limit: 100 },
  });
  return response.data.data?.data || [];
};

export const updateDocumentStatus = async (documentId, data) => {
  const response = await api.patch(`/super-admin/verification/documents/${documentId}/status`, data);
  return response.data.data;
};