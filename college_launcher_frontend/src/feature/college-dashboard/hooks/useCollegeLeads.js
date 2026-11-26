import { useQuery } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useLeadStats = () =>
  useQuery({
    queryKey: ["lead-stats"],
    queryFn: s.getLeadStats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

export const useLeads = () =>
  useQuery({
    queryKey: ["college-leads"],
    queryFn: s.getLeads,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });