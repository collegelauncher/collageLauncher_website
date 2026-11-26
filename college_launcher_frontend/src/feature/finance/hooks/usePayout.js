import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as payoutService from "../api/payout.service";

export const usePayouts = (params) => {
  return useQuery({
    queryKey: ["payouts", params],
    queryFn: () => payoutService.getPayouts(params),
  });
};

export const usePayout = (id) => {
  return useQuery({
    queryKey: ["payout", id],
    queryFn: () => payoutService.getPayoutById(id),
    enabled: !!id,
  });
};

export const usePayoutStats = () => {
  return useQuery({
    queryKey: ["payout-stats"],
    queryFn: payoutService.getPayoutStats,
  });
};

export const useApprovePayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: payoutService.approvePayout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payouts"] });
      queryClient.invalidateQueries({ queryKey: ["payout-stats"] });
    },
  });
};

export const useRejectPayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => payoutService.rejectPayout(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payouts"] });
      queryClient.invalidateQueries({ queryKey: ["payout-stats"] });
    },
  });
};

export const useProcessPayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: payoutService.processPayout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payouts"] });
      queryClient.invalidateQueries({ queryKey: ["payout-stats"] });
    },
  });
};