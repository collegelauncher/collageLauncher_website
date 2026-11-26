import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as paymentService from "../api/payment.service";

export const usePayments = (params) => {
  return useQuery({
    queryKey: ["payments", params],
    queryFn: () => paymentService.getPayments(params),
  });
};

export const usePaymentById = (id) => {
  return useQuery({
    queryKey: ["payment", id],
    queryFn: () => paymentService.getPaymentById(id),
    enabled: !!id,
  });
};

export const usePaymentStats = () => {
  return useQuery({
    queryKey: ["payment-stats"],
    queryFn: paymentService.getPaymentStats,
  });
};

export const useUpdatePaymentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => paymentService.updatePaymentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["payment-stats"] });
    },
  });
};

export const useProcessRefund = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: paymentService.processRefund,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["payment-stats"] });
    },
  });
};

export const useExportPayments = () => {
  return useMutation({
    mutationFn: (params) => paymentService.exportPayments(params),
  });
};