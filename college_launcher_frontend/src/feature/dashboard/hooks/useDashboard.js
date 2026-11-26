import { useQuery } from "@tanstack/react-query";
import * as dashboardService from "../api/dashboard.service";

export const useDashboardStats = (params, options = {}) => {
  return useQuery({
    queryKey: ["dashboard-stats", params],
    queryFn: () => dashboardService.getDashboardStats(params),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    ...options
  });
};

export const useDashboardCharts = (params, options = {}) => {
  return useQuery({
    queryKey: ["dashboard-charts", params],
    queryFn: () => dashboardService.getDashboardCharts(params),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    ...options
  });
};

export const useDashboardSummary = (options = {}) => {
  return useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: dashboardService.getDashboardSummary,
    retry: 1,
    staleTime: 5 * 60 * 1000,
    ...options
  });
};

export const useSystemHealth = (options = {}) => {
  return useQuery({
    queryKey: ["system-health"],
    queryFn: dashboardService.getSystemHealth,
    refetchInterval: 300000,
    retry: 1,
    staleTime: 5 * 60 * 1000,
    ...options
  });
};
