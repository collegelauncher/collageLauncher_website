import { useQuery } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useCollegeDashboard = () =>
  useQuery({
    queryKey: ["college-dashboard"],
    queryFn: s.getDashboard,
    staleTime: 1000 * 60 * 5,
  });

export const useCollegeContract = () =>
  useQuery({
    queryKey: ["college-contract"],
    queryFn: s.getContract,
    staleTime: 1000 * 60 * 5,
  });