import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as invoiceService from "../api/invoice.service";

export const useInvoices = (params) => {
  return useQuery({
    queryKey: ["invoices", params],
    queryFn: () => invoiceService.getInvoices(params),
  });
};

export const useInvoice = (id) => {
  return useQuery({
    queryKey: ["invoice", id],
    queryFn: () => invoiceService.getInvoiceById(id),
    enabled: !!id,
  });
};

export const useInvoiceStats = () => {
  return useQuery({
    queryKey: ["invoices-stats"],
    queryFn: invoiceService.getInvoiceStats,
  });
};

export const useCreateInvoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: invoiceService.createInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoices-stats"] });
    },
  });
};

export const useDownloadInvoice = () => {
  return useMutation({
    mutationFn: invoiceService.downloadInvoice,
  });
};

export const useUpdateInvoiceStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => invoiceService.updateInvoiceStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
};

export const useExportInvoices = () => {
  return useMutation({
    mutationFn: (params) => invoiceService.exportInvoices(params),
  });
};