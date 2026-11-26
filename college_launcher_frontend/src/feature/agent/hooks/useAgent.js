import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as agentService from "../api/agent.service";

export const useAgents = (params) => {
  return useQuery({
    queryKey: ["agents", params],
    queryFn: () => agentService.getAgents(params),
  });
};

export const useAgentById = (id) => {
  return useQuery({
    queryKey: ["agent", id],
    queryFn: () => agentService.getAgentById(id),
    enabled: !!id,
  });
};

export const useAgentStats = () => {
  return useQuery({
    queryKey: ["agent-stats"],
    queryFn: agentService.getAgentStats,
  });
};

export const useAgentStudents = (id, params) => {
  return useQuery({
    queryKey: ["agent-students", id, params],
    queryFn: () => agentService.getAgentStudents(id, params),
    enabled: !!id,
  });
};

export const useAgentEarnings = (id, params) => {
  return useQuery({
    queryKey: ["agent-earnings", id, params],
    queryFn: () => agentService.getAgentEarnings(id, params),
    enabled: !!id,
  });
};

export const useAgentPayouts = (id, params) => {
  return useQuery({
    queryKey: ["agent-payouts", id, params],
    queryFn: () => agentService.getAgentPayouts(id, params),
    enabled: !!id,
  });
};

export const useAgentReferralStats = (id, params) => {
  return useQuery({
    queryKey: ["agent-referral-stats", id, params],
    queryFn: () => agentService.getAgentReferralStats(id, params),
    enabled: !!id,
  });
};

export const useAgentCommissions = (id, params) => {
  return useQuery({
    queryKey: ["agent-commissions", id, params],
    queryFn: () => agentService.getAgentCommissions(id, params),
    enabled: !!id,
  });
};

export const useCreateAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: agentService.createAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      queryClient.invalidateQueries({ queryKey: ["agent-stats"] });
    },
  });
};

export const useUpdateAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => agentService.updateAgent(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      queryClient.invalidateQueries({ queryKey: ["agent", variables.id] });
    },
  });
};

export const useUpdateAgentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => agentService.updateAgentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      queryClient.invalidateQueries({ queryKey: ["agent-stats"] });
    },
  });
};

export const useVerifyAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isVerified }) => agentService.updateAgentVerification(id, isVerified),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
};

export const useDeleteAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: agentService.deleteAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      queryClient.invalidateQueries({ queryKey: ["agent-stats"] });
    },
  });
};

export const useExportAgents = () => {
  return useMutation({
    mutationFn: (params) => agentService.exportAgents(params),
  });
};

export const useGenerateReferralLink = () => {
  return useMutation({
    mutationFn: (id) => agentService.generateReferralLink(id),
  });
};