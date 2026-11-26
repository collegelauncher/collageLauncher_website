import api from "@/services/axios";
import apiPublic from "@/services/axiosPublic";

// ── Colleges (Super Admin) ─────────────────────────────────────────────────
export const getColleges = async (params) => {
  const response = await api.get("/super-admin/colleges", { params });
  return response.data.data || response.data;
};

export const getCollegeProfile = async () => {
  const response = await api.get("/super-admin/colleges/profile");
  return response.data.data;
};

export const getCollegeById = async (id) => {
  try {
    const response = await api.get(`/super-admin/colleges/${id}`);
    
    console.log("College Response:", response);
    console.log("response.data:", response.data);
    console.log("response.data.data:", response.data.data);
    
    // Handle nested structure: { data: { data: [...], pagination: {...} } }
    const wrapped = response.data.data;
    
    if (wrapped && wrapped.data && Array.isArray(wrapped.data)) {
      console.log("Returning from nested structure:", wrapped.data[0]);
      return wrapped.data[0];
    }
    
    // Handle array directly
    if (Array.isArray(wrapped)) {
      console.log("Returning from array:", wrapped[0]);
      return wrapped[0];
    }
    
    // Handle single object directly
    if (wrapped && wrapped._id) {
      console.log("Returning single object:", wrapped);
      return wrapped;
    }
    
    console.log("No valid college found in response:", wrapped);
    return null;
  } catch (error) {
    console.error("Error fetching college:", error);
    throw error;
  }
};

export const createCollege = async (data) => {
  // Check if data is FormData (has file uploads)
  const isFormData = data instanceof FormData;
  const config = isFormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
  
  const response = await api.post("/super-admin/colleges", data, config);
  return response.data.data;
};

export const updateCollege = async (id, data) => {
  // Check if data is FormData (has file uploads)
  const isFormData = data instanceof FormData;
  const config = isFormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
  
  const response = await api.put(`/super-admin/colleges/${id}`, data, config);
  return response.data.data;
};

export const updateCollegeStatus = async (id, payload) => {
  const response = await api.patch(`/super-admin/colleges/${id}/status`, payload);
  return response.data.data;
};

export const deleteCollege = async (id) => {
  const response = await api.delete(`/super-admin/colleges/${id}`);
  return response.data.data;
};

export const getCollegeStats = async () => {
  const response = await api.get("/super-admin/colleges/stats");
  return response.data.data;
};

export const exportColleges = async (params) => {
  const response = await api.get("/super-admin/colleges/export", {
    params,
    responseType: "blob",
  });
  return response.data;
};

// ── Courses (Super Admin) ──────────────────────────────────────────────────
export const getCollegeCourses = async (id) => {
  const response = await api.get(`/super-admin/colleges/${id}/courses`);
  return response.data.data;
};

export const addCollegeCourse = async (id, data) => {
  const response = await api.post(`/super-admin/colleges/${id}/courses`, data);
  return response.data.data;
};

export const updateCollegeCourse = async (collegeId, index, data) => {
  const response = await api.put(`/super-admin/colleges/${collegeId}/courses/${index}`, data);
  return response.data.data;
};

export const deleteCollegeCourse = async (collegeId, index) => {
  const response = await api.delete(`/super-admin/colleges/${collegeId}/courses/${index}`);
  return response.data.data;
};

// ── Approvals ─────────────────────────────────────────────────────────────
export const getCollegeApprovals = async (params) => {
  try {
    const response = await api.get("/super-admin/college-approvals", { params });
    return response.data.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const approveCollege = async (id) => {
  try {
    const response = await api.patch(`/super-admin/college-approvals/${id}/approve`);
    return response.data.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const rejectCollege = async (id, reason) => {
  try {
    const response = await api.patch(`/super-admin/college-approvals/${id}/reject`, { reason });
    return response.data.data || response.data;
  } catch (error) {
    throw error;
  }
};

// ── Public ────────────────────────────────────────────────────────────────
export const getPublicColleges = async (params) => {
  const response = await apiPublic.get("/public/colleges", { params });
  return response.data.data || response.data;
};

export const getPublicCollegeById = async (id) => {
  const response = await apiPublic.get(`/public/colleges/${id}`);
  return response.data.data;
};

export const getPublicCollegeStats = async () => {
  const response = await apiPublic.get("/public/colleges/stats");
  return response.data.data;
};
