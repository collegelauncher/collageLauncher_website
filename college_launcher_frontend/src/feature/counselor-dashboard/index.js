// ─── API ──────────────────────────────────────────────────────────────────────
export { counselorAPI } from "./api/counselor.service";

// ─── Hooks ────────────────────────────────────────────────────────────────────
export {
  COUNSELOR_KEYS,
  useCounselorDashboard,
  useCounselorProfile,
  useUpdateProfile,
  useCounselorPerformance,
  useCounselorStudents,
  useCounselorStudent,
  useStudentNotes,
  useAddStudentNote,
  useRecommendColleges,
  useCounselorColleges,
  useCounselorLeads,
  useCounselorLead,
  useUpdateLeadStatus,
  useAddLeadNote,
  useConvertLead,
  useCounselorCalls,
  useScheduleCall,
  useUpdateCallOutcome,
  useCancelCall,
  useCounselorApplications,
  useCounselorApplicationStats,
  useCounselorApplication,
  useCounselorSessions,
  useScheduleSession,
  useCounselorSession,
  useUpdateSessionStatus,
  useCancelSession,
  useCounselorTickets,
  useCounselorTicket,
  useReplyToTicket,
  useCounselorNotifications,
  useMarkNotificationRead,
} from "./hooks/useCounselor";

// ─── Pages ────────────────────────────────────────────────────────────────────
export { default as CounselorDashboardPage } from "./components/DashboardPage";
export { default as CounselorProfilePage } from "./components/ProfilePage";
export { default as CounselorPerformancePage } from "./components/PerformancePage";
export { default as CounselorStudentsPage } from "./components/StudentsPage";
export { default as CounselorLeadsPage } from "./components/LeadsPage";
export { default as CounselorApplicationsPage } from "./components/ApplicationsPage";
export { default as CounselorCallsPage } from "./components/CallsPage";
export { default as CounselorSessionsPage } from "./components/SessionsPage";
export { default as CounselorTicketsPage } from "./components/TicketsPage";
export { default as CounselorNotificationsPage } from "./components/NotificationsPage";
