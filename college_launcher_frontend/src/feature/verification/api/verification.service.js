import api from "@/services/axios";

// KYC
export const getKyc = async (params) => {
  const response = await api.get("/super-admin/verification/kyc", { params });
  return response.data.data;
};

export const getKycById = async (id) => {
  const response = await api.get(`/super-admin/verification/kyc/${id}`);
  return response.data.data;
};

export const updateKycStatus = async (id, data) => {
  const response = await api.patch(`/super-admin/verification/kyc/${id}/status`, data);
  return response.data.data;
};

export const exportKyc = async (params) => {
  const response = await api.get("/super-admin/verification/kyc/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

// Documents
export const getDocuments = async (params) => {
  const response = await api.get("/super-admin/verification/documents", { params });
  return response.data.data;
};

export const getDocumentById = async (id) => {
  const response = await api.get(`/super-admin/verification/documents/${id}`);
  return response.data.data;
};

export const updateDocumentStatus = async (id, data) => {
  const response = await api.patch(`/super-admin/verification/documents/${id}/status`, data);
  return response.data.data;
};

export const exportDocuments = async (params) => {
  const response = await api.get("/super-admin/verification/documents/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

// Fraud Reports
export const getFraudReports = async (params) => {
  const response = await api.get("/super-admin/verification/fraud", { params });
  return response.data.data;
};

export const getFraudReportById = async (id) => {
  const response = await api.get(`/super-admin/verification/fraud/${id}`);
  return response.data.data;
};

export const runFraudDetection = async () => {
  const response = await api.post("/super-admin/verification/fraud/detect");
  return response.data.data;
};

export const takeFraudAction = async (id, data) => {
  const response = await api.patch(`/super-admin/verification/fraud/${id}/action`, data);
  return response.data.data;
};

export const exportFraudReports = async (params) => {
  const response = await api.get("/super-admin/verification/fraud/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};