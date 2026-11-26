import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as s from "../api/student-dashboard.service";

// ─────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────
export const useStudentDashboard = () =>
  useQuery({
    queryKey: ["student-dashboard"],
    queryFn: s.getDashboard,
    staleTime: 1000 * 60 * 5,
  });

// ─────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────
export const useProfile = () =>
  useQuery({
    queryKey: ["student-profile"],
    queryFn: s.getProfile,
    staleTime: 1000 * 60 * 5,
  });

export const useUpdateProfile = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.updateProfile,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// ACADEMIC
// ─────────────────────────────────────────────────────────────
export const useAcademicDetails = () =>
  useQuery({
    queryKey: ["student-academic"],
    queryFn: s.getAcademicDetails,
    staleTime: 1000 * 60 * 5,
  });

export const useUpdateAcademicDetails = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.updateAcademicDetails,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-academic"],
      });

      qc.invalidateQueries({
        queryKey: ["student-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// AVATAR
// ─────────────────────────────────────────────────────────────
export const useUploadAvatar = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.uploadAvatar,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// PREFERENCES
// ─────────────────────────────────────────────────────────────
export const useUpdatePreferences = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (payload) =>
      s.updateProfile({
        preferences: payload,
      }),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// ADDRESS
// ─────────────────────────────────────────────────────────────
export const useUpdateAddresses = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (payload) =>
      s.updateProfile({
        address: payload,
      }),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-profile"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// APPLICATIONS
// ─────────────────────────────────────────────────────────────
export const useMyApplications = (params = {}) =>
  useQuery({
    queryKey: ["my-applications", params],
    queryFn: () => s.getMyApplications(params),
  });

export const useMyApplicationById = (id) =>
  useQuery({
    queryKey: ["my-application", id],
    queryFn: () => s.getMyApplicationById(id),
    enabled: !!id,
  });

export const useCreateApplication = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.createApplication,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["my-applications"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

export const useDeleteApplication = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.deleteApplication,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["my-applications"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

export const useUploadApplicationDocument = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }) =>
      s.uploadApplicationDocument(id, formData),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["my-applications"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// COLLEGES
// ─────────────────────────────────────────────────────────────
export const useCollegeSearch = (params = {}) =>
  useQuery({
    queryKey: ["college-search", params],
    queryFn: () => s.searchColleges(params),
  });

export const useCompareColleges = (params) =>
  useQuery({
    queryKey: ["compare-colleges", params],
    queryFn: () => s.compareColleges(params),
    enabled: !!params,
  });

export const useRecommendedColleges = (params = {}) =>
  useQuery({
    queryKey: ["recommended-colleges", params],
    queryFn: () => s.getRecommendedColleges(params),
  });

export const useCollegeById = (id) =>
  useQuery({
    queryKey: ["college", id],
    queryFn: () => s.getCollegeById(id),
    enabled: !!id,
  });

// ─────────────────────────────────────────────────────────────
// COUNSELORS
// ─────────────────────────────────────────────────────────────
export const useMyCounselor = () =>
  useQuery({
    queryKey: ["my-counselor"],
    queryFn: s.getMyCounselor,
  });

export const useBookCounseling = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.bookCounseling,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["my-counselor"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────────────────────
export const usePayments = () =>
  useQuery({
    queryKey: ["student-payments"],
    queryFn: s.getPayments,
  });

export const useCreatePaymentOrder = () =>
  useMutation({
    mutationFn: s.createPaymentOrder,
  });

export const useVerifyPayment = () =>
  useMutation({
    mutationFn: s.verifyPayment,
  });

// ─────────────────────────────────────────────────────────────
// KYC
// ─────────────────────────────────────────────────────────────
export const useKyc = () =>
  useQuery({
    queryKey: ["student-kyc"],
    queryFn: s.getKyc,
  });

export const useSubmitKyc = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.submitKyc,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-kyc"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// TICKETS
// ─────────────────────────────────────────────────────────────
export const useTickets = () =>
  useQuery({
    queryKey: ["student-tickets"],
    queryFn: s.getTickets,
  });

export const useCreateTicket = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.createTicket,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-tickets"],
      });
    },
  });
};

export const useTicketById = (id) =>
  useQuery({
    queryKey: ["student-ticket", id],
    queryFn: () => s.getTicketById(id),
    enabled: !!id,
  });

export const useReplyToTicket = (id) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (data) => s.replyToTicket(id, data),

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-ticket", id],
      });

      qc.invalidateQueries({
        queryKey: ["student-tickets"],
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────────────────────
export const useNotifications = () =>
  useQuery({
    queryKey: ["student-notifications"],
    queryFn: s.getNotifications,
  });

export const useMarkNotificationAsRead = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.markNotificationAsRead,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-notifications"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

export const useMarkAllNotificationsAsRead = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.markAllNotificationsAsRead,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-notifications"],
      });

      qc.invalidateQueries({
        queryKey: ["student-dashboard"],
      });
    },
  });
};

// Documents Tab Hooks
export const useMyDocuments = () =>
  useQuery({
    queryKey: ["student-documents"],
    queryFn: s.getMyDocuments,
    staleTime: 1000 * 60 * 5,
  });

export const useUploadDocument = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.uploadDocument,

    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["student-documents"],
      });
    },
  });
};
