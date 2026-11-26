// ─── API ──────────────────────────────────────────────────────────────────────
export { agentAPI } from "./api/agent-dashboard.service";

// ─── Hooks ────────────────────────────────────────────────────────────────────
export {
  AGENT_KEYS,
  useAgentDashboard,
  useAgentProfile,
  useUpdateAgentProfile,
  useAgentReferralLink,
  useAgentPerformance,
  useAgentStudents,
  useAgentStudent,
  useAgentKyc,
  useSubmitAgentKyc,
  useAgentLeads,
  useCreateAgentLead,
  useUpdateAgentLeadStatus,
  useAgentCommissions,
  useAgentEarnings,
  useAgentWallet,
  useAgentPayouts,
  useRequestAgentPayout,
  useCancelAgentPayout,
  useAgentNotifications,
  useMarkAgentNotificationRead,
  useMarkAllAgentNotificationsRead,
} from "./hooks/useAgent";

// ─── Pages ────────────────────────────────────────────────────────────────────
export { default as AgentDashboardPage } from "./components/AgentDashboardPage";
export { default as AgentProfilePage } from "./components/AgentProfilePage";
export { default as AgentReferralPage } from "./components/AgentReferralPage";
export { default as AgentPerformancePage } from "./components/AgentPerformancePage";
export { default as AgentStudentsPage } from "./components/AgentStudentsPage";
export { default as AgentKycPage } from "./components/AgentKycPage";
export { default as AgentLeadsPage } from "./components/AgentLeadsPage";
export { default as AgentCommissionsPage } from "./components/AgentCommissionsPage";
export { default as AgentEarningsPage } from "./components/AgentEarningsPage";
export { default as AgentWalletPage } from "./components/AgentWalletPage";
export { default as AgentPayoutsPage } from "./components/AgentPayoutsPage";
export { default as AgentNotificationsPage } from "./components/AgentNotificationsPage";
