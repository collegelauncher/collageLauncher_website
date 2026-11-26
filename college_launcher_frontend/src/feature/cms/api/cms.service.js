import api from "@/services/axios";

export const getBlogs = async (params) => {
  const response = await api.get("/super-admin/cms/blogs", { params });
  return response.data.data;
};

export const getBlogById = async (id) => {
  const response = await api.get(`/super-admin/cms/blogs/${id}`);
  return response.data.data;
};

export const createBlog = async (data) => {
  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
  const response = await api.post(
    "/super-admin/cms/blogs",
    data,
    isFormData ? { headers: { "Content-Type": "multipart/form-data" } } : {}
  );
  return response.data.data;
};

export const updateBlog = async (id, data) => {
  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
  const response = await api.put(
    `/super-admin/cms/blogs/${id}`,
    data,
    isFormData ? { headers: { "Content-Type": "multipart/form-data" } } : {}
  );
  return response.data.data;
};

export const deleteBlog = async (id) => {
  const response = await api.delete(`/super-admin/cms/blogs/${id}`);
  return response.data.data;
};

export const publishBlog = async (id, status) => {
  const response = await api.patch(`/super-admin/cms/blogs/${id}/publish`, { status });
  return response.data.data;
};

export const exportBlogs = async (params) => {
  const response = await api.get("/super-admin/cms/blogs/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

/**
 * importBlogs — accepts a JSON array of blog objects.
 * Backend expects: req.body.blogs (array).
 * Usage: pass a parsed JS array, e.g. importBlogs(parsedJsonArray)
 * To import from a .json file, read the file with FileReader first:
 *   const text = await file.text(); importBlogs(JSON.parse(text));
 */
export const importBlogs = async (blogsArray) => {
  if (!Array.isArray(blogsArray)) {
    throw new Error("importBlogs expects an array of blog objects.");
  }
  const response = await api.post("/super-admin/cms/blogs/import", { blogs: blogsArray });
  return response.data.data;
};

export const getPages = async (params) => {
  const response = await api.get("/super-admin/cms/pages", { params });
  return response.data.data;
};

export const getPageById = async (id) => {
  const response = await api.get(`/super-admin/cms/pages/${id}`);
  return response.data.data;
};

export const createPage = async (data) => {
  const response = await api.post("/super-admin/cms/pages", data);
  return response.data.data;
};

export const updatePage = async (id, data) => {
  const response = await api.put(`/super-admin/cms/pages/${id}`, data);
  return response.data.data;
};

export const deletePage = async (id) => {
  const response = await api.delete(`/super-admin/cms/pages/${id}`);
  return response.data.data;
};

export const exportPages = async (params) => {
  const response = await api.get("/super-admin/cms/pages/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

export const getCampaigns = async (params) => {
  const response = await api.get("/super-admin/cms/campaigns", { params });
  return response.data.data;
};

export const getCampaignById = async (id) => {
  const response = await api.get(`/super-admin/cms/campaigns/${id}`);
  return response.data.data;
};

export const createCampaign = async (data) => {
  const response = await api.post("/super-admin/cms/campaigns", data);
  return response.data.data;
};

export const updateCampaign = async (id, data) => {
  const response = await api.put(`/super-admin/cms/campaigns/${id}`, data);
  return response.data.data;
};

export const updateCampaignStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/cms/campaigns/${id}/status`, { status });
  return response.data.data;
};

export const deleteCampaign = async (id) => {
  const response = await api.delete(`/super-admin/cms/campaigns/${id}`);
  return response.data.data;
};

export const exportCampaigns = async (params) => {
  const response = await api.get("/super-admin/cms/campaigns/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

// ── EXAMS ──
export const getExams = async (params) => {
  const response = await api.get("/super-admin/cms/exams", { params });
  return response.data.data;
};

export const getExamById = async (id) => {
  const response = await api.get(`/super-admin/cms/exams/${id}`);
  return response.data.data;
};

export const createExam = async (data) => {
  const response = await api.post("/super-admin/cms/exams", data);
  return response.data.data;
};

export const updateExam = async (id, data) => {
  const response = await api.put(`/super-admin/cms/exams/${id}`, data);
  return response.data.data;
};

export const deleteExam = async (id) => {
  const response = await api.delete(`/super-admin/cms/exams/${id}`);
  return response.data.data;
};

// ── REVIEWS ──
export const getReviews = async (params) => {
  const response = await api.get("/super-admin/cms/reviews", { params });
  return response.data.data;
};

export const updateReviewStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/cms/reviews/${id}/status`, { status });
  return response.data.data;
};

export const deleteReview = async (id) => {
  const response = await api.delete(`/super-admin/cms/reviews/${id}`);
  return response.data.data;
};