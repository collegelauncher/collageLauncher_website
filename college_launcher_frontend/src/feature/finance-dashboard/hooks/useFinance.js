import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { financeAPI } from "../api/finance-dashboard.service";
import toast from "react-hot-toast";

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const FINANCE_KEYS = {
  dashboard:       ["finance", "dashboard"],
  payments:        (params) => ["finance", "payments", params],
  payment:         (id)     => ["finance", "payment", id],
  invoices:        (params) => ["finance", "invoices", params],
  invoice:         (id)     => ["finance", "invoice", id],
  refunds:         (params) => ["finance", "refunds", params],
  commissionRules: ["finance", "commission-rules"],
  commissions:     (params) => ["finance", "commissions", params],
  payouts:         (params) => ["finance", "payouts", params],
  gstReports:      (params) => ["finance", "gst-reports", params],
  transactions:    (params) => ["finance", "transactions", params],
  revenue:         (params) => ["finance", "revenue", params],
  wallets:         (params) => ["finance", "wallets", params],
  wallet:          (userId) => ["finance", "wallet", userId],
  notifications:   (params) => ["finance", "notifications", params],
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const useFinanceDashboard = () =>
  useQuery({
    queryKey: FINANCE_KEYS.dashboard,
    queryFn:  financeAPI.getDashboard,
  });

// ─── Payments ────────────────────────────────────────────────────────────────
export const useFinancePayments = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.payments(params),
    queryFn:  () => financeAPI.getPayments(params),
  });

export const useFinancePaymentById = (id) =>
  useQuery({
    queryKey: FINANCE_KEYS.payment(id),
    queryFn:  () => financeAPI.getPaymentById(id),
    enabled:  !!id,
  });

export const useVerifyPayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.verifyPayment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "payments"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("Payment verified successfully");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to verify payment"),
  });
};

export const useUpdatePaymentStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.updatePaymentStatus,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "payments"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("Payment status updated");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to update status"),
  });
};

export const useExportPayments = () =>
  useMutation({ mutationFn: financeAPI.exportPayments });

// ─── Invoices ─────────────────────────────────────────────────────────────────
export const useFinanceInvoices = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.invoices(params),
    queryFn:  () => financeAPI.getInvoices(params),
  });

export const useFinanceInvoiceById = (id) =>
  useQuery({
    queryKey: FINANCE_KEYS.invoice(id),
    queryFn:  () => financeAPI.getInvoiceById(id),
    enabled:  !!id,
  });

export const useCreateInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.createInvoice,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "invoices"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("Invoice created successfully");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to create invoice"),
  });
};

export const useUpdateInvoiceStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.updateInvoiceStatus,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "invoices"] });
      toast.success("Invoice status updated");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to update invoice"),
  });
};

export const useDownloadInvoice = () =>
  useMutation({
    mutationFn: financeAPI.downloadInvoice,
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to get download URL"),
  });

export const useExportInvoices = () =>
  useMutation({ mutationFn: financeAPI.exportInvoices });

// ─── Refunds ─────────────────────────────────────────────────────────────────
export const useFinanceRefunds = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.refunds(params),
    queryFn:  () => financeAPI.getRefunds(params),
  });

export const useProcessRefund = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.processRefund,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "refunds"] });
      qc.invalidateQueries({ queryKey: ["finance", "payments"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("Refund initiated successfully");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to process refund"),
  });
};

export const useUpdateRefundStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.updateRefundStatus,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "refunds"] });
      toast.success("Refund status updated");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to update refund"),
  });
};

// ─── Commissions ──────────────────────────────────────────────────────────────
export const useFinanceCommissionRules = () =>
  useQuery({
    queryKey: FINANCE_KEYS.commissionRules,
    queryFn:  financeAPI.getCommissionRules,
  });

export const useFinanceCommissions = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.commissions(params),
    queryFn:  () => financeAPI.getCommissions(params),
  });

export const useApproveCommission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.approveCommission,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "commissions"] });
      qc.invalidateQueries({ queryKey: ["finance", "wallets"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("Commission approved. Agent wallet updated.");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to approve commission"),
  });
};

export const useRejectCommission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.rejectCommission,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "commissions"] });
      toast.success("Commission rejected");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to reject commission"),
  });
};

// ─── Payouts ──────────────────────────────────────────────────────────────────
export const useFinancePayouts = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.payouts(params),
    queryFn:  () => financeAPI.getPayouts(params),
  });

export const useApprovePayout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.approvePayout,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "payouts"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("Payout request approved");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to approve payout"),
  });
};

export const useRejectPayout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.rejectPayout,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "payouts"] });
      toast.success("Payout request rejected");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to reject payout"),
  });
};

export const useProcessPayout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.processPayout,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "payouts"] });
      qc.invalidateQueries({ queryKey: ["finance", "wallets"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("Payout processed. Agent wallet updated.");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to process payout"),
  });
};

// ─── GST Reports ──────────────────────────────────────────────────────────────
export const useFinanceGSTReports = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.gstReports(params),
    queryFn:  () => financeAPI.getGSTReports(params),
  });

export const useExportGSTReports = () =>
  useMutation({ mutationFn: financeAPI.exportGSTReports });

// ─── Transactions ─────────────────────────────────────────────────────────────
export const useFinanceTransactions = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.transactions(params),
    queryFn:  () => financeAPI.getTransactions(params),
  });

export const useExportTransactions = () =>
  useMutation({ mutationFn: financeAPI.exportTransactions });

// ─── Revenue ──────────────────────────────────────────────────────────────────
export const useFinanceRevenue = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.revenue(params),
    queryFn:  () => financeAPI.getRevenue(params),
  });

export const useExportRevenue = () =>
  useMutation({ mutationFn: financeAPI.exportRevenue });

// ─── Wallets ──────────────────────────────────────────────────────────────────
export const useFinanceWallets = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.wallets(params),
    queryFn:  () => financeAPI.getAllWallets(params),
  });

export const useFinanceWalletByUser = (userId) =>
  useQuery({
    queryKey: FINANCE_KEYS.wallet(userId),
    queryFn:  () => financeAPI.getWalletByUser(userId),
    enabled:  !!userId,
  });

// ─── Notifications ────────────────────────────────────────────────────────────
export const useFinanceNotifications = (params) =>
  useQuery({
    queryKey: FINANCE_KEYS.notifications(params),
    queryFn:  () => financeAPI.getNotifications(params),
  });

export const useMarkFinanceNotificationRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.markNotificationRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "notifications"] });
    },
  });
};

export const useMarkAllFinanceNotificationsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: financeAPI.markAllNotificationsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["finance", "notifications"] });
      qc.invalidateQueries({ queryKey: FINANCE_KEYS.dashboard });
      toast.success("All notifications marked as read");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to mark notifications"),
  });
};
