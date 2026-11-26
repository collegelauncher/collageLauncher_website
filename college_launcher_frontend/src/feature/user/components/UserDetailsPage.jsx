"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useUserById, useUserActivity } from "../hooks/useUser";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import RoleBadge from "@/shared/components/ui/RoleBadge";
import {
  RiArrowLeftLine,
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiMapPinLine,
  RiPulseLine,
  RiTimeLine,
  RiCalendarLine,
  RiShieldCheckLine,
  RiBookOpenLine,
  RiAwardLine,
  RiShieldLine,
} from "react-icons/ri";

const ACTION_COLORS = {
  create: "bg-emerald-50 text-emerald-700 border-emerald-200",
  update: "bg-blue-50 text-blue-700 border-blue-200",
  delete: "bg-red-50 text-red-700 border-red-200",
  login: "bg-purple-50 text-purple-700 border-purple-200",
  logout: "bg-gray-100 text-gray-600 border-gray-200",
};

function ActionBadge({ action }) {
  const key = action?.toLowerCase().split(" ")[0];
  const cls = ACTION_COLORS[key] || "bg-gray-100 text-gray-600 border-gray-200";
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-md border text-xs font-semibold ${cls}`}>
      {action || "—"}
    </span>
  );
}

const UserDetailsPage = ({ params: paramsPromise }) => {
  const params = React.use(paramsPromise);
  const { id } = params;
  const router = useRouter();

  const { data: user, isLoading, isError } = useUserById(id);
  const { data: activities, isLoading: isActivityLoading } = useUserActivity(id);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-gray-500 font-medium text-sm">Loading user details...</p>
        </div>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">User not found</h2>
          <p className="text-gray-500 text-sm mb-4">The user details could not be retrieved.</p>
          <Button variant="outline" onClick={() => router.back()} className="mt-4">
            Back to List
          </Button>
        </div>
      </div>
    );
  }

  const logs = Array.isArray(activities) ? activities : [];

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all shadow-sm group"
            title="Go Back"
          >
            <RiArrowLeftLine className="text-xl text-gray-600 group-hover:text-gray-900" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              User Profile
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Detailed metadata and log activities.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <RoleBadge role={user.role} size="md" />
        </div>
      </div>

      {/* Main Info Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Card: Basic Profile */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 text-center flex flex-col items-center">
            {/* Avatar / Initials */}
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-blue-100 overflow-hidden mb-4 border border-blue-400">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                user.name?.charAt(0).toUpperCase()
              )}
            </div>

            <h2 className="text-xl font-bold text-gray-950">{user.name}</h2>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mt-1">
              ID: {user._id}
            </p>

            <div className="w-full border-t border-gray-100 my-6"></div>

            {/* Details */}
            <div className="w-full space-y-4 text-left text-sm">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                  <RiMailLine className="text-gray-500" />
                </div>
                <div className="truncate">
                  <p className="text-xs text-gray-400 font-medium">Email Address</p>
                  <p className="text-gray-700 font-semibold truncate">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                  <RiPhoneLine className="text-gray-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Phone Number</p>
                  <p className="text-gray-700 font-semibold">{user.phone || "—"}</p>
                </div>
              </div>

              {user.region && (
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <RiMapPinLine className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Region</p>
                    <p className="text-gray-700 font-semibold">{user.region}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Status Details Card */}
          <Card className="p-6">
            <h3 className="font-bold text-gray-900 text-md mb-4">Account Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                <span className="text-sm text-gray-500 font-medium">Login Status</span>
                <StatusBadge isActive={user.isActive} />
              </div>

              <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                <span className="text-sm text-gray-500 font-medium">Access Restriction</span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${
                  user.isBlocked
                    ? "bg-rose-50 text-rose-600 border-rose-100"
                    : "bg-emerald-50 text-emerald-600 border-emerald-100"
                }`}>
                  {user.isBlocked ? "Blocked" : "Allowed"}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                <span className="text-sm text-gray-500 font-medium">KYC Verification</span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${
                  user.kycStatus === "approved"
                    ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                    : user.kycStatus === "pending"
                    ? "bg-amber-50 text-amber-600 border-amber-100"
                    : user.kycStatus === "rejected"
                    ? "bg-rose-50 text-rose-600 border-rose-100"
                    : "bg-gray-100 text-gray-600 border-gray-200"
                }`}>
                  {user.kycStatus?.replace("_", " ")}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-medium">Verification Badge</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${
                  user.isVerified
                    ? "bg-blue-50 text-blue-600 border-blue-100"
                    : "bg-gray-100 text-gray-500 border-gray-200"
                }`}>
                  {user.isVerified ? "Verified User" : "Unverified"}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Side: Professional details, bio, and timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Profile Metadata & Bio */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <RiShieldCheckLine className="text-primary-600" /> Profile Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-xs text-gray-400 font-medium">Specialization</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{user.specialization || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Years of Experience</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{user.experience !== undefined ? `${user.experience} Years` : "—"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Last Login</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">
                  {user.lastLogin ? new Date(user.lastLogin).toLocaleString("en-IN") : "Never logged in"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Joined Date</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }) : "—"}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <p className="text-xs text-gray-400 font-medium mb-1.5">Biography</p>
              <div className="text-sm text-gray-700 bg-gray-50/50 rounded-xl p-4 border border-gray-100 min-h-[80px]">
                {user.bio || "No biography provided yet."}
              </div>
            </div>
          </Card>

          {/* Card: Recent User Activities */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <RiPulseLine className="text-primary-600" /> Recent Activity
            </h3>

            {isActivityLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
              </div>
            ) : logs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-10">No recent activity logs found for this user.</p>
            ) : (
              <div className="relative border-l border-gray-100 ml-4 pl-6 space-y-6">
                {logs.map((log, index) => (
                  <div key={log._id || index} className="relative">
                    {/* Circle Dot on Timeline */}
                    <div className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-white border-2 border-primary-500 flex items-center justify-center">
                      <div className="h-1 w-1 rounded-full bg-primary-500"></div>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <ActionBadge action={log.action} />
                      <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                        <RiTimeLine />
                        {log.createdAt ? new Date(log.createdAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        }) : "—"}
                      </span>
                    </div>

                    {log.type && (
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Module: {log.type}
                      </p>
                    )}

                    {log.description && (
                      <p className="text-sm text-gray-700 font-medium mt-1">
                        {log.description}
                      </p>
                    )}

                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div className="mt-2 text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-100 text-gray-500 font-mono overflow-x-auto max-w-full">
                        {JSON.stringify(log.metadata)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UserDetailsPage;
