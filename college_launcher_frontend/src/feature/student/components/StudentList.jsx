"use client";

import React from "react";
import {
  useStudents,
  useUpdateStudentStatus,
  useAssignCounselor,
  useDeleteStudent,
} from "../hooks/useStudent";

import { useTableParams } from "@/shared/hooks/useTableParams";
import { useRouter, usePathname } from "next/navigation";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import AssignCounselorModal from "./AssignCounselorModal";

import {
  RiUserLine,
  RiToggleLine,
  RiCalendarLine,
  RiMoneyRupeeCircleLine,
  RiDeleteBinLine,
  RiUserFollowLine,
  RiEditLine,
} from "react-icons/ri";

const StudentList = ({ onEdit }) => {
  const router = useRouter();
  const pathname = usePathname();
  const {
    params,
    queryParams,
    handleSearch,
    handlePageChange,
  } = useTableParams({ limit: 10 });

  const { data, isLoading } = useStudents(queryParams);

  const statusMutation = useUpdateStudentStatus();
  const assignCounselorMutation = useAssignCounselor();
  const deleteMutation = useDeleteStudent();

  const [confirmState, setConfirmState] = React.useState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });
  const [assignCounselorStudent, setAssignCounselorStudent] = React.useState(null);
  const openConfirm = ({ title, message, onConfirm, variant = "danger" }) => setConfirmState({ open: true, title, message, onConfirm, variant });
  const handleConfirmAction = () => { if (confirmState.onConfirm) confirmState.onConfirm(); setConfirmState({ ...confirmState, open: false }); };
  const handleCancelConfirm = () => setConfirmState({ ...confirmState, open: false });

  const students = data?.data || [];
  const pagination = data?.pagination || {};

  const columns = [
    {
      key: "userInfo",
      label: "Student Details",
      render: (student) => {
        const handleClick = () => {
          let basePath = "/dashboard/students";
          if (pathname.includes("/counselor")) {
            basePath = "/dashboard/counselor/students";
          } else if (pathname.includes("/agent")) {
            basePath = "/dashboard/agent/students";
          }
          router.push(`${basePath}/${student._id}`);
        };
        return (
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={handleClick}
          >
            <div
              className="
                flex h-11 w-11 items-center justify-center
                rounded-xl bg-gradient-to-br
                from-purple-50 to-purple-100
                text-purple-600 shrink-0
              "
            >
              <RiUserLine className="text-xl" />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 group-hover:underline transition-colors">
                {student.userId?.name || student.name}
              </p>

              <p className="text-xs text-gray-500">
                {student.userId?.email}
              </p>
            </div>
          </div>
        );
      },
    },

    {
      key: "academic",
      label: "Academic",
      render: (student) => {
        const tenth = student.academicDetails?.tenth?.marks;
        const twelfth = student.academicDetails?.twelfth?.marks;

        return (
          <div className="space-y-1 text-xs">
            {tenth && (
              <div className="font-medium text-gray-700">
                10th: {tenth}%
              </div>
            )}

            {twelfth && (
              <div className="font-medium text-gray-700">
                12th: {twelfth}%
              </div>
            )}
          </div>
        );
      },
    },

    {
      key: "preferences",
      label: "Budget",
      render: (student) => {
        const budget = student.preferences?.budget;

        if (!budget) {
          return (
            <span className="text-sm text-gray-400">
              -
            </span>
          );
        }

        return (
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <RiMoneyRupeeCircleLine className="text-lg text-gray-400" />

            <span>
              ₹{(budget.min / 100000).toFixed(1)}L -
              ₹{(budget.max / 100000).toFixed(1)}L
            </span>
          </div>
        );
      },
    },

    {
      key: "counselor",
      label: "Counselor",
      render: (student) => {
        return student.assignedCounselorId ? (
          <span
            className="
              rounded-full bg-emerald-50
              px-3 py-1 text-xs font-semibold
              text-emerald-600
            "
          >
            Assigned
          </span>
        ) : (
          <span
            className="
              rounded-full bg-gray-100
              px-3 py-1 text-xs font-semibold
              text-gray-500
            "
          >
            Unassigned
          </span>
        );
      },
    },

    {
      key: "createdAt",
      label: "Joined",
      render: (student) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine className="text-base text-gray-400" />

          {new Date(student.createdAt).toLocaleDateString(
            "en-IN",
            {
              day: "numeric",
              month: "short",
            }
          )}
        </div>
      ),
    },

    {
      key: "actions",
      label: "Actions",
      render: (student) => (
        <ActionButtons
          primaryAction={{
            label: "Edit",
            onClick: () => onEdit(student),
            props: {
              size: "sm",
              className: "min-w-[60px]  py-3",
            },
          }}
          secondaryActions={[
            {
              label: student.userId?.isActive
                ? "Deactivate Account"
                : "Activate Account",

              icon: (
                <RiToggleLine className="h-5 w-5" />
              ),

              onClick: () => {
                const newStatus =
                  student.userId?.isActive
                    ? "inactive"
                    : "active";

                statusMutation.mutate({
                  id: student._id,
                  status: newStatus,
                });
              },
            },

            !student.assignedCounselorId && {
              label: "Assign Counselor",

              icon: (
                <RiUserFollowLine className="h-5 w-5" />
              ),

              onClick: () => {
                setAssignCounselorStudent(student);
              },
            },

            {
              type: "separator",
            },

            {
              label: "Delete Student",

              icon: (
                <RiDeleteBinLine className="h-5 w-5" />
              ),

              onClick: () => {
                openConfirm({
                  title: "Delete Student",
                  message: `Are you sure you want to delete this student? This action cannot be undone.`,
                  onConfirm: () => deleteMutation.mutate(student._id),
                  variant: "danger"
                });
              },

              className: "text-red-600",
            },
          ].filter(Boolean)}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        data={students}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search students..."
        emptyMessage="No students found"
        tableId="students"
        showDetailPanel={false}
        onEdit={onEdit}
      />

      <ConfirmModal
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmVariant={confirmState.variant}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelConfirm}
      />

      <AssignCounselorModal
        isOpen={!!assignCounselorStudent}
        student={assignCounselorStudent}
        onClose={() => setAssignCounselorStudent(null)}
      />
    </>
  );
};

export default StudentList;