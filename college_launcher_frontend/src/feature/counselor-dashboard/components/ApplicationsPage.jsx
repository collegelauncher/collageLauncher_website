"use client";

import { useState } from "react";
import {
  useCounselorApplications,
  useCounselorApplicationStats,
  useCounselorApplication,
} from "../hooks/useCounselor";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Modal from "@/shared/components/common/Model";
import { formatDate } from "@/utils/helpers";
import { RiBuilding2Line, RiUserLine, RiLoader4Line } from "react-icons/ri";

function ApplicationDetailModal({ appId, onClose }) {
  const { data: appData, isLoading, isError } = useCounselorApplication(appId);
  const app = appData?.data;
  const student = app?.studentId?.userId;

  if (isError) {
    return (
      <Modal isOpen={!!appId} onClose={onClose} title="Application Details" size="lg">
        <div className="text-center py-8">
          <p className="text-sm text-red-500 font-medium">Failed to load application details.</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={!!appId} onClose={onClose} title="Application Details" size="lg">
      {isLoading ? (
        <div className="flex justify-center py-8">
          <RiLoader4Line className="animate-spin text-3xl text-primary-600" />
        </div>
      ) : app ? (
        <div className="space-y-5">
          {/* College */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center border border-gray-100 overflow-hidden shrink-0">
              {app.collegeId?.logo ? (
                <img src={app.collegeId.logo} alt="" className="h-full w-full object-contain" />
              ) : (
                <RiBuilding2Line className="text-gray-400" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{app.collegeId?.name}</p>
              <p className="text-xs text-gray-400">{app.course}</p>
            </div>
            <div className="ml-auto">
              <StatusBadge status={app.status} size="sm" />
            </div>
          </div>

          {/* Student */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <div className="h-10 w-10 rounded-full bg-white border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              {student?.avatar ? (
                <img src={student.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <RiUserLine className="text-gray-400" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{student?.name}</p>
              <p className="text-xs text-gray-400">{student?.email}</p>
              <p className="text-xs text-gray-400">{student?.phone}</p>
            </div>
            <div className="ml-auto">
              <StatusBadge status={student?.kycStatus} size="sm" />
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

export default function ApplicationsPage() {
  const [selectedAppId, setSelectedAppId] = useState(null);
  const { params, queryParams, handleSearch, handleFilter, handlePageChange } = useTableParams();
  const { data: appListResponse, isLoading } = useCounselorApplications(queryParams);
  const appListData = appListResponse?.data || {};
  const { data: statsResponse } = useCounselorApplicationStats();
  const statsData = statsResponse?.data;

  const columns = [
    {
      key: "student",
      label: "Student",
      render: (row) => {
        const u = row.studentId?.userId;
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
              {u?.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : <RiUserLine className="text-gray-400 text-sm" />}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{u?.name || "—"}</p>
              <p className="text-xs text-gray-400">{u?.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "college",
      label: "College",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
            {row.collegeId?.logo ? <img src={row.collegeId.logo} alt="" className="h-full w-full object-contain" /> : <RiBuilding2Line className="text-gray-400 text-xs" />}
          </div>
          <span className="text-sm text-gray-700">{row.collegeId?.name || "—"}</span>
        </div>
      ),
    },
    { key: "course", label: "Course", render: (row) => <span className="text-sm text-gray-600">{row.course || "—"}</span> },
    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    { key: "createdAt", label: "Applied", render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
        <p className="text-sm text-gray-500 mt-1">Monitor all student applications</p>
      </div>

      {/* Stats */}
      {statsData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { label: "Total", value: statsData.total, color: "bg-gray-50 text-gray-700" },
            { label: "Pending", value: statsData.pending, color: "bg-amber-50 text-amber-700" },
            { label: "Reviewed", value: statsData.reviewed, color: "bg-blue-50 text-blue-700" },
            { label: "Approved", value: statsData.approved, color: "bg-emerald-50 text-emerald-700" },
            { label: "Rejected", value: statsData.rejected, color: "bg-red-50 text-red-700" },
            { label: "Admitted", value: statsData.admitted, color: "bg-purple-50 text-purple-700" },
            { label: "This Month", value: statsData.thisMonth, color: "bg-primary-50 text-primary-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-3 ${s.color}`}>
              <p className="text-xl font-bold">{s.value ?? 0}</p>
              <p className="text-xs font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <DataTable
        data={appListData?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={appListData?.pagination?.total || 0}
        totalPages={appListData?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        searchPlaceholder="Search applications..."
        searchValue={params.search}
        onSearch={handleSearch}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "pending", label: "Pending" },
              { value: "reviewed", label: "Reviewed" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "admitted", label: "Admitted" },
              { value: "enrolled", label: "Enrolled" },
            ],
          },
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        onRowClick={(row) => row && setSelectedAppId(row._id)}
        emptyMessage="No applications found"
        tableId="applications"
      />

      {selectedAppId && (
        <ApplicationDetailModal appId={selectedAppId} onClose={() => setSelectedAppId(null)} />
      )}
    </div>
  );
}
