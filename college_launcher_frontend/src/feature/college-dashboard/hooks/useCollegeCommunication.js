import { useMutation } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useSendBulkEmail = () => {
  return useMutation({
    mutationFn: (payload) => s.sendBulkEmail(payload),
  });
};

export const useSendBulkWhatsApp = () => {
  return useMutation({
    mutationFn: (payload) => s.sendBulkWhatsApp(payload),
  });
};