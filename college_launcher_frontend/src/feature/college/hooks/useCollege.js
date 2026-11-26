import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as collegeService from "../api/college.service";

export const useColleges = (params) =>
  useQuery({ queryKey: ["colleges", params], queryFn: () => collegeService.getColleges(params) });

export const useCollegeProfile = () =>
  useQuery({ queryKey: ["college-profile"], queryFn: collegeService.getCollegeProfile });

export const useCollegeById = (id) =>
  useQuery({ queryKey: ["college", id], queryFn: () => collegeService.getCollegeById(id), enabled: !!id });

export const useCollegeStats = () =>
  useQuery({ queryKey: ["college-stats"], queryFn: collegeService.getCollegeStats });

export const useCollegeCourses = (id) =>
  useQuery({ queryKey: ["college-courses", id], queryFn: () => collegeService.getCollegeCourses(id), enabled: !!id });

export const useCollegeApprovals = (params) =>
  useQuery({ 
    queryKey: ["college-approvals", params], 
    queryFn: () => collegeService.getCollegeApprovals(params),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

export const usePublicColleges = (params) =>
  useQuery({ queryKey: ["public-colleges", params], queryFn: () => collegeService.getPublicColleges(params) });

export const usePublicCollegeById = (id) =>
  useQuery({ queryKey: ["public-college", id], queryFn: () => collegeService.getPublicCollegeById(id), enabled: !!id });

export const useCreateCollege = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: collegeService.createCollege,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["colleges"] });
      qc.invalidateQueries({ queryKey: ["college-stats"] });
    },
  });
};

export const useUpdateCollege = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => collegeService.updateCollege(id, data),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["colleges"] });
      qc.invalidateQueries({ queryKey: ["college", variables.id] });
    },
  });
};

export const useUpdateCollegeStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => collegeService.updateCollegeStatus(id, payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["colleges"] });
      qc.invalidateQueries({ queryKey: ["college-approvals"] });
      qc.invalidateQueries({ queryKey: ["college", variables.id] });
    },
  });
};

export const useDeleteCollege = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: collegeService.deleteCollege,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["colleges"] });
      qc.invalidateQueries({ queryKey: ["college-stats"] });
    },
  });
};

export const useAddCollegeCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => collegeService.addCollegeCourse(id, data),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["college-courses", variables.id] });
      qc.invalidateQueries({ queryKey: ["college", variables.id] });
    },
  });
};

export const useUpdateCollegeCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ collegeId, index, data }) => collegeService.updateCollegeCourse(collegeId, index, data),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: ["college-courses", v.collegeId] });
      qc.invalidateQueries({ queryKey: ["college", v.collegeId] });
    },
  });
};

export const useDeleteCollegeCourse = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ collegeId, index }) => collegeService.deleteCollegeCourse(collegeId, index),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: ["college-courses", v.collegeId] });
      qc.invalidateQueries({ queryKey: ["college", v.collegeId] });
      qc.invalidateQueries({ queryKey: ["colleges"] });
    },
  });
};

export const useApproveCollege = (options = {}) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: collegeService.approveCollege,
    onSuccess: (data, variables, context) => {
      qc.invalidateQueries({ queryKey: ["colleges"] });
      qc.invalidateQueries({ queryKey: ["college-approvals"] });
      options.onSuccess?.(data, variables, context);
    },
    onError: options.onError,
  });
};

export const useRejectCollege = (options = {}) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => collegeService.rejectCollege(id, reason),
    onSuccess: (data, variables, context) => {
      qc.invalidateQueries({ queryKey: ["colleges"] });
      qc.invalidateQueries({ queryKey: ["college-approvals"] });
      options.onSuccess?.(data, variables, context);
    },
    onError: options.onError,
  });
};
