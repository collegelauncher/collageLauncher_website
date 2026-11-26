"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  useColleges,
  useDeleteCollege,
  useUpdateCollegeStatus,
  useApproveCollege,
  useRejectCollege,
} from "../hooks/useCollege";

import { useTableParams } from "@/shared/hooks/useTableParams";
import { useRouter } from "next/navigation";

import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import PromptModal from "@/shared/components/ui/PromptModal";

import {
  RiBuildingLine,
  RiMapPinLine,
  RiStarLine,
  RiMoneyRupeeCircleLine,
  RiToggleLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
} from "react-icons/ri";

const CollegeList = ({ onEdit }) => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange,
  } = useTableParams({ limit: 10 });

  const { data, isLoading } = useColleges({
    ...queryParams,
    name: queryParams.search,
    city: params.city,
    state: params.state,
    isVerified: params.isVerified,
  });

  const deleteMutation = useDeleteCollege();
  const statusMutation = useUpdateCollegeStatus();
  const approveMutation = useApproveCollege();
  const rejectMutation = useRejectCollege();

  const [rejectTarget, setRejectTarget] = useState(null);

  const [confirmState, setConfirmState] = useState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });
  const openConfirm = ({ title, message, onConfirm, variant = "danger" }) => setConfirmState({ open: true, title, message, onConfirm, variant });
  const handleConfirmAction = () => { if (confirmState.onConfirm) confirmState.onConfirm(); setConfirmState({ ...confirmState, open: false }); };
  const handleCancelConfirm = () => setConfirmState({ ...confirmState, open: false });

  const handleRejectClick = (college) => {
    setRejectTarget(college);
  };

  const handleRejectConfirm = (reason) => {
    if (!rejectTarget || !reason.trim()) return;
    rejectMutation.mutate(
      { id: rejectTarget._id, reason },
      {
        onSuccess: () => {
          toast.success("College rejected successfully");
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || "Failed to reject college");
        },
      }
    );
    setRejectTarget(null);
  };

  const router = useRouter();

  const colleges = data?.data || [];
  const pagination = data?.pagination || {};

  const columns = [
    {
      key: "collegeInfo",
      label: "College Details",
      render: (college) => {
        const handleClick = () => {
          router.push(`/dashboard/colleges/${college._id}`);
        };
        return (
          <div className="flex items-center gap-4 cursor-pointer" onClick={handleClick}>
            <div
              className="
                flex h-12 w-12 items-center justify-center
                rounded-2xl border border-blue-200
                bg-gradient-to-br from-blue-50 to-blue-100
              "
            >
              <RiBuildingLine className="text-2xl text-blue-600" />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                {college.name}
              </p>

              <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                <RiMapPinLine className="text-gray-400" />

                {college.location?.city},{" "}
                {college.location?.state}
              </div>

              {college.website && (
                <a
                  href={college.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs font-medium text-primary-600 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {college.website}
                </a>
              )}
            </div>
          </div>
        );
      },
    },

    {
      key: "courses",
      label: "Courses",
      render: (college) => {
        const courseCount =
          college.courses?.length || 0;

        const totalSeats =
          college.courses?.reduce(
            (sum, c) => sum + (c.seats || 0),
            0
          ) || 0;

        return (
          <div className="flex flex-col gap-1">
            <span
              className="
                inline-flex w-fit items-center
                rounded-xl border border-blue-100
                bg-blue-50 px-3 py-1
                text-xs font-semibold text-blue-600
              "
            >
              {courseCount} Courses
            </span>

            <span className="text-xs text-gray-500">
              {totalSeats} Seats
            </span>
          </div>
        );
      },
    },

    {
      key: "fees",
      label: "Fee Range",
      render: (college) => {
        const fees =
          college.courses
            ?.map((c) => c.fees)
            .filter(Boolean) || [];

        if (fees.length === 0) {
          return (
            <span className="text-sm text-gray-400">
              N/A
            </span>
          );
        }

        const min = Math.min(...fees);
        const max = Math.max(...fees);

        return (
          <div className="flex items-center gap-2">
            <RiMoneyRupeeCircleLine className="text-lg text-gray-400" />

            <span className="text-sm font-medium text-gray-700">
              ₹{min.toLocaleString()} - ₹
              {max.toLocaleString()}
            </span>
          </div>
        );
      },
    },

    {
      key: "ranking",
      label: "Ranking",
      render: (college) => {
        if (!college.ranking) {
          return (
            <span className="text-sm text-gray-400">
              -
            </span>
          );
        }

        return (
          <div className="flex items-center gap-2">
            <RiStarLine className="text-lg text-yellow-500" />

            <span className="font-semibold text-gray-900">
              #{college.ranking}
            </span>
          </div>
        );
      },
    },

    {
      key: "status",
      label: "Status",
      render: (college) => (
        <StatusBadge status={college.status} />
      ),
    },

    {
      key: "actions",
      label: "Actions",
      render: (college) => (
        <ActionButtons
          primaryAction={{
            label: "Edit",
            onClick: () => onEdit(college),
            props: {
              size: "sm",
              className:
                "min-w-[95px] px-5 py-2.5 rounded-xl font-semibold",
            },
          }}
          secondaryActions={[
            // Status-based actions
            ...(college.status === "pending"
              ? [
                  {
                    label: "Approve College",
                    icon: <RiCheckLine className="h-5 w-5 text-emerald-600" />,
                    onClick: () => {
                      openConfirm({
                        title: "Approve College",
                        message: `Approve ${college.name}?`,
                        onConfirm: () =>
                          approveMutation.mutate(college._id, {
                            onSuccess: () => toast.success("College approved successfully"),
                            onError: (err) => toast.error(err?.response?.data?.message || "Failed to approve college"),
                          }),
                        variant: "primary",
                      });
                    },
                  },
                  {
                    label: "Reject College",
                    icon: <RiCloseLine className="h-5 w-5 text-rose-600" />,
                    onClick: () => {
                      handleRejectClick(college);
                    },
                  },
                ]
              : []),

            ...(college.status === "approved"
              ? [
                  {
                    label: "Reject College",
                    icon: <RiCloseLine className="h-5 w-5 text-rose-600" />,
                    onClick: () => {
                      handleRejectClick(college);
                    },
                  },
                  {
                    label: "Mark as Pending",
                    icon: <RiToggleLine className="h-5 w-5 text-amber-500" />,
                    onClick: () => {
                      openConfirm({
                        title: "Revert to Pending",
                        message: `Are you sure you want to mark ${college.name} as pending approval?`,
                        onConfirm: () =>
                          statusMutation.mutate(
                            { id: college._id, status: "pending" },
                            {
                              onSuccess: () => toast.success("College status reverted to pending"),
                              onError: (err) => toast.error(err?.response?.data?.message || "Failed to update status"),
                            }
                          ),
                        variant: "warning",
                      });
                    },
                  },
                ]
              : []),

            ...(college.status === "rejected"
              ? [
                  {
                    label: "Approve College",
                    icon: <RiCheckLine className="h-5 w-5 text-emerald-600" />,
                    onClick: () => {
                      openConfirm({
                        title: "Approve College",
                        message: `Approve ${college.name}?`,
                        onConfirm: () =>
                          approveMutation.mutate(college._id, {
                            onSuccess: () => toast.success("College approved successfully"),
                            onError: (err) => toast.error(err?.response?.data?.message || "Failed to approve college"),
                          }),
                        variant: "primary",
                      });
                    },
                  },
                  {
                    label: "Mark as Pending",
                    icon: <RiToggleLine className="h-5 w-5 text-amber-500" />,
                    onClick: () => {
                      openConfirm({
                        title: "Revert to Pending",
                        message: `Are you sure you want to mark ${college.name} as pending approval?`,
                        onConfirm: () =>
                          statusMutation.mutate(
                            { id: college._id, status: "pending" },
                            {
                              onSuccess: () => toast.success("College status reverted to pending"),
                              onError: (err) => toast.error(err?.response?.data?.message || "Failed to update status"),
                            }
                          ),
                        variant: "warning",
                      });
                    },
                  },
                ]
              : []),

            ...(college.status === "suspended"
              ? [
                  {
                    label: "Approve College",
                    icon: <RiCheckLine className="h-5 w-5 text-emerald-600" />,
                    onClick: () => {
                      openConfirm({
                        title: "Approve College",
                        message: `Approve ${college.name}?`,
                        onConfirm: () =>
                          approveMutation.mutate(college._id, {
                            onSuccess: () => toast.success("College approved successfully"),
                            onError: (err) => toast.error(err?.response?.data?.message || "Failed to approve college"),
                          }),
                        variant: "primary",
                      });
                    },
                  },
                  {
                    label: "Mark as Pending",
                    icon: <RiToggleLine className="h-5 w-5 text-amber-500" />,
                    onClick: () => {
                      openConfirm({
                        title: "Revert to Pending",
                        message: `Are you sure you want to mark ${college.name} as pending approval?`,
                        onConfirm: () =>
                          statusMutation.mutate(
                            { id: college._id, status: "pending" },
                            {
                              onSuccess: () => toast.success("College status reverted to pending"),
                              onError: (err) => toast.error(err?.response?.data?.message || "Failed to update status"),
                            }
                          ),
                        variant: "warning",
                      });
                    },
                  },
                ]
              : []),

            // Verification toggle for non-pending
            ...(college.status !== "pending"
              ? [
                  {
                    label: college.isVerified
                      ? "Unverify College"
                      : "Verify College",
                    icon: <RiToggleLine className="h-5 w-5 text-blue-500" />,
                    onClick: () => {
                      const newVerified = !college.isVerified;
                      statusMutation.mutate(
                        {
                          id: college._id,
                          isVerified: newVerified,
                        },
                        {
                          onSuccess: () => toast.success(`College verification updated to: ${newVerified ? 'Verified' : 'Unverified'}`),
                          onError: (err) => toast.error(err?.response?.data?.message || "Failed to update verification"),
                        }
                      );
                    },
                  },
                ]
              : []),

            {
              type: "separator",
            },

            !college.isSystem && {
              label: "Delete College",
              icon: <RiDeleteBinLine className="h-5 w-5 text-rose-600" />,
              onClick: () => {
                openConfirm({
                  title: "Delete College",
                  message: `Delete ${college.name}? This action cannot be undone.`,
                  onConfirm: () =>
                    deleteMutation.mutate(college._id, {
                      onSuccess: () => toast.success("College deleted successfully"),
                      onError: (err) => toast.error(err?.response?.data?.message || "Failed to delete college"),
                    }),
                  variant: "danger",
                });
              },
            },
          ].filter(Boolean)}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        data={colleges}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search by name or city..."
        filters={[
          {
            key: "status",
            label: "All Status",
            options: [
              {
                value: "pending",
                label: "Pending",
              },
              {
                value: "approved",
                label: "Approved",
              },
              {
                value: "rejected",
                label: "Rejected",
              },
              {
                value: "suspended",
                label: "Suspended",
              },
            ],
          },
          {
            key: "isVerified",
            label: "Verification",
            options: [
              {
                value: "true",
                label: "Verified",
              },
              {
                value: "false",
                label: "Unverified",
              },
            ],
          },
        ]}
        filterValues={{
          status: params.status,
          isVerified: params.isVerified,
        }}
        onFilter={handleFilter}
        emptyMessage="No colleges found"
        tableId="colleges"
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

      <PromptModal
        isOpen={!!rejectTarget}
        title="Reject College"
        message={`Please enter a reason for rejecting "${rejectTarget?.name}":`}
        placeholder="Enter rejection reason..."
        onConfirm={handleRejectConfirm}
        onCancel={() => setRejectTarget(null)}
      />
    </>
  );
};

export default CollegeList;
