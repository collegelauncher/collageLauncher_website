import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as commissionRuleService from "../api/commissionRule.service";

export const useCommissionRules = (params) => {
  return useQuery({
    queryKey: ["super-admin-commission-rules", params],
    queryFn: () => commissionRuleService.getCommissionRules(params),
  });
};

export const useCommissionRule = (id, options = {}) => {
  const { enabled } = options;
  return useQuery({
    queryKey: ["super-admin-commission-rule", id],
    queryFn: () => commissionRuleService.getCommissionRuleById(id),
    enabled: enabled ?? !!id,
  });
};

export const useCreateCommissionRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: commissionRuleService.createCommissionRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-commission-rules"] });
    },
  });
};

export const useUpdateCommissionRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => commissionRuleService.updateCommissionRule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-commission-rules"] });
    },
  });
};

export const useDeleteCommissionRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: commissionRuleService.deleteCommissionRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-commission-rules"] });
    },
  });
};