import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as commissionRuleService from "../api/commissionRule.service";

export const useCommissionRules = () => {
  return useQuery({
    queryKey: ["commission-rules"],
    queryFn: commissionRuleService.getCommissionRules,
  });
};

export const useCommissionRule = (id) => {
  return useQuery({
    queryKey: ["commission-rule", id],
    queryFn: () => commissionRuleService.getCommissionRuleById(id),
    enabled: !!id,
  });
};

export const useCreateCommissionRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: commissionRuleService.createCommissionRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commission-rules"] });
    },
  });
};

export const useUpdateCommissionRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => commissionRuleService.updateCommissionRule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commission-rules"] });
    },
  });
};

export const useDeleteCommissionRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: commissionRuleService.deleteCommissionRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commission-rules"] });
    },
  });
};