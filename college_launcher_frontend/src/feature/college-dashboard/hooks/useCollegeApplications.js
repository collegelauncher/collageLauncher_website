import { useQuery, useMutation } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useApplicationStats = () =>
  useQuery({
    queryKey: ["application-stats"],
    queryFn: s.getApplicationStats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

export const useApplications = () =>
  useQuery({
    queryKey: ["college-applications"],
    queryFn: s.getApplications,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

export const useApplicationById = (id) =>
  useQuery({
    queryKey: ["application", id],
    queryFn: () => s.getApplicationById(id),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

export const useUpdateApplicationDecision = () => {
  return useMutation({
    mutationFn: ({ id, payload }) => s.updateApplicationDecision(id, payload),
  });
};