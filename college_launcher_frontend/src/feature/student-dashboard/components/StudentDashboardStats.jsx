"use client";

import React from "react";
import {
  RiCalendarLine,
  RiCheckboxLine,
  RiBuildingLine,
  RiNotification3Line,
} from "react-icons/ri";

import { useStudentDashboard } from "../hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";

const StudentDashboardStats = () => {
  // ───────────────────────────────────────────────────────────
  // Dashboard API
  // ───────────────────────────────────────────────────────────
  const {
    data: dashboardData,
    isLoading,
  } = useStudentDashboard();

  // ───────────────────────────────────────────────────────────
  // Loading
  // ───────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-5">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-8 bg-gray-200 rounded w-1/2" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────
  // Safe Stats
  // ───────────────────────────────────────────────────────────
  const stats = dashboardData?.stats || {};

  const applications = stats?.applications || {};

  const notifications = stats?.notifications || {};

  // ───────────────────────────────────────────────────────────
  // Stat Cards
  // ───────────────────────────────────────────────────────────
  const statItems = [
    {
      label: "Total Applications",
      value: applications?.total || 0,
      icon: RiCheckboxLine,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Pending Applications",
      value: applications?.pending || 0,
      icon: RiCalendarLine,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Approved Applications",
      value: applications?.approved || 0,
      icon: RiCheckboxLine,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Unread Notifications",
      value: notifications?.unread || 0,
      icon: RiNotification3Line,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {statItems.map((item, index) => (
        <Card
          key={index}
          className="p-5 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3">
            <div
              className={`h-10 w-10 rounded-lg flex items-center justify-center ${item.bg} border border-gray-100`}
            >
              <item.icon className={`text-lg ${item.color}`} />
            </div>

            <div>
              <p className="text-lg font-black text-gray-900">
                {item.value}
              </p>

              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                {item.label}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default StudentDashboardStats;