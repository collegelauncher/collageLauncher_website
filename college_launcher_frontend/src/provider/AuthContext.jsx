"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { storage } from "@/utils/storage";
import { authAPI } from "@/feature/auth/api/auth.service";
import { useRouter } from "next/navigation";

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: () => {},
  setIsAuthenticated: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const logout = useCallback(() => {
    storage.clearAuthData();
    setUser(null);
    setIsAuthenticated(false);
    router.push("/login");
  }, [router]);

  const refreshProfile = useCallback(async () => {
    try {
      const response = await authAPI.getMe();
      if (response.data.success) {
        const userData = response.data.data.user;
        setUser(userData);
        setIsAuthenticated(true);
        storage.setUser(userData);
      }
    } catch (err) {
      if (!storage.getAccessToken()) {
        setIsAuthenticated(false);
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const token = storage.getAccessToken();
      const storedUser = storage.getUser();
      
      if (token) {
        if (storedUser) {
          setUser(storedUser);
          setIsAuthenticated(true);
          setIsLoading(false);
          refreshProfile();
        } else {
          await refreshProfile();
        }
      } else {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [refreshProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        setUser,
        setIsAuthenticated,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
