import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as aiService from "../api/ai.service";

export const useAiInsights = (params) => {
  return useQuery({
    queryKey: ["ai-insights", params],
    queryFn: () => aiService.getAiInsights(params),
  });
};

export const useRecommendationSettings = () => {
  return useQuery({
    queryKey: ["recommendation-settings"],
    queryFn: aiService.getRecommendationSettings,
  });
};

export const useUpdateRecommendationSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: aiService.updateRecommendationSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recommendation-settings"] });
    },
  });
};

export const useRecommendations = (params) => {
  return useQuery({
    queryKey: ["ai-recommendations", params],
    queryFn: () => aiService.getRecommendations(params),
  });
};

export const usePredictiveAnalytics = (params) => {
  return useQuery({
    queryKey: ["predictive-analytics", params],
    queryFn: () => aiService.getPredictiveAnalytics(params),
  });
};

export const useTrends = (params) => {
  return useQuery({
    queryKey: ["ai-trends", params],
    queryFn: () => aiService.getTrends(params),
  });
};

export const useStudentRecommendations = () => {
  return useQuery({
    queryKey: ["student-recommendations"],
    queryFn: aiService.getStudentRecommendations,
  });
};
