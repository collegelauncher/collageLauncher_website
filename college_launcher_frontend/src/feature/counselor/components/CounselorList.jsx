"use client";

import React, { useState, useEffect } from "react";

import {
  useCounselors,
  useDeleteCounselor,
  useUpdateCounselorStatus,
} from "../hooks/useCounselor";

import AssignStudentsModal from "./AssignStudentsModal";
import AssignLeadsModal from "./AssignLeadsModal";

import { useTableParams } from "@/shared/hooks/useTableParams";

import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";

import { formatDate } from "@/utils/helpers";

import {
  RiUserLine,
  RiToggleLine,
  RiCalendarLine,
  RiDeleteBinLine,
  RiUserAddLine,
  RiContactsLine,
} from "react-icons/ri";

const CounselorList = ({ onEdit }) => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange,
  } = useTableParams({ limit: 10 });

  const [assignStudentsCounselor, setAssignStudentsCounselor] =
    useState(null);
  const [assignLeadsCounselor, setAssignLeadsCounselor] =
    useState(null);
  const [confirmState, setConfirmState] = useState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });
  const openConfirm = ({ title, message, onConfirm, variant = "danger" }) => setConfirmState({ open: true, title, message, onConfirm, variant });
  const handleConfirmAction = () => { if (confirmState.onConfirm) confirmState.onConfirm(); setConfirmState({ ...confirmState, open: false }); };
  const handleCancelConfirm = () => setConfirmState({ ...confirmState, open: false });

  const {
    data,
    isLoading,
    refetch,
  } = useCounselors(queryParams);

  const deleteMutation =
    useDeleteCounselor();

  const statusMutation =
    useUpdateCounselorStatus();

  const counselors = data?.data || [];

  const pagination =
    data?.pagination || {};

  // Debug
  useEffect(() => {
    console.log(
      "Counselors data updated:",
      counselors
    );
  }, [counselors]);

  const statusOptions = [
    {
      value: "active",
      label: "Active",
    },

    {
      value: "inactive",
      label: "Inactive",
    },
  ];

  const columns = [
    {
      key: "name",

      label: "Counselor",

      render: (counselor) => (
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-11 w-11 items-center
              justify-center rounded-xl
              bg-gradient-to-br
              from-indigo-50 to-indigo-100
              text-indigo-600
            "
          >
            <RiUserLine className="text-xl" />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900">
              {counselor.name}
            </p>

            <p className="text-xs text-gray-500">
              {counselor.email}
            </p>

            {counselor.phone && (
              <p className="text-xs text-gray-400">
                {counselor.phone}
              </p>
            )}
          </div>
        </div>
      ),
    },

    {
      key: "specialization",

      label: "Specialization",

      render: (counselor) => (
        <span className="text-sm text-gray-600">
          {counselor.specialization ||
            "N/A"}
        </span>
      ),
    },

    {
      key: "region",

      label: "Region",

      render: (counselor) => (
        <span className="text-sm text-gray-600">
          {counselor.region || "N/A"}
        </span>
      ),
    },

    {
      key: "studentCount",

      label: "Students",

      render: (counselor) => (
        <span className="text-sm font-semibold text-gray-900">
          {counselor.studentCount || 0}
        </span>
      ),
    },

    {
      key: "status",
      label: "Status",
      render: (counselor) => {
        const isActive = counselor.isActive;
        return (
          <span
            className={`
              inline-flex items-center
              rounded-xl px-3 py-1
              text-xs font-semibold
              ${isActive
                ? "bg-emerald-50 text-emerald-600"
                : "bg-gray-100 text-gray-500"
              }
            `}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },

    {
      key: "createdAt",
      label: "Joined",
      render: (counselor) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine className="text-base text-gray-400" />
          {formatDate(counselor.createdAt)}
        </div>
      ),
    },

    {
      key: "actions",
      label: "Actions",
      render: (counselor) => (
        <ActionButtons
          primaryAction={{
            label: "Edit",
            onClick: () => onEdit(counselor),
            props: {
              size: "sm",
              className:
                "min-w-[95px] px-5 py-2.5 rounded-xl font-semibold",
            },
          }}
          secondaryActions={[
            {
              label: counselor.isActive ? "Deactivate" : "Activate",
              icon: (
                <RiToggleLine className="h-5 w-5" />
              ),
              onClick: () => {
                const newStatus = counselor.isActive ? "inactive" : "active";
                statusMutation.mutate({
                  id: counselor._id,
                  status: newStatus,
                });
              },
            },

            {
              label: "Assign Students",
              icon: <RiUserAddLine className="h-5 w-5" />,
              onClick: () => setAssignStudentsCounselor(counselor),
            },

            {
              label: "Assign Leads",
              icon: <RiContactsLine className="h-5 w-5" />,
              onClick: () => setAssignLeadsCounselor(counselor),
            },

            {
              type: "separator",
            },

            {
              label: "Delete Counselor",
              icon: (
                <RiDeleteBinLine className="h-5 w-5" />
              ),
              onClick: () => {
                openConfirm({
                  title: "Delete Counselor",
                  message: `Delete counselor ${counselor.name}? This action cannot be undone.`,
                  onConfirm: () => deleteMutation.mutate(counselor._id),
                  variant: "danger"
                });
              },
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        data={counselors}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search by name, email or phone..."
        filters={[
          {
            key: "status",
            label: "All Status",
            options: statusOptions,
          },
        ]}
        filterValues={{
          status: params.status,
        }}
        onFilter={handleFilter}
        emptyMessage="No counselors found"
        tableId="counselors"
        onEdit={onEdit}
      />

      <AssignStudentsModal
        isOpen={!!assignStudentsCounselor}
        counselor={assignStudentsCounselor}
        onClose={() => setAssignStudentsCounselor(null)}
      />

      <AssignLeadsModal
        isOpen={!!assignLeadsCounselor}
        counselor={assignLeadsCounselor}
        onClose={() => setAssignLeadsCounselor(null)}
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

export default CounselorList;
