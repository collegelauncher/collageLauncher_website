import { apiGet, apiPost } from "@/services/apiService";
import api from "@/services/axios";

// ─── Finance Dashboard API ────────────────────────────────────────────────────
export const financeAPI = {
  // Dashboard
  getDashboard: () => apiGet("/finance/dashboard"),

  // Payments
  getPayments: (params) => apiGet("/finance/payments", params),
  getPaymentById: (id) => apiGet(`/finance/payments/${id}`),
  verifyPayment: ({ id, ...data }) =>
    api.patch(`/finance/payments/${id}/verify`, data).then((r) => r.data),
  updatePaymentStatus: ({ id, status }) =>
    api.patch(`/finance/payments/${id}/status`, { status }).then((r) => r.data),
  exportPayments: (params) =>
    api
      .get("/finance/payments/export", { params, responseType: "blob" })
      .then((r) => r.data),

  // Invoices
  getInvoices: (params) => apiGet("/finance/invoices", params),
  getInvoiceById: (id) => apiGet(`/finance/invoices/${id}`),
  createInvoice: (data) => apiPost("/finance/invoices", data),
  updateInvoiceStatus: ({ id, status }) =>
    api.patch(`/finance/invoices/${id}/status`, { status }).then((r) => r.data),
  downloadInvoice: (id) => apiGet(`/finance/invoices/${id}/download`),
  exportInvoices: (params) =>
    api
      .get("/finance/invoices/export", { params, responseType: "blob" })
      .then((r) => r.data),

  // Refunds
  getRefunds: (params) => apiGet("/finance/refunds", params),
  processRefund: (data) => apiPost("/finance/refunds", data),
  updateRefundStatus: ({ id, status }) =>
    api.patch(`/finance/refunds/${id}/status`, { status }).then((r) => r.data),

  // Commissions
  getCommissionRules: () => apiGet("/finance/commission-rules"),
  getCommissions: (params) => apiGet("/finance/commissions", params),
  approveCommission: (id) =>
    api.patch(`/finance/commissions/${id}/approve`).then((r) => r.data),
  rejectCommission: ({ id, reason }) =>
    api.patch(`/finance/commissions/${id}/reject`, { reason }).then((r) => r.data),

  // Payouts
  getPayouts: (params) => apiGet("/finance/payouts", params),
  approvePayout: (id) =>
    api.patch(`/finance/payouts/${id}/approve`).then((r) => r.data),
  rejectPayout: ({ id, reason }) =>
    api.patch(`/finance/payouts/${id}/reject`, { reason }).then((r) => r.data),
  processPayout: ({ id, transactionRef }) =>
    api.patch(`/finance/payouts/${id}/process`, { transactionRef }).then((r) => r.data),

  // GST Reports
  getGSTReports: (params) => apiGet("/finance/gst-reports", params),
  exportGSTReports: (params) =>
    api
      .get("/finance/gst-reports/export", { params, responseType: "blob" })
      .then((r) => r.data),

  // Transactions
  getTransactions: (params) => apiGet("/finance/transactions", params),
  exportTransactions: (params) =>
    api
      .get("/finance/transactions/export", { params, responseType: "blob" })
      .then((r) => r.data),

  // Revenue
  getRevenue: (params) => apiGet("/finance/revenue", params),
  exportRevenue: (params) =>
    api
      .get("/finance/revenue/export", { params, responseType: "blob" })
      .then((r) => r.data),

  // Wallets
  getAllWallets: (params) => apiGet("/finance/wallets", params),
  getWalletByUser: (userId) => apiGet(`/finance/wallets/${userId}`),

  // Notifications
  getNotifications: (params) => apiGet("/finance/notifications", params),
  markNotificationRead: (id) =>
    api.patch(`/finance/notifications/${id}/read`).then((r) => r.data),
  markAllNotificationsRead: () =>
    apiPost("/finance/notifications/mark-all-read"),
};
