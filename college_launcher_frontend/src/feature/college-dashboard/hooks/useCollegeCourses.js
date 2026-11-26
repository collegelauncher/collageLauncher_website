import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useCollegeCourses = () =>
  useQuery({
    queryKey: ["college-courses"],
    queryFn: s.getCourses,
    staleTime: 1000 * 60 * 5,
  });

export const useAddCollegeCourse = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.addCourse,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["college-courses"] });
    },
  });
};

export const useUpdateCollegeCourse = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ index, data }) => s.updateCourse(index, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["college-courses"] });
    },
  });
};

export const useDeleteCollegeCourse = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: s.deleteCourse,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["college-courses"] });
    },
  });
};