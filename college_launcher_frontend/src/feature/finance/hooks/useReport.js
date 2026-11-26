import { useQuery } from "@tanstack/react-query";
import * as reportService from "../api/report.service";

export const useGstReports = (params) => {
  return useQuery({
    queryKey: ["gst-reports", params],
    queryFn: () => reportService.getGstReports(params),
  });
};

export const useRevenueReport = (params) => {
  return useQuery({
    queryKey: ["revenue-report", params],
    queryFn: () => reportService.getRevenueReport(params),
  });
};