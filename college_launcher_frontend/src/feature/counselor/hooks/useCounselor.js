import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as counselorService from "../api/counselor.service";

export const useCounselors = (params) => {
  return useQuery({
    queryKey: ["counselors", params],
    queryFn: () => counselorService.getCounselors(params),
  });
};

export const useCounselorById = (id) => {
  return useQuery({
    queryKey: ["counselor", id],
    queryFn: () => counselorService.getCounselorById(id),
    enabled: !!id,
  });
};

export const useCounselorStats = () => {
  return useQuery({
    queryKey: ["counselor-stats"],
    queryFn: counselorService.getCounselorStats,
  });
};

export const useCounselorStudents = (id, params) => {
  return useQuery({
    queryKey: ["counselor-students", id, params],
    queryFn: () => counselorService.getCounselorStudents(id, params),
    enabled: !!id,
  });
};

export const useCounselorPerformance = (id, params) => {
  return useQuery({
    queryKey: ["counselor-performance", id, params],
    queryFn: () => counselorService.getCounselorPerformance(id, params),
    enabled: !!id,
  });
};

export const useCreateCounselor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: counselorService.createCounselor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["counselors"] });
      queryClient.invalidateQueries({ queryKey: ["counselor-stats"] });
    },
  });
};

export const useUpdateCounselor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => counselorService.updateCounselor(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["counselors"] });
      queryClient.invalidateQueries({ queryKey: ["counselor", variables.id] });
    },
  });
};

export const useUpdateCounselorStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      console.log('Mutation function called with:', { id, status });
      const result = await counselorService.updateCounselorStatus(id, status);
      console.log('Mutation function result:', result);
      return result;
    },
    onSuccess: (_, variables) => {
      console.log('Status update mutation onSuccess');
      console.log('Invalidating queries for:', [
        ["counselors"],
        ["counselor-stats"],
        ["counselor", variables.id]
      ]);
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ["counselors"] });
      queryClient.invalidateQueries({ queryKey: ["counselor-stats"] });
      queryClient.invalidateQueries({ queryKey: ["counselor", variables.id] });
      // Force refetch
      queryClient.refetchQueries({ queryKey: ["counselors"] });
    },
    onError: (error) => {
      console.error('Status update mutation onError:', error);
    },
  });
};

export const useDeleteCounselor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: counselorService.deleteCounselor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["counselors"] });
      queryClient.invalidateQueries({ queryKey: ["counselor-stats"] });
    },
  });
};

export const useAssignStudentsToCounselor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, studentIds }) => counselorService.assignStudentsToCounselor(id, studentIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["counselors"] });
      queryClient.invalidateQueries({ queryKey: ["counselor-stats"] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
};

export const useAssignLeadsToCounselor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, leadIds }) => counselorService.assignLeadsToCounselor(id, leadIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["counselors"] });
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["lead-stats"] });
    },
  });
};

export const useExportCounselors = () => {
  return useMutation({
    mutationFn: (params) => counselorService.exportCounselors(params),
  });
};