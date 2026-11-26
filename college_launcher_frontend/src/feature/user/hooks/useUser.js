import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import * as userService from "../api/user.service";

// ─── Queries ───────────────────────────────────────────────

export const useUsers = (params) => {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => userService.getUsers(params),
  });
};

export const useUserStats = () => {
  return useQuery({
    queryKey: ["user-stats"],
    queryFn: userService.getUserStats,
  });
};

export const useUserById = (id) => {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => userService.getUserById(id),
    enabled: !!id,
  });
};

export const useUserActivity = (id, enabled = true) => {
  return useQuery({
    queryKey: ["user-activity", id],
    queryFn: () => userService.getUserActivity(id),
    enabled: !!id && enabled,
  });
};

// ─── Mutations ─────────────────────────────────────────────

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userService.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user-stats"] });
      toast.success("User created successfully!");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || "Failed to create user.";
      toast.error(message);
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => userService.updateUser(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
      toast.success("User updated successfully!");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || "Failed to update user.";
      toast.error(message);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user-stats"] });
      toast.success("User deleted successfully!");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || "Failed to delete user.";
      toast.error(message);
    },
  });
};

export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => userService.updateUserStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["user-stats"] });
      const label =
        variables.status === "active"
          ? "activated"
          : variables.status === "blocked"
          ? "blocked"
          : "deactivated";
      toast.success(`User ${label} successfully!`);
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || "Failed to update status.";
      toast.error(message);
    },
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: ({ id, newPassword }) =>
      userService.resetUserPassword(id, newPassword),
    onSuccess: () => {
      toast.success("Password reset successfully!");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || "Failed to reset password.";
      toast.error(message);
    },
  });
};

export const useForceLogout = () => {
  return useMutation({
    mutationFn: userService.forceLogoutUser,
    onSuccess: () => {
      toast.success("User logged out from all devices!");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message || "Failed to force logout.";
      toast.error(message);
    },
  });
};
