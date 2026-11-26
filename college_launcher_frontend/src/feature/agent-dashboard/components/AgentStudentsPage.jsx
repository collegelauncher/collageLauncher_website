"use client";

import { useState } from "react";
import { useAgentStudents, useAgentStudent } from "../hooks/useAgent";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import Card from "@/shared/components/ui/Card";
import { formatDate } from "@/utils/helpers";
import {
  RiUserLine,
  RiLoader4Line,
  RiArrowLeftLine,
  RiBuilding2Line,
} from "react-icons/ri";

// ─── Student Detail ───────────────────────────────────────────────────────────
function StudentDetail({ studentId, onBack }) {
  const { data, isLoading } = useAgentStudent(studentId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const { student, applications = [], commissions = [], commissionEarned } = data || {};
  const u = student?.userId || {};

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
      >
        <RiArrowLeftLine />
        Back to Students
      </button>

      {/* Student Header */}
      <Card className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
          <RiUserLine className="text-3xl text-gray-400" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-bold text-gray-900">{u.name}</h2>
          </div>
          <p className="text-sm text-gray-500">{u.email}</p>
          {student?.assignedCounselorId && (
            <p className="text-xs text-gray-400 mt-1">
              Counselor: {student.assignedCounselorId.name}
            </p>
          )}
        </div>
        <div className="bg-emerald-50 rounded-xl px-5 py-3 text-center">
          <p className="text-xl font-bold text-emerald-700">₹{(commissionEarned ?? 0).toLocaleString()}</p>
          <p className="text-xs text-emerald-600 font-medium mt-0.5">Commission Earned</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Applications */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Applications</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {applications.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-6 text-center">No applications</p>
            ) : (
              applications.map((app) => (
                <div key={app._id} className="px-6 py-4 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
                    {app.college?.logo ? (
                      <img src={app.college.logo} alt="" className="h-full w-full object-contain" />
                    ) : (
                      <RiBuilding2Line className="text-gray-400 text-sm" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{app.college?.name}</p>
                    <p className="text-xs text-gray-400">{app.course} · {formatDate(app.createdAt)}</p>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Commissions */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Commissions</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {commissions.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-6 text-center">No commissions yet</p>
            ) : (
              commissions.map((c) => (
                <div key={c._id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">₹{c.amount?.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">{formatDate(c.createdAt ?? c.updatedAt)}</p>
                  </div>
                  <StatusBadge status={c.status} size="sm" />
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Students List ────────────────────────────────────────────────────────────
export default function AgentStudentsPage() {
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const { params, queryParams, handleSearch, handlePageChange } = useTableParams();
  const { data, isLoading } = useAgentStudents(queryParams);

  if (selectedStudentId) {
    return <StudentDetail studentId={selectedStudentId} onBack={() => setSelectedStudentId(null)} />;
  }

  const columns = [
    {
      key: "name",
      label: "Student",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
            <RiUserLine className="text-gray-400 text-sm" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{row.userId?.name}</p>
            <p className="text-xs text-gray-400">{row.userId?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      render: (row) => <span className="text-sm text-gray-600">{row.userId?.phone || "—"}</span>,
    },
    {
      key: "applicationCount",
      label: "Applications",
      render: (row) => (
        <span className="text-sm font-medium text-gray-700">
          {row.applicationCount ?? 0}
          <span className="text-gray-400 font-normal"> ({row.approvedCount ?? 0} approved)</span>
        </span>
      ),
    },
    {
      key: "hasConversion",
      label: "Converted",
      render: (row) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${
            row.hasConversion
              ? "bg-emerald-50 text-emerald-700"
              : "bg-gray-50 text-gray-500"
          }`}
        >
          {row.hasConversion ? "Yes" : "No"}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Referred Students</h1>
        <p className="text-sm text-gray-500 mt-1">Students who registered via your referral link</p>
      </div>

      {/* Summary */}
      {data?.summary && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Referred", value: data.summary.totalReferred, color: "bg-primary-50 text-primary-700" },
            { label: "Converted", value: data.summary.converted, color: "bg-emerald-50 text-emerald-700" },
            { label: "Conversion Rate", value: `${data.summary.conversionRate ?? 0}%`, color: "bg-amber-50 text-amber-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-2xl font-bold">{s.value ?? 0}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <DataTable
        data={data?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={data?.pagination?.total || 0}
        totalPages={data?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        searchPlaceholder="Search students..."
        searchValue={params.search}
        onSearch={handleSearch}
        onPageChange={handlePageChange}
        onRowClick={(row) => row && setSelectedStudentId(row._id)}
        emptyMessage="No referred students found"
        tableId="agent-students"
      />
    </div>
  );
}
