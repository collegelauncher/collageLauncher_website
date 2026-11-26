import api from "@/services/axios";

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  
  login: (data) => api.post("/auth/login", data),
  
  logout: () => api.post("/auth/logout"),
  
  refreshToken: (refreshToken) => api.post("/auth/refresh-token", { refreshToken }),
  
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  
  resetPassword: (data) => api.post("/auth/reset-password", data),
  
  verifyEmail: (data) => api.post("/auth/verify-email", data),
  
  sendOTP: (phone) => api.post("/auth/send-otp", { phone }),
  
  verifyOTP: (data) => api.post("/auth/verify-otp", data),
  
  changePassword: (data) => api.post("/auth/change-password", data),
  
  getMe: () => api.get("/auth/me")
};
