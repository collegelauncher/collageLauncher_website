import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as commissionService from "../api/commission.service";

export const useCommissions = (params) => {
  return useQuery({
    queryKey: ["commissions", params],
    queryFn: () => commissionService.getCommissions(params),
  });
};

export const useCommission = (id) => {
  return useQuery({
    queryKey: ["commission", id],
    queryFn: () => commissionService.getCommissionById(id),
    enabled: !!id,
  });
};

export const useCommissionStats = () => {
  return useQuery({
    queryKey: ["commission-stats"],
    queryFn: commissionService.getCommissionStats,
  });
};

export const useApproveCommission = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: commissionService.approveCommission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commissions"] });
      queryClient.invalidateQueries({ queryKey: ["commission-stats"] });
    },
  });
};

export const useRejectCommission = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => commissionService.rejectCommission(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commissions"] });
      queryClient.invalidateQueries({ queryKey: ["commission-stats"] });
    },
  });
};

export const usePayCommission = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: commissionService.payCommission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commissions"] });
      queryClient.invalidateQueries({ queryKey: ["commission-stats"] });
    },
  });
};