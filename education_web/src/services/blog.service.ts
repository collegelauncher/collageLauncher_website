import apiClient from "./apiClient";

export interface BlogSearchParams {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const blogService = {
  getBlogs: async (params?: BlogSearchParams) => {
    const response = await apiClient.get("/public/blogs", { params });
    return response.data;
  },

  getBlogDetail: async (slug: string) => {
    const response = await apiClient.get(`/public/blogs/${slug}`);
    return response.data;
  },
};
