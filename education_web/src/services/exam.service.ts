import apiClient from "./apiClient";
import { Exam } from "@/features/exams/types";

export interface ExamSearchParams {
  category?: string;
  examLevel?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const examService = {
  getExams: async (params?: ExamSearchParams) => {
    const response = await apiClient.get("/public/exams", { params });
    return response.data;
  },

  getExamDetail: async (slug: string) => {
    const response = await apiClient.get(`/public/exams/${slug}`);
    return response.data;
  },
};
