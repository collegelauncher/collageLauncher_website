import api from "@/services/axios";
import { apiGet, apiPut, apiPost, apiDelete } from "@/services/apiService";

// ─────────────────────────────────────────────────────────────
// DASHBOARD & CONTRACT
// ─────────────────────────────────────────────────────────────
export const getDashboard = async () => {
  const res = await apiGet("/college/dashboard");
  return res?.data || res?.dashboard || res;
};

export const getContract = async () => {
  const res = await apiGet("/college/contract");
  return res?.data || res?.contract || res;
};

// ─────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────
export const getProfile = async () => {
  const res = await apiGet("/college/profile");
  return res?.data || res?.profile || res;
};

export const updateProfile = async (payload) => {
  const res = await apiPut("/college/profile", payload);
  return res?.data || res;
};

export const uploadLogo = (formData) =>
  api
    .post("/college/profile/logo", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res) => res.data);

export const uploadBanner = (formData) =>
  api
    .post("/college/profile/banner", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res) => res.data);

// ─────────────────────────────────────────────────────────────
// COURSES
// ─────────────────────────────────────────────────────────────
export const getCourses = async () => {
  const res = await apiGet("/college/courses");
  return res?.courses || res?.data || [];
};

export const addCourse = async (payload) => {
  const res = await apiPost("/college/courses", payload);
  return res?.data || res?.course || res;
};

export const updateCourse = async (index, payload) => {
  const res = await apiPut(`/college/courses/${index}`, payload);
  return res?.data || res?.course || res;
};

export const deleteCourse = async (index) => {
  const res = await apiDelete(`/college/courses/${index}`);
  return res?.data || res;
};

// ─────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────────────────────
export const getNotifications = async () => {
  const res = await apiGet("/college/notifications");
  return res?.notifications || res?.data || [];
};

export const markNotificationAsRead = async (id) => {
  const res = await api.patch(`/college/notifications/${id}/read`);
  return res?.data || res;
};

export const markAllNotificationsAsRead = async () => {
  const res = await apiPost("/college/notifications/mark-all-read");
  return res?.data || res;
};

// ─────────────────────────────────────────────────────────────
// APPLICATIONS
// ─────────────────────────────────────────────────────────────
export const getApplicationStats = async () => {
  const res = await apiGet("/college/applications/stats");
  return res?.data || res?.stats || {};
};

export const getApplications = async () => {
  const res = await apiGet("/college/applications");
  return res?.applications || res?.data || [];
};

export const getApplicationById = async (id) => {
  const res = await apiGet(`/college/applications/${id}`);
  return res?.data || res?.application || res;
};

export const updateApplicationDecision = async (id, payload) => {
  const res = await api.patch(`/college/applications/${id}/decision`, payload);
  return res?.data || res;
};

// ─────────────────────────────────────────────────────────────
// INVOICES
// ─────────────────────────────────────────────────────────────
export const getInvoices = async () => {
  const res = await apiGet("/college/invoices");
  return res?.invoices || res?.data || [];
};

export const downloadInvoice = async (id) => {
  const res = await apiGet(`/college/invoices/${id}/download`);
  // Assuming the response contains a URL or we can create a blob URL
  // Adjust based on actual API response
  return res?.data || res;
};

// ─────────────────────────────────────────────────────────────
// COMMUNICATION
// ─────────────────────────────────────────────────────────────
export const sendBulkEmail = async (payload) => {
  const res = await apiPost("/college/communication/email", payload);
  return res?.data || res;
};

export const sendBulkWhatsApp = async (payload) => {
  const res = await apiPost("/college/communication/whatsapp", payload);
  return res?.data || res;
};

// ─────────────────────────────────────────────────────────────
// LEADS
// ─────────────────────────────────────────────────────────────
export const getLeadStats = async () => {
  const res = await apiGet("/college/leads/stats");
  return res?.data || res?.stats || {};
};

export const getLeads = async () => {
  const res = await apiGet("/college/leads");
  return res?.data || res?.leads || res?.sourceBreakdown || [];
};

// ─────────────────────────────────────────────────────────────
// REPRESENTATIVE COLLEGE MANAGEMENT
// ─────────────────────────────────────────────────────────────
export const getMyColleges = async () => {
  const res = await apiGet("/college/my-colleges");
  return res?.data || res?.colleges || res;
};

export const setupProfile = async (payload) => {
  const res = await apiPost("/college/setup", payload);
  return res?.data || res;
};

export const updateProfileById = async (id, payload) => {
  const res = await apiPut(`/college/profile/${id}`, payload);
  return res?.data || res;
};

export const deleteCollegeProfile = async (id) => {
  const res = await apiDelete(`/college/profile/${id}`);
  return res?.data || res;
};

// ─────────────────────────────────────────────────────────────
// DRAFTS
// ─────────────────────────────────────────────────────────────
export const getCollegeDraft = async (collegeId) => {
  const res = await apiGet("/college/draft", { collegeId });
  return res?.data || res;
};

export const saveCollegeDraft = async (payload) => {
  const res = await apiPost("/college/draft", payload);
  return res?.data || res;
};

export const deleteCollegeDraft = async (collegeId) => {
  const res = await api.delete("/college/draft", { params: { collegeId } });
  return res?.data || res;
};