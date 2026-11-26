import api from "@/services/axios";

// ─── Agent Dashboard API ──────────────────────────────────────────────────────
export const agentAPI = {
  // Dashboard
  getDashboard: async () => {
    const res = await api.get("/agent/dashboard");
    return res.data.data;
  },

  // Profile
  getProfile: async () => {
    const res = await api.get("/agent/profile");
    return res.data.data;
  },
  updateProfile: (data) => api.put("/agent/profile", data).then((r) => r.data),

  // Referral Link
  getReferralLink: async () => {
    const res = await api.get("/agent/referral-link");
    return res.data.data;
  },

  // Performance
  getPerformance: async (params) => {
    const res = await api.get("/agent/performance", { params });
    return res.data.data;
  },

  // Students
  getStudents: async (params) => {
    const res = await api.get("/agent/students", { params });
    return res.data.data;
  },
  getStudentById: async (id) => {
    const res = await api.get(`/agent/students/${id}`);
    return res.data.data;
  },

  // KYC
  getKyc: async () => {
    const res = await api.get("/agent/kyc");
    return res.data.data;
  },
  submitKyc: (data) => api.post("/agent/kyc/submit", data).then((r) => r.data),

  // Leads
  getLeads: async (params) => {
    const res = await api.get("/agent/leads", { params });
    return res.data.data;
  },
  createLead: (data) => api.post("/agent/leads", data).then((r) => r.data),
  updateLeadStatus: (id, data) =>
    api.patch(`/agent/leads/${id}/status`, data).then((r) => r.data),

  // Commissions
  getCommissions: async (params) => {
    const res = await api.get("/agent/commissions", { params });
    return res.data.data;
  },

  // Earnings
  getEarnings: async (params) => {
    const res = await api.get("/agent/earnings", { params });
    return res.data.data;
  },

  // Wallet
  getWallet: async () => {
    const res = await api.get("/agent/wallet");
    return res.data.data;
  },

  // Payouts
  getPayouts: async (params) => {
    const res = await api.get("/agent/payouts", { params });
    return res.data.data;
  },
  requestPayout: (data) => api.post("/agent/payouts/request", data).then((r) => r.data),
  cancelPayout: (id) =>
    api.patch(`/agent/payouts/${id}/cancel`).then((r) => r.data),

  // Notifications
  getNotifications: async (params) => {
    const res = await api.get("/agent/notifications", { params });
    return res.data.data;
  },
  markNotificationRead: (id) =>
    api.patch(`/agent/notifications/${id}/read`).then((r) => r.data),
  markAllNotificationsRead: () =>
    api.post("/agent/notifications/mark-all-read").then((r) => r.data),
};
