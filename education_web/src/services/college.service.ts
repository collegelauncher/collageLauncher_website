import apiClient from "./apiClient";

export interface CollegeSearchParams {
  search?: string;
  city?: string;
  state?: string;
  type?: string;
  course?: string;
  minFees?: number;
  maxFees?: number;
  page?: number;
  limit?: number;
}

export const collegeService = {
  getColleges: async (params?: CollegeSearchParams) => {
    const response = await apiClient.get("/public/colleges", { params });
    return response.data;
  },

  getCollegeDetail: async (idOrSlug: string) => {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);

    if (isObjectId) {
      const response = await apiClient.get(`/public/colleges/${idOrSlug}`);
      return response.data;
    }

    const response = await apiClient.get(`/public/colleges/slug/${idOrSlug}`);
    return response.data;
  },

  submitReview: async (collegeId: string, rating: number, comment: string) => {
    const response = await apiClient.post(`/public/colleges/${collegeId}/reviews`, {
      rating,
      comment,
    });
    return response.data;
  },

  createLead: async (data: {
    name: string;
    email: string;
    phone: string;
    source: string;
    courseInterest?: string;
    message?: string;
  }) => {
    const response = await apiClient.post("/public/leads", data);
    return response.data;
  },

  getAIRecommendations: async () => {
    const response = await apiClient.get("/student/colleges/ai-recommend");
    return response.data;
  },

  getFilters: async () => {
    const response = await apiClient.get("/public/colleges/filters");
    return response.data;
  },
};
