import api from "@/services/axios";
import { apiGet, apiPut } from "@/services/apiService";

const BASE = "/student";

// ─────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────
export const getDashboard = async () => {
  const res = await apiGet(`${BASE}/dashboard`);

  return (
    res?.data ||
    res?.dashboard ||
    res
  );
};

// ─────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────
export const getProfile = async () => {
  const res = await apiGet(`${BASE}/profile`);

  return (
    res?.student ||
    res?.data ||
    res
  );
};

export const updateProfile = (payload) =>
  apiPut(`${BASE}/profile`, payload);

export const uploadAvatar = (formData) =>
  api
    .post(`${BASE}/profile/avatar`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res) => res.data);

// ─────────────────────────────────────────────────────────────
// ACADEMIC
// ─────────────────────────────────────────────────────────────
export const getAcademicDetails = async () => {
  const res = await apiGet(`${BASE}/profile/academic`);

  return (
    res?.data ||
    res
  );
};

export const updateAcademicDetails = (payload) =>
  apiPut(`${BASE}/profile/academic`, payload);

// ─────────────────────────────────────────────────────────────
// APPLICATIONS
// ─────────────────────────────────────────────────────────────
export const getMyApplications = async (params) => {
  const res = await apiGet(`${BASE}/applications`, params);

  return {
    applications:
      res?.applications ||
      res?.data?.data ||
      res?.data ||
      res?.results ||
      [],
  };
};

export const getMyApplicationById = async (id) => {
  const res = await apiGet(`${BASE}/applications/${id}`);

  return (
    res?.application ||
    res?.data ||
    res
  );
};

export const createApplication = (payload) =>
  api
    .post(`${BASE}/applications`, payload)
    .then((r) => r.data);

// ❌ Backend me PUT route nahi hai
export const updateApplication = async () => {
  return {
    success: false,
    message: "Update application API not available",
  };
};

export const deleteApplication = (id) =>
  api
    .delete(`${BASE}/applications/${id}`)
    .then((r) => r.data);

export const uploadApplicationDocument = (id, formData) =>
  api
    .post(`${BASE}/applications/${id}/documents`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((r) => r.data);

// ─────────────────────────────────────────────────────────────
// COLLEGES
// ─────────────────────────────────────────────────────────────

// ✅ Backend me only search available
export const searchColleges = async (params) => {
  const res = await apiGet(
    `${BASE}/colleges/search`,
    params
  );

  return (
    res?.colleges ||
    res?.data?.data ||
    res?.data ||
    []
  );
};

export const compareColleges = async (params) => {
  const res = await apiGet(
    `${BASE}/colleges/compare`,
    params
  );

  return (
    res?.data?.data ||
    res?.data ||
    res
  );
};

export const getRecommendedColleges = async (params) => {
  const res = await apiGet(
    `${BASE}/colleges/ai-recommend`,
    params
  );

  const recommendations =
    res?.recommendations ||
    res?.data?.recommendations ||
    res?.data ||
    [];

  return recommendations.map((rec) => rec.college || rec);
};

export const getCollegeById = async (id) => {
  const res = await apiGet(
    `${BASE}/colleges/${id}`
  );

  return (
    res?.college ||
    res?.data ||
    res
  );
};

// ❌ Backend me saved colleges routes nahi hain
export const getMyColleges = async () => {
  return {
    colleges: [],
  };
};

export const addCollegeToMyList = async () => {
  return {
    success: false,
  };
};

export const removeCollegeFromMyList = async () => {
  return {
    success: false,
  };
};

// ─────────────────────────────────────────────────────────────
// COUNSELORS
// ─────────────────────────────────────────────────────────────
export const getMyCounselor = async () => {
  const res = await apiGet(`${BASE}/counselors`);

  return (
    res?.counselors?.[0] ||
    res?.data?.data?.[0] ||
    res?.data?.[0] ||
    res?.data ||
    null
  );
};

export const bookCounseling = (payload) =>
  api
    .post(`${BASE}/counseling/book`, payload)
    .then((r) => r.data);

// ─────────────────────────────────────────────────────────────
// DOCUMENTS
// ─────────────────────────────────────────────────────────────
export const getMyDocuments = async () => {
  const res = await apiGet(`${BASE}/documents`);
  return res?.data?.data || res?.data || res;
};

export const uploadDocument = (formData) =>
  api
    .post(`${BASE}/documents`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((r) => r.data);

// ❌ Backend me delete route nahi hai
export const deleteDocument = async () => {
  return {
    success: false,
  };
};

// ─────────────────────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────────────────────
export const getPayments = async () => {
  const res = await apiGet(`${BASE}/payments`);
  return res?.data?.data || res?.data || res;
};

export const createPaymentOrder = (payload) =>
  api
    .post(`${BASE}/payments/create-order`, payload)
    .then((r) => r.data);

export const verifyPayment = (payload) =>
  api
    .post(`${BASE}/payments/verify`, payload)
    .then((r) => r.data);

// ─────────────────────────────────────────────────────────────
// KYC
// ─────────────────────────────────────────────────────────────
export const getKyc = async () => {
  const res = await apiGet(`${BASE}/kyc`);
  return res?.data?.data || res?.data || res;
};

export const submitKyc = (payload) =>
  api
    .post(`${BASE}/kyc/submit`, payload)
    .then((r) => r.data);

// ─────────────────────────────────────────────────────────────
// TICKETS
// ─────────────────────────────────────────────────────────────
export const getTickets = async () => {
  const res = await apiGet(`${BASE}/tickets`);
  return res?.data?.data || res?.data || res;
};

export const createTicket = (payload) =>
  api
    .post(`${BASE}/tickets`, payload)
    .then((r) => r.data);

export const getTicketById = (id) =>
  apiGet(`${BASE}/tickets/${id}`);

export const replyToTicket = (id, payload) =>
  api.post(`${BASE}/tickets/${id}/reply`, payload).then((r) => r.data);

// ─────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────────────────────
export const getNotifications = async () => {
  const res = await apiGet(`${BASE}/notifications`);
  const envelope = res?.data?.data || res?.data || res;
  return {
    notifications: envelope?.data || envelope || [],
    unreadCount: envelope?.unreadCount || 0,
    pagination: envelope?.pagination || {}
  };
};

export const markNotificationAsRead = (id) =>
  api.patch(`${BASE}/notifications/${id}/read`);

export const markAllNotificationsAsRead = () =>
  api.post(`${BASE}/notifications/mark-all-read`);