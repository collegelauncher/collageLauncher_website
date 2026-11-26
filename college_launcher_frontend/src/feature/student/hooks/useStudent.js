import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as studentService from "../api/student.service";

export const useStudents = (params) => {
  return useQuery({
    queryKey: ["students", params],
    queryFn: () => studentService.getStudents(params),
  });
};

export const useStudentById = (id) => {
  return useQuery({
    queryKey: ["student", id],
    queryFn: () => studentService.getStudentById(id),
    enabled: !!id,
  });
};

export const useStudentStats = () => {
  return useQuery({
    queryKey: ["student-stats"],
    queryFn: studentService.getStudentStats,
  });
};

export const useUpdateStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => studentService.updateStudent(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["student", variables.id] });
    },
  });
};

export const useUpdateStudentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => studentService.updateStudentStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["student", variables.id] });
    },
  });
};

export const useAssignCounselor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, counselorId }) => studentService.assignCounselor(id, counselorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
};

export const useDeleteStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: studentService.deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["student-stats"] });
    },
  });
};

export const useExportStudents = () => {
  return useMutation({
    mutationFn: studentService.exportStudents,
  });
};