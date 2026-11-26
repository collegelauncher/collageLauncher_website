import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as refundService from "../api/refund.service";
import toast from "react-hot-toast";

export const useRefunds = (params) => {
  return useQuery({
    queryKey: ["super-admin-refunds", params],
    queryFn: () => refundService.getRefunds(params),
  });
};

export const useRefundStats = () => {
  return useQuery({
    queryKey: ["super-admin-refunds-stats"],
    queryFn: refundService.getRefundStats,
  });
};

export const useUpdateRefundStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, remarks }) => refundService.updateRefundStatus(id, status, remarks),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-refunds"] });
      toast.success("Refund status updated");
    },
    onError: (err) => {
      console.error("Failed to update refund status", err);
      toast.error("Failed to update refund status");
    },
  });
};

export const useExportRefunds = () => {
  return useMutation({
    mutationFn: (params) => refundService.exportRefunds(params),
  });
};