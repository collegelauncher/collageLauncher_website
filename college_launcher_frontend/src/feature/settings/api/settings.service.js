import api from "@/services/axios";

export const getGeneralSettings = async () => {
  const response = await api.get("/super-admin/settings/general");
  return response.data.data;
};

const serializeFormData = (formData) => {
  const data = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });
  return data;
};

export const updateGeneralSettings = async (data) => {
  const response = await api.put("/super-admin/settings/general", data, {
    headers: data instanceof FormData ? { "Content-Type": "multipart/form-data" } : {}
  });
  return response.data.data;
};

export const getPaymentGatewaySettings = async () => {
  const response = await api.get("/super-admin/settings/payment-gateway");
  return response.data.data;
};

export const updatePaymentGatewaySettings = async (data) => {
  const payload = data instanceof FormData ? serializeFormData(data) : data;
  const response = await api.put("/super-admin/settings/payment-gateway", payload);
  return response.data.data;
};

export const testPaymentGateway = async () => {
  const response = await api.post("/super-admin/settings/payment-gateway/test");
  return response.data.data;
};

export const getCommissionSettings = async () => {
  const response = await api.get("/super-admin/settings/commission");
  return response.data.data;
};

export const updateCommissionSettings = async (data) => {
  const payload = data instanceof FormData ? serializeFormData(data) : data;
  const response = await api.put("/super-admin/settings/commission", payload);
  return response.data.data;
};

export const getPlatformSettings = async () => {
  const response = await api.get("/super-admin/settings/platform");
  return response.data.data;
};

export const updatePlatformSettings = async (data) => {
  const payload = data instanceof FormData ? serializeFormData(data) : data;
  const response = await api.put("/super-admin/settings/platform", payload);
  return response.data.data;
};

export const getPlatformFeatures = async () => {
  const response = await api.get("/super-admin/settings/platform/features");
  return response.data.data;
};

export const updatePlatformFeatures = async (data) => {
  const payload = data instanceof FormData ? serializeFormData(data) : data;
  const response = await api.put("/super-admin/settings/platform/features", payload);
  return response.data.data;
};

export const getSeoSettings = async () => {
  const response = await api.get("/super-admin/settings/seo");
  return response.data.data;
};

export const updateSeoSettings = async (data) => {
  const payload = data instanceof FormData ? serializeFormData(data) : data;
  const response = await api.put("/super-admin/settings/seo", payload);
  return response.data.data;
};

export const getCollegeFilters = async () => {
  const response = await api.get("/super-admin/settings/college-filters");
  return response.data.data;
};

export const updateCollegeFilters = async (data) => {
  const payload = data instanceof FormData ? serializeFormData(data) : data;
  const response = await api.put("/super-admin/settings/college-filters", payload);
  return response.data.data;
};