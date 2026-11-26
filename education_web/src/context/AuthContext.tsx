"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { User } from "@/types";
import { useRouter } from "next/navigation";
import apiClient from "@/services/apiClient";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phone: string) => Promise<void>;
  verifyOTP: (otp: string) => Promise<boolean>;
  completeProfile: (data: Partial<User>) => Promise<void>;
  loginWithEmail: (email: string, password: string, role?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithGithub: () => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tempPhone, setTempPhone] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const router = useRouter();

  // Load user from localStorage on mount and check /auth/me
  useEffect(() => {
    if (typeof window === "undefined") return;
    const fetchMe = async () => {
      const params = new URLSearchParams(window.location.search);
      const urlToken = params.get("token");
      if (urlToken) {
        window.localStorage.setItem("access_token", urlToken); document.cookie = "access_token=" + urlToken + "; path=/; max-age=86400;";
        // Clear token from URL to keep it clean and secure
        const cleanUrl = window.location.pathname + window.location.search.replace(/[?&]token=[^&]+/, '').replace(/^&/, '?').replace(/\?$/, '');
        window.history.replaceState({}, document.title, cleanUrl);
      }

      const token = window.localStorage.getItem("access_token");
      if (token) {
        try {
          const res = await apiClient.get("/auth/me");
          if (res.data?.data?.user) {
            setUser(res.data.data.user);
            window.localStorage.setItem("current_user", JSON.stringify(res.data.data.user));
          }
        } catch (e) {
          // Token expired or invalid
          window.localStorage.removeItem("current_user");
          window.localStorage.removeItem("access_token"); document.cookie = "access_token=; path=/; max-age=0;";
          setUser(null);
        }
      }
      setIsLoading(false);
    };
    fetchMe();
  }, []);

  const login = useCallback(async (phone: string) => {
    setIsLoading(true);
    try {
      setTempPhone(phone);
      await apiClient.post("/auth/send-otp", { phone });
      setIsNewUser(false);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setIsNewUser(true);
      } else {
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOTP = useCallback(async (otp: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      if (isNewUser) {
        // For new users, simulate success, register them in next step
        setIsLoading(false);
        return true;
      }
      await apiClient.post("/auth/verify-otp", { phone: tempPhone, otp });
      setIsLoading(false);
      return true;
    } catch (error) {
      setIsLoading(false);
      return false;
    }
  }, [tempPhone, isNewUser]);

  const completeProfile = useCallback(async (data: Partial<User>) => {
    setIsLoading(true);
    try {
      if (isNewUser) {
        const referralCode = typeof window !== "undefined" ? window.sessionStorage.getItem("referral_code") : null;
        await apiClient.post("/auth/register", {
          name: data.name,
          email: data.email,
          phone: tempPhone,
          password: "Student@123",
          role: "student",
          ref: referralCode || undefined,
        });
      }

      // Log in to get accessToken
      const loginRes = await apiClient.post("/auth/login", {
        email: data.email,
        password: "Student@123",
        role: "student",
      });

      const { accessToken, user: backendUser } = loginRes.data.data;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("access_token", accessToken); document.cookie = "access_token=" + accessToken + "; path=/; max-age=86400;";
        window.localStorage.setItem("current_user", JSON.stringify(backendUser));
      }
      setUser(backendUser);
    } catch (error: any) {
      if (error.response?.status === 409 || !isNewUser) {
        try {
          // Attempt to login directly if user exists
          const loginRes = await apiClient.post("/auth/login", {
            email: data.email,
            password: "Student@123",
            role: "student",
          });
          const { accessToken, user: backendUser } = loginRes.data.data;
          if (typeof window !== "undefined") {
            window.localStorage.setItem("access_token", accessToken); document.cookie = "access_token=" + accessToken + "; path=/; max-age=86400;";
            window.localStorage.setItem("current_user", JSON.stringify(backendUser));
          }
          setUser(backendUser);
        } catch {
          throw new Error("Conflict or invalid password. Please log in using the email login page.");
        }
      } else {
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  }, [tempPhone, isNewUser]);

  const loginWithEmail = useCallback(async (email: string, password: string, role = "student") => {
    setIsLoading(true);
    try {
      const res = await apiClient.post("/auth/login", { email, password, role });
      const { accessToken, user: backendUser } = res.data.data;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("access_token", accessToken); document.cookie = "access_token=" + accessToken + "; path=/; max-age=86400;";
        window.localStorage.setItem("current_user", JSON.stringify(backendUser));
      }
      setUser(backendUser);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const googleUser: User = {
      id: `google_${Date.now()}`,
      phone: "",
      name: "Google User",
      email: "user@gmail.com",
      avatar: "https://lh3.googleusercontent.com/a/default",
      profileCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== "undefined") {
      window.localStorage.setItem("current_user", JSON.stringify(googleUser));
      window.localStorage.setItem("access_token", "google_mock_token"); document.cookie = "access_token=" + "google_mock_token" + "; path=/; max-age=86400;";
    }
    setUser(googleUser);
    setIsLoading(false);
  }, []);

  const loginWithGithub = useCallback(async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const githubUser: User = {
      id: `github_${Date.now()}`,
      phone: "",
      name: "GitHub User",
      email: "user@github.com",
      avatar: "https://github.com/identicons/default.png",
      profileCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== "undefined") {
      window.localStorage.setItem("current_user", JSON.stringify(githubUser));
      window.localStorage.setItem("access_token", "github_mock_token"); document.cookie = "access_token=" + "github_mock_token" + "; path=/; max-age=86400;";
    }
    setUser(githubUser);
    setIsLoading(false);
  }, []);

  const logout = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("current_user");
      window.localStorage.removeItem("access_token"); document.cookie = "access_token=; path=/; max-age=0;";
    }
    setUser(null);
    router.push("/");
  }, [router]);

  const updateUser = useCallback((data: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...data, updatedAt: new Date().toISOString() };
      setUser(updatedUser);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("current_user", JSON.stringify(updatedUser));
      }
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        verifyOTP,
        completeProfile,
        loginWithEmail,
        loginWithGoogle,
        loginWithGithub,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
