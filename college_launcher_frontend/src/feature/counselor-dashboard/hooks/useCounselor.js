import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { counselorAPI } from "../api/counselor.service";
import toast from "react-hot-toast";

// ─── Query Keys ──────────────────────────────────────────────────────────────
export const COUNSELOR_KEYS = {
  dashboard: ["counselor", "dashboard"],
  profile: ["counselor", "profile"],
  performance: (params) => ["counselor", "performance", params],
  students: (params) => ["counselor", "students", params],
  student: (id) => ["counselor", "student", id],
  studentNotes: (id) => ["counselor", "student", id, "notes"],
  colleges: (params) => ["counselor", "colleges", params],
  leads: (params) => ["counselor", "leads", params],
  lead: (id) => ["counselor", "lead", id],
  calls: (params) => ["counselor", "calls", params],
  applications: (params) => ["counselor", "applications", params],
  applicationStats: ["counselor", "applications", "stats"],
  application: (id) => ["counselor", "application", id],
  sessions: (params) => ["counselor", "sessions", params],
  session: (id) => ["counselor", "session", id],
  tickets: (params) => ["counselor", "tickets", params],
  ticket: (id) => ["counselor", "ticket", id],
  notifications: (params) => ["counselor", "notifications", params],
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const useCounselorDashboard = () =>
  useQuery({
    queryKey: COUNSELOR_KEYS.dashboard,
    queryFn: counselorAPI.getDashboard,
  });

// ─── Profile ─────────────────────────────────────────────────────────────────
export const useCounselorProfile = () =>
  useQuery({
    queryKey: COUNSELOR_KEYS.profile,
    queryFn: counselorAPI.getProfile,
  });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: counselorAPI.updateProfile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.profile });
      toast.success("Profile updated successfully");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to update profile"),
  });
};

// ─── Performance ─────────────────────────────────────────────────────────────
export const useCounselorPerformance = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.performance(params),
    queryFn: () => counselorAPI.getPerformance(params),
  });

// ─── Students ────────────────────────────────────────────────────────────────
export const useCounselorStudents = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.students(params),
    queryFn: () => counselorAPI.getStudents(params),
  });

export const useCounselorStudent = (id) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.student(id),
    queryFn: () => counselorAPI.getStudentById(id),
    enabled: !!id,
  });

export const useStudentNotes = (id) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.studentNotes(id),
    queryFn: () => counselorAPI.getStudentNotes(id),
    enabled: !!id,
  });

export const useAddStudentNote = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => counselorAPI.addStudentNote(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.studentNotes(id) });
      toast.success("Note added successfully");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to add note"),
  });
};

export const useRecommendColleges = (studentId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => counselorAPI.recommendColleges(studentId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.student(studentId) });
      toast.success("Colleges recommended successfully");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to recommend colleges"),
  });
};

// ─── Colleges ────────────────────────────────────────────────────────────────
export const useCounselorColleges = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.colleges(params),
    queryFn: () => counselorAPI.getColleges(params),
  });

// ─── Leads ───────────────────────────────────────────────────────────────────
export const useCounselorLeads = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.leads(params),
    queryFn: () => counselorAPI.getLeads(params),
  });

export const useCounselorLead = (id) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.lead(id),
    queryFn: () => counselorAPI.getLeadById(id),
    enabled: !!id,
  });

export const useUpdateLeadStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => counselorAPI.updateLeadStatus(id, data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.lead(vars.id) });
      qc.invalidateQueries({ queryKey: ["counselor", "leads"] });
      toast.success("Lead status updated");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to update status"),
  });
};

export const useAddLeadNote = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => counselorAPI.addLeadNote(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.lead(id) });
      toast.success("Note added to lead");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to add note"),
  });
};

export const useConvertLead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => counselorAPI.convertLead(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["counselor", "leads"] });
      qc.invalidateQueries({ queryKey: ["counselor", "students"] });
      toast.success("Lead converted to student successfully");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to convert lead"),
  });
};

// ─── Calls ───────────────────────────────────────────────────────────────────
export const useCounselorCalls = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.calls(params),
    queryFn: () => counselorAPI.getCalls(params),
  });

export const useScheduleCall = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: counselorAPI.scheduleCalls,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["counselor", "calls"], exact: false });
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.dashboard });
      toast.success("Call scheduled successfully");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to schedule call"),
  });
};

export const useUpdateCallOutcome = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => counselorAPI.updateCallOutcome(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["counselor", "calls"], exact: false });
      toast.success("Call outcome updated");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to update call"),
  });
};

export const useCancelCall = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => counselorAPI.cancelCall(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["counselor", "calls"], exact: false });
      toast.success("Call cancelled");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to cancel call"),
  });
};

// ─── Applications ─────────────────────────────────────────────────────────────
export const useCounselorApplications = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.applications(params),
    queryFn: () => counselorAPI.getApplications(params),
  });

export const useCounselorApplicationStats = () =>
  useQuery({
    queryKey: COUNSELOR_KEYS.applicationStats,
    queryFn: counselorAPI.getApplicationStats,
  });

export const useCounselorApplication = (id) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.application(id),
    queryFn: () => counselorAPI.getApplicationById(id),
    enabled: !!id,
  });

// ─── Sessions ────────────────────────────────────────────────────────────────
export const useCounselorSessions = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.sessions(params),
    queryFn: () => counselorAPI.getSessions(params),
  });

export const useScheduleSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: counselorAPI.scheduleSession,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["counselor", "sessions"], exact: false });
      toast.success("Session scheduled successfully");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to schedule session"),
  });
};

export const useCounselorSession = (id) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.session(id),
    queryFn: () => counselorAPI.getSessionById(id),
    enabled: !!id,
  });

export const useUpdateSessionStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => counselorAPI.updateSessionStatus(id, data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.session(vars.id) });
      qc.invalidateQueries({ queryKey: ["counselor", "sessions"], exact: false });
      toast.success("Session status updated");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to update session"),
  });
};

export const useCancelSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => counselorAPI.cancelSession(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["counselor", "sessions"], exact: false });
      toast.success("Session cancelled");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to cancel session"),
  });
};

// ─── Tickets ─────────────────────────────────────────────────────────────────
export const useCounselorTickets = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.tickets(params),
    queryFn: () => counselorAPI.getTickets(params),
  });

export const useCounselorTicket = (id) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.ticket(id),
    queryFn: () => counselorAPI.getTicketById(id),
    enabled: !!id,
  });

export const useReplyToTicket = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => counselorAPI.replyToTicket(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COUNSELOR_KEYS.ticket(id) });
      toast.success("Reply sent");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to send reply"),
  });
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const useCounselorNotifications = (params) =>
  useQuery({
    queryKey: COUNSELOR_KEYS.notifications(params),
    queryFn: () => counselorAPI.getNotifications(params),
  });

export const useMarkNotificationRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: counselorAPI.markNotificationRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["counselor", "notifications"] });
    },
  });
};
