import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as applicationService from "../api/application.service";

export const useApplications = (params) => {
  return useQuery({
    queryKey: ["applications", params],
    queryFn: () => applicationService.getApplications(params),
  });
};

export const useApplicationById = (id) => {
  return useQuery({
    queryKey: ["application", id],
    queryFn: () => applicationService.getApplicationById(id),
    enabled: !!id,
  });
};

export const useApplicationStats = () => {
  return useQuery({
    queryKey: ["application-stats"],
    queryFn: applicationService.getApplicationStats,
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => applicationService.updateApplicationStatus(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["application", variables.id] });
    },
  });
};

export const useAssignCounselorToApplication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, counselorId }) => applicationService.assignCounselorToApplication(id, counselorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["application-stats"] });
    },
  });
};

export const useDeleteApplication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: applicationService.deleteApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["application-stats"] });
    },
  });
};

export const useApplicationDocuments = (applicationId) => {
  return useQuery({
    queryKey: ["application-documents", applicationId],
    queryFn: () => applicationService.getApplicationDocuments(applicationId),
    enabled: !!applicationId,
  });
};

export const useUpdateDocumentStatus = (applicationId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => applicationService.updateDocumentStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["application-documents", applicationId] });
      queryClient.invalidateQueries({ queryKey: ["application", applicationId] });
    },
  });
};