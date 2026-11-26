"use client";

import React from "react";
import {
  RiUserLine,
  RiBuildingLine,
  RiTeamLine,
} from "react-icons/ri";

import { useStudentDashboard } from "../hooks/useStudentDashboard";

import Card from "@/shared/components/ui/Card";
import StudentDashboardStats from "./StudentDashboardStats";

const StudentDashboardPage = () => {
  // ───────────────────────────────────────────────────────────
  // Dashboard API
  // ───────────────────────────────────────────────────────────
  const {
    data: dashboardData,
    isLoading,
  } = useStudentDashboard();

  // ───────────────────────────────────────────────────────────
  // Safe Data Mapping
  // ───────────────────────────────────────────────────────────
  const recentApplications = Array.isArray(
    dashboardData?.recentApplications
  )
    ? dashboardData.recentApplications
    : [];

  const counselor =
    dashboardData?.counselor || null;

  const completionScore =
    dashboardData?.student?.completionScore || 0;

  // ───────────────────────────────────────────────────────────
  // Status Colors
  // ───────────────────────────────────────────────────────────
  const getStatusColor = (status = "pending") => {
    const colors = {
      pending:
        "bg-amber-50 text-amber-600 border-amber-200",

      approved:
        "bg-emerald-50 text-emerald-600 border-emerald-200",

      admitted:
        "bg-blue-50 text-blue-600 border-blue-200",

      enrolled:
        "bg-purple-50 text-purple-600 border-purple-200",

      rejected:
        "bg-red-50 text-red-600 border-red-200",

      under_review:
        "bg-indigo-50 text-indigo-600 border-indigo-200",
    };

    return colors[status] || colors.pending;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Student Dashboard
          </h1>

          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage your applications and colleges
          </p>
        </div>
      </div>

      {/* Stats */}
      <StudentDashboardStats />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Section */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Recent Applications
            </h2>

            <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-100">
              {isLoading ? (
                <div className="p-6">
                  <div className="animate-pulse space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-16 bg-gray-200 rounded"
                      />
                    ))}
                  </div>
                </div>
              ) : recentApplications.length > 0 ? (
                recentApplications.map((app) => (
                  <div
                    key={app?._id}
                    className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center text-blue-600">
                        <RiBuildingLine className="text-xl" />
                      </div>

                      <div>
                        <p className="font-semibold text-gray-900 text-sm">
                          {app?.course || "N/A"}
                        </p>

                        <p className="text-xs text-gray-500">
                          {app?.collegeId?.name || "College"}
                        </p>

                        <p className="text-xs text-gray-400">
                          {app?.createdAt
                            ? new Date(
                              app.createdAt
                            ).toLocaleDateString("en-IN")
                            : "N/A"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${getStatusColor(
                        app?.status
                      )}`}
                    >
                      {app?.status?.replace("_", " ") ||
                        "pending"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center">
                  <p className="text-sm text-gray-500">
                    No applications yet
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="space-y-6">
          {/* Counselor */}
          <Card className="p-5">
            <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
              <RiTeamLine className="text-blue-600" />
              My Counselor
            </h3>

            {counselor ? (
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center text-emerald-600">
                  <RiUserLine className="text-xl" />
                </div>

                <div>
                  <p className="font-semibold text-gray-900">
                    {counselor?.name || "Counselor"}
                  </p>

                  <p className="text-xs text-gray-500">
                    {counselor?.email || "No email"}
                  </p>

                  {counselor?.specialization && (
                    <p className="text-xs text-emerald-600 mt-1">
                      {counselor.specialization}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No counselor assigned yet
              </p>
            )}
          </Card>

          {/* Profile Completion */}
          <Card className="p-5">
            <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
              <RiBuildingLine className="text-purple-600" />
              Profile Completion
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Completion Score
                </span>

                <span className="text-sm font-bold text-gray-900">
                  {completionScore}%
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${completionScore}%`,
                  }}
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardPage;