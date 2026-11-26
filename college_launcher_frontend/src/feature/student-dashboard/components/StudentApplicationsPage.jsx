"use client";

import React from "react";

import {
  RiFileTextLine,
  RiCalendarLine,
  RiMoneyRupeeCircleLine,
  RiBuildingLine,
} from "react-icons/ri";

import {
  useMyApplications,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import StatusBadge from "@/shared/components/ui/StatusBadge";
import Card from "@/shared/components/ui/Card";

const StudentApplicationsPage = () => {

  // ───────────────────────────────────────────────────────────
  // Backend API
  // GET /student/applications
  // ───────────────────────────────────────────────────────────
  const {
    data: applicationsData,
    isLoading,
  } = useMyApplications();

  // ───────────────────────────────────────────────────────────
  // Safe Applications Array
  // ───────────────────────────────────────────────────────────
  const apps = Array.isArray(
    applicationsData?.applications
  )
    ? applicationsData.applications
    : Array.isArray(applicationsData?.data?.data)
      ? applicationsData.data.data
      : Array.isArray(applicationsData?.data)
        ? applicationsData.data
        : Array.isArray(applicationsData)
          ? applicationsData
          : [];

  // ───────────────────────────────────────────────────────────
  // Loading
  // ───────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6">

        <div>
          <div className="h-8 w-52 bg-gray-200 rounded animate-pulse mb-2" />

          <div className="h-4 w-72 bg-gray-100 rounded animate-pulse" />
        </div>

        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-36 bg-gray-200 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────
  // Empty State
  // ───────────────────────────────────────────────────────────
  if (apps.length === 0) {
    return (
      <div className="space-y-6">

        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            My Applications
          </h1>

          <p className="text-sm text-gray-500 font-medium mt-1">
            Track your college applications
          </p>
        </div>

        <Card className="p-10 text-center rounded-2xl">
          <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <RiFileTextLine className="text-3xl text-gray-400" />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            No applications yet
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            You haven&apos;t applied to any colleges yet.
          </p>
        </Card>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────
  // Render
  // ───────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            My Applications
          </h1>

          <p className="text-sm text-gray-500 font-medium mt-1">
            Track your college applications
          </p>
        </div>

      </div>

      {/* Applications */}
      <div className="grid grid-cols-1 gap-5">

        {apps.map((app) => (

          <Card
            key={app?._id}
            className="p-5 rounded-2xl border border-gray-100 hover:shadow-md transition-all duration-300"
          >

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

              {/* Left */}
              <div className="flex items-start gap-4">

                {/* Icon */}
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center text-blue-600 shrink-0">
                  <RiBuildingLine className="text-2xl" />
                </div>

                {/* Content */}
                <div className="min-w-0">

                  {/* Course */}
                  <h3 className="font-bold text-gray-900 text-base">
                    {app?.course || "Course"}
                  </h3>

                  {/* College */}
                  <p className="text-sm text-gray-500 mt-1">
                    {app?.collegeId?.name || "College Name"}
                  </p>

                  {/* Meta */}
                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-500">

                    {/* Applied Date */}
                    <span className="flex items-center gap-1.5">
                      <RiCalendarLine className="text-gray-400" />

                      Applied:
                      {" "}
                      {app?.createdAt
                        ? new Date(
                          app.createdAt
                        ).toLocaleDateString("en-IN")
                        : "N/A"}
                    </span>

                    {/* Fee */}
                    <span className="flex items-center gap-1.5">
                      <RiMoneyRupeeCircleLine className="text-gray-400" />

                      Fee:
                      {" "}
                      ₹
                      {Number(
                        app?.applicationFee || 0
                      ).toLocaleString()}
                    </span>

                  </div>

                </div>
              </div>

              {/* Right */}
              <div className="flex items-center justify-end">
                <StatusBadge
                  status={app?.status || "pending"}
                />
              </div>

            </div>

          </Card>
        ))}
      </div>
    </div>
  );
};

export default StudentApplicationsPage;
