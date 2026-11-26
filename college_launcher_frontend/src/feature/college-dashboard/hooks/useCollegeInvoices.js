import { useQuery, useMutation } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useInvoices = () =>
  useQuery({
    queryKey: ["college-invoices"],
    queryFn: s.getInvoices,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

export const useDownloadInvoice = () => {
  return useMutation({
    mutationFn: (id) => s.downloadInvoice(id),
  });
};