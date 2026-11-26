import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { agentAPI } from "../api/agent-dashboard.service";
import toast from "react-hot-toast";

// ─── Query Keys ──────────────────────────────────────────────────────────────
export const AGENT_KEYS = {
  dashboard: ["agent", "dashboard"],
  profile: ["agent", "profile"],
  referralLink: ["agent", "referral-link"],
  performance: (params) => ["agent", "performance", params],
  students: (params) => ["agent", "students", params],
  student: (id) => ["agent", "student", id],
  kyc: ["agent", "kyc"],
  leads: (params) => ["agent", "leads", params],
  commissions: (params) => ["agent", "commissions", params],
  earnings: (params) => ["agent", "earnings", params],
  wallet: ["agent", "wallet"],
  payouts: (params) => ["agent", "payouts", params],
  notifications: (params) => ["agent", "notifications", params],
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const useAgentDashboard = () =>
  useQuery({
    queryKey: AGENT_KEYS.dashboard,
    queryFn: agentAPI.getDashboard,
  });

// ─── Profile ─────────────────────────────────────────────────────────────────
export const useAgentProfile = () =>
  useQuery({
    queryKey: AGENT_KEYS.profile,
    queryFn: agentAPI.getProfile,
  });

export const useUpdateAgentProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agentAPI.updateProfile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: AGENT_KEYS.profile });
      toast.success("Profile updated successfully");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to update profile"),
  });
};

// ─── Referral Link ────────────────────────────────────────────────────────────
export const useAgentReferralLink = () =>
  useQuery({
    queryKey: AGENT_KEYS.referralLink,
    queryFn: agentAPI.getReferralLink,
  });

// ─── Performance ─────────────────────────────────────────────────────────────
export const useAgentPerformance = (params) =>
  useQuery({
    queryKey: AGENT_KEYS.performance(params),
    queryFn: () => agentAPI.getPerformance(params),
  });

// ─── Students ────────────────────────────────────────────────────────────────
export const useAgentStudents = (params) =>
  useQuery({
    queryKey: AGENT_KEYS.students(params),
    queryFn: () => agentAPI.getStudents(params),
  });

export const useAgentStudent = (id) =>
  useQuery({
    queryKey: AGENT_KEYS.student(id),
    queryFn: () => agentAPI.getStudentById(id),
    enabled: !!id,
  });

// ─── KYC ─────────────────────────────────────────────────────────────────────
export const useAgentKyc = () =>
  useQuery({
    queryKey: AGENT_KEYS.kyc,
    queryFn: agentAPI.getKyc,
  });

export const useSubmitAgentKyc = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agentAPI.submitKyc,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: AGENT_KEYS.kyc });
      qc.invalidateQueries({ queryKey: AGENT_KEYS.dashboard });
      toast.success("KYC submitted successfully. Under review.");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to submit KYC"),
  });
};

// ─── Leads ───────────────────────────────────────────────────────────────────
export const useAgentLeads = (params) =>
  useQuery({
    queryKey: AGENT_KEYS.leads(params),
    queryFn: () => agentAPI.getLeads(params),
  });

export const useCreateAgentLead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agentAPI.createLead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agent", "leads"] });
      qc.invalidateQueries({ queryKey: AGENT_KEYS.dashboard });
      toast.success("Lead created successfully");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to create lead"),
  });
};

export const useUpdateAgentLeadStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => agentAPI.updateLeadStatus(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agent", "leads"] });
      toast.success("Lead status updated");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to update status"),
  });
};

// ─── Commissions ─────────────────────────────────────────────────────────────
export const useAgentCommissions = (params) =>
  useQuery({
    queryKey: AGENT_KEYS.commissions(params),
    queryFn: () => agentAPI.getCommissions(params),
  });

// ─── Earnings ────────────────────────────────────────────────────────────────
export const useAgentEarnings = (params) =>
  useQuery({
    queryKey: AGENT_KEYS.earnings(params),
    queryFn: () => agentAPI.getEarnings(params),
  });

// ─── Wallet ──────────────────────────────────────────────────────────────────
export const useAgentWallet = () =>
  useQuery({
    queryKey: AGENT_KEYS.wallet,
    queryFn: agentAPI.getWallet,
  });

// ─── Payouts ─────────────────────────────────────────────────────────────────
export const useAgentPayouts = (params) =>
  useQuery({
    queryKey: AGENT_KEYS.payouts(params),
    queryFn: () => agentAPI.getPayouts(params),
  });

export const useRequestAgentPayout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agentAPI.requestPayout,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agent", "payouts"] });
      qc.invalidateQueries({ queryKey: AGENT_KEYS.wallet });
      qc.invalidateQueries({ queryKey: AGENT_KEYS.dashboard });
      toast.success("Payout request submitted successfully");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to request payout"),
  });
};

export const useCancelAgentPayout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => agentAPI.cancelPayout(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agent", "payouts"] });
      qc.invalidateQueries({ queryKey: AGENT_KEYS.wallet });
      toast.success("Payout request cancelled");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to cancel payout"),
  });
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const useAgentNotifications = (params) =>
  useQuery({
    queryKey: AGENT_KEYS.notifications(params),
    queryFn: () => agentAPI.getNotifications(params),
  });

export const useMarkAgentNotificationRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agentAPI.markNotificationRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agent", "notifications"] });
    },
  });
};

export const useMarkAllAgentNotificationsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agentAPI.markAllNotificationsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agent", "notifications"] });
      qc.invalidateQueries({ queryKey: AGENT_KEYS.dashboard });
      toast.success("All notifications marked as read");
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Failed to mark notifications"),
  });
};
