"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthContext } from "@/provider/AuthContext";

const roleDashboardMap = {
  student: "/dashboard/student",
  counselor: "/dashboard/counselor",
  agent: "/dashboard/agent",
  college_admin: "/dashboard/college",
  college: "/dashboard/college",
  finance: "/dashboard/finance/dashboard",
  super_admin: "/dashboard",
  admin: "/dashboard",
};

const getRoleValue = (user) => {
  if (typeof user?.role === "string") return user.role;
  return user?.role?.value || "super_admin";
};

// Prefix-based allowed routes per role.
// Guard uses startsWith(), so listing the base path covers ALL sub-routes automatically.
// super_admin and admin get full access — handled separately below.
const roleAllowedPrefixes = {
  student: ["/dashboard/student"],
  counselor: ["/dashboard/counselor"],
  agent: ["/dashboard/agent"],
  college_admin: ["/dashboard/college"],
  college: ["/dashboard/college"],
  finance: ["/dashboard/finance"],
};

export default function DashboardRedirectGuard({ children }) {
  const { user, isLoading } = useAuthContext();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    // Unauthenticated user — redirect to login
    if (!user) {
      router.replace("/login");
      return;
    }

    const userRole = getRoleValue(user);

    // super_admin and admin can access everything — no restriction
    if (userRole === "super_admin" || userRole === "admin") {
      // If they land on bare /dashboard, let them stay (it's their home)
      return;
    }

    // For all other roles: redirect /dashboard → their home
    if (pathname === "/dashboard") {
      const roleDashboard = roleDashboardMap[userRole];
      if (roleDashboard) {
        router.replace(roleDashboard);
        return;
      }
    }

    // Check if current path is allowed for this role
    const allowedPrefixes = roleAllowedPrefixes[userRole];

    if (!allowedPrefixes) {
      // Unknown role — send to login for safety
      router.replace("/login");
      return;
    }

    const isAllowed = allowedPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
    );

    if (!isAllowed) {
      // Role trying to access a route it shouldn't — redirect to their dashboard
      const dashboard = roleDashboardMap[userRole] || "/login";
      router.replace(dashboard);
    }
  }, [user, isLoading, router, pathname]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
