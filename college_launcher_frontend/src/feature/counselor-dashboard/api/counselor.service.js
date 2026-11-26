import { apiGet, apiPost, apiPut } from "@/services/apiService";
import api from "@/services/axios";

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const counselorAPI = {
  // Dashboard
  getDashboard: () => apiGet("/counselor/dashboard"),

  // Profile
  getProfile: () => apiGet("/counselor/profile"),
  updateProfile: (data) => apiPut("/counselor/profile", data),

  // Performance
  getPerformance: (params) => apiGet("/counselor/performance", params),

  // Students
  getStudents: (params) => apiGet("/counselor/students", params),
  getStudentById: (id) => apiGet(`/counselor/students/${id}`),
  getStudentNotes: (id) => apiGet(`/counselor/students/${id}/notes`),
  addStudentNote: (id, data) => apiPost(`/counselor/students/${id}/notes`, data),
  recommendColleges: (id, data) => apiPost(`/counselor/students/${id}/recommend`, data),

  // Colleges
  getColleges: (params) => apiGet("/counselor/colleges", params),

  // Leads
  getLeads: (params) => apiGet("/counselor/leads", params),
  getLeadById: (id) => apiGet(`/counselor/leads/${id}`),
  updateLeadStatus: (id, data) => {
    return api.patch(`/counselor/leads/${id}/status`, data).then((r) => r.data);
  },
  addLeadNote: (id, data) => apiPost(`/counselor/leads/${id}/notes`, data),
  convertLead: (id, data) => apiPost(`/counselor/leads/${id}/convert`, data),

  // Calls
  scheduleCalls: (data) => apiPost("/counselor/calls", data),
  getCalls: (params) => apiGet("/counselor/calls", params),
  updateCallOutcome: (id, data) => {
    return api.patch(`/counselor/calls/${id}/outcome`, data).then((r) => r.data);
  },
  cancelCall: (id, data) => {
    return api.patch(`/counselor/calls/${id}/cancel`, data).then((r) => r.data);
  },

  // Applications
  getApplications: (params) => apiGet("/counselor/applications", params),
  getApplicationStats: () => apiGet("/counselor/applications/stats"),
  getApplicationById: (id) => apiGet(`/counselor/applications/${id}`),

  // Sessions
  getSessions: (params) => apiGet("/counselor/sessions", params),
  scheduleSession: (data) => apiPost("/counselor/sessions", data),
  getSessionById: (id) => apiGet(`/counselor/sessions/${id}`),
  updateSessionStatus: (id, data) => {
    return api.patch(`/counselor/sessions/${id}/status`, data).then((r) => r.data);
  },
  cancelSession: (id) => {
    return api.patch(`/counselor/sessions/${id}/cancel`).then((r) => r.data);
  },

  // Tickets
  getTickets: (params) => apiGet("/counselor/tickets", params),
  getTicketById: (id) => apiGet(`/counselor/tickets/${id}`),
  replyToTicket: (id, data) => apiPost(`/counselor/tickets/${id}/reply`, data),

  // Notifications
  getNotifications: (params) => apiGet("/counselor/notifications", params),
  markNotificationRead: (id) => {
    return api.patch(`/counselor/notifications/${id}/read`).then((r) => r.data);
  },
};
