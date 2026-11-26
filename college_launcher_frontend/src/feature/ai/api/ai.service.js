import api from "@/services/axios";

export const getRecommendationSettings = async () => {
  const response = await api.get("/super-admin/ai/recommendation-settings");
  return response.data.data;
};

export const updateRecommendationSettings = async (data) => {
  const response = await api.put("/super-admin/ai/recommendation-settings", data);
  return response.data.data;
};

export const getRecommendations = async (params) => {
  const response = await api.get("/super-admin/ai/recommendations", { params });
  return response.data.data;
};

export const getPredictiveAnalytics = async (params) => {
  const response = await api.get("/super-admin/ai/predictive", { params });
  return response.data.data;
};

export const getTrends = async (params) => {
  const response = await api.get("/super-admin/ai/trends", { params });
  return response.data.data;
};

export const getAiInsights = async (params) => {
  const response = await api.get("/super-admin/ai/insights", { params });
  return response.data.data;
};

export const getStudentRecommendations = async () => {
  const response = await api.get("/student/colleges/ai-recommend");
  return response.data.data;
};
