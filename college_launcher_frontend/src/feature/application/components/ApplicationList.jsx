"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { 
  useApplications, 
  useUpdateApplicationStatus,
  useDeleteApplication
} from "../hooks/useApplication";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import Button from "@/shared/components/ui/Button";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import AssignCounselorModal from "./AssignCounselorModal";
import { 
  RiMore2Fill, 
  RiToggleLine,
  RiCalendarLine,
  RiMoneyRupeeCircleLine,
  RiDeleteBinLine,
  RiUserFollowLine,
} from "react-icons/ri";

const ApplicationList = ({ onEdit }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { params, queryParams, handleSearch, handleFilter, handlePageChange } = useTableParams({ limit: 10 });
  
  const [activeMenu, setActiveMenu] = useState(null);
  const [assignApplication, setAssignApplication] = useState(null);
  const [confirmState, setConfirmState] = useState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });
  const openConfirm = ({ title, message, onConfirm, variant = "danger" }) => setConfirmState({ open: true, title, message, onConfirm, variant });
  const handleConfirmAction = () => { if (confirmState.onConfirm) confirmState.onConfirm(); setConfirmState({ ...confirmState, open: false }); };
  const handleCancelConfirm = () => setConfirmState({ ...confirmState, open: false });
  
  const { data, isLoading } = useApplications(queryParams);
  const statusMutation = useUpdateApplicationStatus();
  const deleteMutation = useDeleteApplication();

  const applications = data?.data || [];
  const pagination = data?.pagination || {};

  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "reviewed", label: "Reviewed" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "admitted", label: "Admitted" },
    { value: "enrolled", label: "Enrolled" },
    { value: "completed", label: "Completed" },
    { value: "withdrawn", label: "Withdrawn" }
  ];

  const columns = [
    {
      key: "course",
      label: "Course",
      render: (app) => {
        const handleCourseClick = (e) => {
          e.stopPropagation();
          onEdit(app);
        };
        return (
          <div onClick={handleCourseClick} className="cursor-pointer group">
            <p className="font-semibold text-gray-900 text-sm group-hover:text-primary-600 group-hover:underline transition-colors">
              {app.course}
            </p>
            <p className="text-xs text-gray-500">{app.collegeId?.name}</p>
          </div>
        );
      }
    },
    {
      key: "student",
      label: "Student",
      render: (app) => {
        const handleStudentClick = (e) => {
          e.stopPropagation();
          if (app.studentId?._id) {
            let basePath = "/dashboard/students";
            if (pathname.includes("/counselor")) {
              basePath = "/dashboard/counselor/students";
            } else if (pathname.includes("/agent")) {
              basePath = "/dashboard/agent/students";
            }
            router.push(`${basePath}/${app.studentId._id}`);
          }
        };
        return (
          <div onClick={handleStudentClick} className="cursor-pointer group">
            <p className="font-semibold text-gray-900 text-sm group-hover:text-primary-600 group-hover:underline transition-colors">
              {app.studentId?.userId?.name || app.studentId?.name || "N/A"}
            </p>
            <p className="text-xs text-gray-500">{app.studentId?.userId?.email || app.studentId?.email || "—"}</p>
          </div>
        );
      }
    },
    {
      key: "status",
      label: "Status",
      render: (app) => (
        <StatusBadge status={app.status} />
      )
    },
    {
      key: "payment",
      label: "Payment",
      render: (app) => (
        <span className={`px-2 py-1 text-xs font-bold rounded ${
          app.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
        }`}>
          {app.paymentStatus}
        </span>
      )
    },
    {
      key: "fee",
      label: "Fee",
      render: (app) => (
        <div className="flex items-center gap-1 text-xs">
          <RiMoneyRupeeCircleLine className="text-gray-400" />
          ₹{(app.applicationFee || 0).toLocaleString()}
        </div>
      )
    },
    {
      key: "createdAt",
      label: "Applied",
      render: (app) => (
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <RiCalendarLine className="text-gray-400" />
          {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </div>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (app) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(app);
            }}
          >
            View Details
          </Button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveMenu(activeMenu === app._id ? null : app._id);
            }}
            className={`p-2 rounded-lg transition-all duration-200 ${
              activeMenu === app._id 
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' 
                : 'bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-600'
            }`}
          >
            <RiMore2Fill className="text-lg" />
          </button>

          {activeMenu === app._id && (
            <>
              <div className="fixed inset-0 z-30" onClick={(e) => { e.stopPropagation(); setActiveMenu(null); }} />
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-40">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setAssignApplication(app);
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  <RiUserFollowLine className="text-lg" />
                  Assign Counselor
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const newStatus = app.status === 'pending' ? 'approved' : 'pending';
                    statusMutation.mutate({ id: app._id, data: { status: newStatus } });
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  <RiToggleLine className="text-lg" />
                  Quick Toggle
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openConfirm({
                      title: "Delete Application",
                      message: `Delete application for ${app.course}? This action cannot be undone.`,
                      onConfirm: () => deleteMutation.mutate(app._id),
                      variant: "danger"
                    });
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <RiDeleteBinLine className="text-lg" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <>
      <DataTable
        data={applications}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search by course or student..."
        filters={[
          {
            key: "status",
            label: "All Status",
            options: statusOptions
          }
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        emptyMessage="No applications found"
        tableId="applications"
        showDetailPanel={false}
        onEdit={onEdit}
      />

      <AssignCounselorModal
        isOpen={!!assignApplication}
        application={assignApplication}
        onClose={() => setAssignApplication(null)}
      />

      <ConfirmModal
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmVariant={confirmState.variant}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelConfirm}
      />
    </>
  );
};

export default ApplicationList;