"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { useStudentById } from "../hooks/useStudent";
import { useCounselorStudent } from "@/feature/counselor-dashboard/hooks/useCounselor";
import { useAgentStudent } from "@/feature/agent-dashboard/hooks/useAgent";
import { useUserActivity } from "@/feature/user/hooks/useUser";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import {
  RiArrowLeftLine,
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiMapPinLine,
  RiPulseLine,
  RiTimeLine,
  RiBookOpenLine,
  RiMoneyRupeeCircleLine,
  RiGraduationCapLine,
  RiUserFollowLine,
  RiCompassLine,
  RiCalendarLine,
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

const StudentDetailsPage = ({ params: paramsPromise }) => {
  const params = React.use(paramsPromise);
  const { id } = params;
  const router = useRouter();
  const pathname = usePathname();

  const isCounselor = pathname?.includes("/dashboard/counselor");
  const isAgent = pathname?.includes("/dashboard/agent");
  const isAdmin = !isCounselor && !isAgent;

  const counselorResult = useCounselorStudent(isCounselor ? id : null);
  const agentResult = useAgentStudent(isAgent ? id : null);
  const adminResult = useStudentById(isAdmin ? id : null);

  const { data: student, isLoading, isError } = isCounselor
    ? counselorResult
    : isAgent
    ? agentResult
    : adminResult;

  // We can fetch the user activity since student.userId contains the related user details
  const userId = student?.userId?._id || student?.userId;
  const { data: activities, isLoading: isActivityLoading } = useUserActivity(userId, isAdmin);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-gray-500 font-medium text-sm">Loading student details...</p>
        </div>
      </div>
    );
  }

  if (isError || !student) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Student not found</h2>
          <p className="text-gray-500 text-sm mb-4">The student details could not be retrieved.</p>
          <Button variant="outline" onClick={() => router.back()} className="mt-4">
            Back to List
          </Button>
        </div>
      </div>
    );
  }

  const logs = Array.isArray(activities) ? activities : [];
  const user = student.userId || {};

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
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              Student Profile
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-0.5">
              Comprehensive student demographics, preferences, and academics.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <StatusBadge isActive={user.isActive} />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Basic Demographics & Address */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 text-center flex flex-col items-center">
            {/* Avatar */}
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-purple-100 overflow-hidden mb-4 border border-purple-400">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name || student.name} className="h-full w-full object-cover" />
              ) : (
                (user.name || student.name || "S").charAt(0).toUpperCase()
              )}
            </div>

            <h2 className="text-xl font-bold text-gray-950">{user.name || student.name}</h2>
            {student.rollNumber && (
              <p className="text-xs bg-purple-50 text-purple-700 border border-purple-100 rounded-lg px-2.5 py-1 font-bold mt-2">
                Roll No: {student.rollNumber}
              </p>
            )}

            <div className="w-full border-t border-gray-100 my-6"></div>

            {/* Details */}
            <div className="w-full space-y-4 text-left text-sm">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                  <RiMailLine className="text-gray-500" />
                </div>
                <div className="truncate">
                  <p className="text-xs text-gray-400 font-medium">Email Address</p>
                  <p className="text-gray-700 font-semibold truncate">{user.email || "—"}</p>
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

              {student.dateOfBirth && (
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <RiCalendarLine className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Date of Birth</p>
                    <p className="text-gray-700 font-semibold">
                      {new Date(student.dateOfBirth).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              )}

              {student.gender && (
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <RiUserLine className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Gender</p>
                    <p className="text-gray-700 font-semibold capitalize">{student.gender?.replace("_", " ")}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Address Details Card */}
          <Card className="p-6">
            <h3 className="font-bold text-gray-900 text-md mb-4 flex items-center gap-2">
              <RiMapPinLine className="text-purple-600" /> Address Details
            </h3>
            {student.address ? (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Street</p>
                  <p className="text-gray-800 font-semibold mt-0.5">{student.address.street || "—"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400 font-medium">City</p>
                    <p className="text-gray-800 font-semibold mt-0.5">{student.address.city || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">State</p>
                    <p className="text-gray-800 font-semibold mt-0.5">{student.address.state || "—"}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Pincode</p>
                    <p className="text-gray-800 font-semibold mt-0.5">{student.address.pincode || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Country</p>
                    <p className="text-gray-800 font-semibold mt-0.5">{student.address.country || "India"}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No address details specified.</p>
            )}
          </Card>
        </div>

        {/* Right Column: Preferences, Academics, and Activity */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Preferences Card */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <RiCompassLine className="text-purple-600" /> Admission Preferences
            </h3>

            {student.preferences ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Course Interest</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {student.preferences.courseInterest?.length > 0 ? (
                      student.preferences.courseInterest.map((c, i) => (
                        <span key={i} className="text-xs bg-purple-50 text-purple-700 border border-purple-100 rounded-md px-2 py-0.5 font-semibold">
                          {c}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm font-semibold text-gray-800">—</span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-400 font-medium">Preferred Mode</p>
                  <p className="text-sm font-semibold text-gray-800 mt-1 capitalize">
                    {student.preferences.preferredMode?.replace("_", " ") || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400 font-medium">Estimated Budget</p>
                  {student.preferences.budget ? (
                    <p className="text-sm font-semibold text-gray-800 mt-1 flex items-center gap-1">
                      <RiMoneyRupeeCircleLine className="text-gray-400" />
                      ₹{(student.preferences.budget.min / 100000).toFixed(1)}L - ₹{(student.preferences.budget.max / 100000).toFixed(1)}L
                    </p>
                  ) : (
                    <p className="text-sm font-semibold text-gray-800 mt-1">—</p>
                  )}
                </div>

                <div>
                  <p className="text-xs text-gray-400 font-medium">Preferred Locations</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {student.preferences.preferredLocations?.length > 0 ? (
                      student.preferences.preferredLocations.map((loc, i) => (
                        <span key={i} className="text-xs bg-blue-50 text-blue-700 border border-blue-100 rounded-md px-2 py-0.5 font-semibold">
                          {loc}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm font-semibold text-gray-800">—</span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-400 font-medium">Assigned Counselor</p>
                  <p className="text-sm font-semibold text-gray-800 mt-1 flex items-center gap-1.5">
                    <RiUserFollowLine className="text-gray-400" />
                    {student.assignedCounselorId?.name || student.assignedCounselorId || "Not Assigned"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400 font-medium">Referred By</p>
                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {student.referredBy?.name || student.referredBy || "Direct / Web Search"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No admission preferences configured.</p>
            )}
          </Card>

          {/* Academic Records Card */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <RiGraduationCapLine className="text-purple-600" /> Academic Details
            </h3>

            {student.academicDetails ? (
              <div className="space-y-6">
                {/* Tenth Standard */}
                {student.academicDetails.tenth && (
                  <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/30">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-bold text-gray-800 text-sm">Class X (10th Standard)</h4>
                      <span className="text-xs font-black bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-md">
                        {student.academicDetails.tenth.marks || student.academicDetails.tenth.percentage}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-gray-600">
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Board</span>
                        <span className="text-gray-800">{student.academicDetails.tenth.board || "—"}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Year</span>
                        <span className="text-gray-800">{student.academicDetails.tenth.year || "—"}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="block text-gray-400 text-[10px] font-normal">School</span>
                        <span className="text-gray-800 truncate block">{student.academicDetails.tenth.school || "—"}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Twelfth Standard */}
                {student.academicDetails.twelfth && (
                  <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/30">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-bold text-gray-800 text-sm">Class XII (12th Standard)</h4>
                      <span className="text-xs font-black bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-md">
                        {student.academicDetails.twelfth.marks || student.academicDetails.twelfth.percentage}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-gray-600">
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Board</span>
                        <span className="text-gray-800">{student.academicDetails.twelfth.board || "—"}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Year</span>
                        <span className="text-gray-800">{student.academicDetails.twelfth.year || "—"}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Stream</span>
                        <span className="text-gray-800 uppercase">{student.academicDetails.twelfth.stream || "—"}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">College / School</span>
                        <span className="text-gray-800 truncate block">{student.academicDetails.twelfth.college || "—"}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Graduation */}
                {student.academicDetails.graduation && (
                  <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/30">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-bold text-gray-800 text-sm">Graduation / Undergrad</h4>
                      <span className="text-xs font-black bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-md">
                        {student.academicDetails.graduation.percentage}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-gray-600">
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Degree</span>
                        <span className="text-gray-800 uppercase">{student.academicDetails.graduation.degree || "—"}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Specialization</span>
                        <span className="text-gray-800 truncate block">{student.academicDetails.graduation.specialization || "—"}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">Passing Year</span>
                        <span className="text-gray-800">{student.academicDetails.graduation.year || "—"}</span>
                      </div>
                      <div>
                        <span className="block text-gray-400 text-[10px] font-normal">University / College</span>
                        <span className="text-gray-800 truncate block">{student.academicDetails.graduation.college || "—"}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No academic history records registered.</p>
            )}
          </Card>

          {/* Activity Logs Timeline */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <RiPulseLine className="text-purple-600" /> Recent Actions / Updates
            </h3>

            {isActivityLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
              </div>
            ) : logs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-10">No recent activity logs found for this student.</p>
            ) : (
              <div className="relative border-l border-gray-100 ml-4 pl-6 space-y-6">
                {logs.map((log, index) => (
                  <div key={log._id || index} className="relative">
                    {/* Circle Dot */}
                    <div className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-white border-2 border-purple-500 flex items-center justify-center">
                      <div className="h-1 w-1 rounded-full bg-purple-500"></div>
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

export default StudentDetailsPage;
