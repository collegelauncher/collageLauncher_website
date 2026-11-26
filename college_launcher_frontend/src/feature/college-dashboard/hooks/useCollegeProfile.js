import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useCollegeProfile = () =>
  useQuery({
    queryKey: ["college-profile"],
    queryFn: s.getProfile,
    staleTime: 1000 * 60 * 5,
  });

export const useUpdateCollegeProfile = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.updateProfile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["college-profile"] });
      qc.invalidateQueries({ queryKey: ["college-dashboard"] });
    },
  });
};

export const useUploadCollegeLogo = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.uploadLogo,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["college-profile"] });
      qc.invalidateQueries({ queryKey: ["college-dashboard"] });
    },
  });
};

export const useUploadCollegeBanner = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.uploadBanner,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["college-profile"] });
      qc.invalidateQueries({ queryKey: ["college-dashboard"] });
    },
  });
};

export const useMyColleges = () =>
  useQuery({
    queryKey: ["my-colleges"],
    queryFn: s.getMyColleges,
    staleTime: 1000 * 60 * 5,
  });

export const useCreateCollegeRep = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.setupProfile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-colleges"] });
      qc.invalidateQueries({ queryKey: ["college-profile"] });
      qc.invalidateQueries({ queryKey: ["college-dashboard"] });
    },
  });
};

export const useUpdateCollegeRep = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => s.updateProfileById(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-colleges"] });
      qc.invalidateQueries({ queryKey: ["college-profile"] });
      qc.invalidateQueries({ queryKey: ["college-dashboard"] });
    },
  });
};

export const useDeleteCollegeRep = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.deleteCollegeProfile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-colleges"] });
      qc.invalidateQueries({ queryKey: ["college-profile"] });
      qc.invalidateQueries({ queryKey: ["college-dashboard"] });
    },
  });
};

export const useCollegeDraft = (collegeId) => {
  return useQuery({
    queryKey: ["college-draft", collegeId],
    queryFn: () => s.getCollegeDraft(collegeId),
    staleTime: 0,
  });
};

export const useSaveCollegeDraft = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: s.saveCollegeDraft,
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["college-draft", variables.collegeId] });
    },
  });
};

export const useDeleteCollegeDraft = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: s.deleteCollegeDraft,
    onSuccess: (_, collegeId) => {
      qc.invalidateQueries({ queryKey: ["college-draft", collegeId] });
    },
  });
};