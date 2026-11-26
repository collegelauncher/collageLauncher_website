import { useAuthContext } from "@/provider/AuthContext";
import { authAPI } from "../api/auth.service";
import { useMutation, useQuery } from "@tanstack/react-query";
import { storage } from "@/utils/storage";

export const useAuth = () => {
  const context = useAuthContext();

  // Mutations
  const loginMutation = useMutation({
    mutationFn: (data) => authAPI.login(data),
    onSuccess: (response) => {
      const { user, accessToken, refreshToken } = response.data.data;
      storage.setAccessToken(accessToken);
      storage.setRefreshToken(refreshToken);
      storage.setUser(user);
      context.setUser(user);
      context.setIsAuthenticated(true);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data) => authAPI.register(data),
  });

  const logoutMutation = useMutation({
    mutationFn: () => authAPI.logout(),
    onSettled: () => {
      storage.clearAuthData();
      context.setUser(null);
      context.setIsAuthenticated(false);
    }
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: (email) => authAPI.forgotPassword(email),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (data) => authAPI.resetPassword(data),
  });

  const verifyEmailMutation = useMutation({
    mutationFn: (data) => authAPI.verifyEmail(data),
  });

  const sendOTPMutation = useMutation({
    mutationFn: (phone) => authAPI.sendOTP(phone),
  });

  const verifyOTPMutation = useMutation({
    mutationFn: (data) => authAPI.verifyOTP(data),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data) => authAPI.changePassword(data),
    onSuccess: () => {
      logoutMutation.mutate();
    }
  });

  // Query for profile
  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: () => authAPI.getMe(),
    enabled: context.isAuthenticated,
    onSuccess: (response) => {
      if (response.data.success) {
        const userData = response.data.data.user;
        context.setUser(userData);
        storage.setUser(userData);
      }
    }
  });

  return {
    ...context,
    // Operations
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    resetPassword: resetPasswordMutation.mutateAsync,
    verifyEmail: verifyEmailMutation.mutateAsync,
    sendOTP: sendOTPMutation.mutateAsync,
    verifyOTP: verifyOTPMutation.mutateAsync,
    changePassword: changePasswordMutation.mutateAsync,
    
    // Statuses
    isLoginLoading: loginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
    isLogoutLoading: logoutMutation.isPending,
    isForgotLoading: forgotPasswordMutation.isPending,
    isResetLoading: resetPasswordMutation.isPending,
    isVerifyEmailLoading: verifyEmailMutation.isPending,
    isSendOTPLoading: sendOTPMutation.isPending,
    isVerifyOTPLoading: verifyOTPMutation.isPending,
    isChangePasswordLoading: changePasswordMutation.isPending,
    
    // Errors (Optional, can be handled in pages)
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    forgotError: forgotPasswordMutation.error,
    // ... expose others if needed
    
    // Full mutation objects for more control
    loginMutation,
    registerMutation,
    forgotPasswordMutation,
    resetPasswordMutation,
    verifyEmailMutation,
    sendOTPMutation,
    verifyOTPMutation,
    changePasswordMutation
  };
};
