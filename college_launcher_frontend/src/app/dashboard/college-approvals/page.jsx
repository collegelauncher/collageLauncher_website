"use client";

import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTableParams } from "@/shared/hooks/useTableParams";
import { useCollegeApprovals, useApproveCollege, useRejectCollege, useUpdateCollegeStatus } from "@/feature/college/hooks/useCollege";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import PromptModal from "@/shared/components/ui/PromptModal";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import { RiCheckLine, RiCloseLine, RiBuildingLine, RiMapPinLine, RiHistoryLine } from "react-icons/ri";
import toast from "react-hot-toast";

const CollegeApprovalsPage = () => {
  const queryClient = useQueryClient();
  const { params, queryParams, handleSearch, handleFilter, handlePageChange } = useTableParams({
    limit: 10,
    status: ""
  });

  const { data, isLoading, isError } = useCollegeApprovals(queryParams);

  const approveMutation = useApproveCollege({
    onSuccess: () => {
      toast.success("College approved successfully");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to approve college");
    }
  });

  const rejectMutation = useRejectCollege({
    onSuccess: () => {
      toast.success("College rejected successfully");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to reject college");
    }
  });

  const statusMutation = useUpdateCollegeStatus();

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [approveConfirmOpen, setApproveConfirmOpen] = useState(false);
  const [collegeToApprove, setCollegeToApprove] = useState(null);
  const [revertConfirmOpen, setRevertConfirmOpen] = useState(false);
  const [collegeToRevert, setCollegeToRevert] = useState(null);

  if (isError) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-red-600 font-medium">Failed to load college approvals.</p>
          <button
            onClick={() => queryClient.invalidateQueries({ queryKey: ["college-approvals"] })}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const approvals = data?.data || [];
  const pagination = {
    total: data?.total || 0,
    totalPages: data?.totalPages || 1,
    page: data?.page || 1,
    limit: data?.limit || 10
  };

  const columns = [
    {
      key: "collegeInfo",
      label: "College",
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <RiBuildingLine className="text-blue-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">{item.name}</p>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <RiMapPinLine className="text-gray-400" />
              {item.location?.city}, {item.location?.state}
            </div>
          </div>
        </div>
      )
    },
    {
      key: "courses",
      label: "Courses",
      render: (item) => (
        <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded">
          {item.courses?.length || 0} courses
        </span>
      )
    },
    {
      key: "status",
      label: "Status",
      render: (item) => <StatusBadge status={item.status} />
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => (
        <div className="flex items-center gap-2">
          {item.status !== "approved" ? (
            <Button
              size="sm"
              onClick={() => {
                setCollegeToApprove(item);
                setApproveConfirmOpen(true);
              }}
            >
              <RiCheckLine className="mr-1" /> Approve
            </Button>
          ) : (
            <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-lg border border-green-100">
              Approved
            </span>
          )}

          {item.status !== "rejected" ? (
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                setSelectedCollege(item);
                setRejectModalOpen(true);
              }}
            >
              <RiCloseLine className="mr-1" /> Reject
            </Button>
          ) : (
            <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-100">
              Rejected
            </span>
          )}

          {item.status !== "pending" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setCollegeToRevert(item);
                setRevertConfirmOpen(true);
              }}
            >
              <RiHistoryLine className="mr-1 text-amber-500" /> Revert
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">College Approvals</h1>
          <p className="text-sm text-gray-500">Review and approve pending college applications.</p>
        </div>
      </div>

      <DataTable
        data={approvals}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search colleges..."
        filters={[
          {
            key: "status",
            label: "All Status",
            options: [
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" }
            ]
          }
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        emptyMessage="No pending approvals"
        tableId="approvals"
      />
      {/* Rejection Reason Modal */}
      <PromptModal
        isOpen={rejectModalOpen}
        title="Reject College"
        message="Please provide a reason for rejection:"
        value={rejectReason}
        onValueChange={setRejectReason}
        placeholder="Enter rejection reason..."
        confirmLabel="Reject"
        confirmVariant="danger"
        isLoading={rejectMutation.isPending}
        onConfirm={() => {
          if (!selectedCollege) return;
          rejectMutation.mutate({ id: selectedCollege._id, reason: rejectReason }, {
            onSuccess: () => {
              setRejectModalOpen(false);
              setRejectReason("");
              setSelectedCollege(null);
            }
          });
        }}
        onCancel={() => {
          setRejectModalOpen(false);
          setRejectReason("");
          setSelectedCollege(null);
        }}
      />

      {/* Approval Confirmation Modal */}
      <ConfirmModal
        isOpen={approveConfirmOpen}
        title="Approve College"
        message={`Are you sure you want to approve the college "${collegeToApprove?.name}"? This will activate the college account.`}
        confirmLabel="Approve"
        confirmVariant="primary"
        isLoading={approveMutation.isPending}
        onConfirm={() => {
          if (!collegeToApprove) return;
          approveMutation.mutate(collegeToApprove._id, {
            onSuccess: () => {
              setApproveConfirmOpen(false);
              setCollegeToApprove(null);
            }
          });
        }}
        onCancel={() => {
          setApproveConfirmOpen(false);
          setCollegeToApprove(null);
        }}
      />

      {/* Revert Confirmation Modal */}
      <ConfirmModal
        isOpen={revertConfirmOpen}
        title="Revert College to Pending"
        message={`Are you sure you want to revert the status of the college "${collegeToRevert?.name}" back to Pending?`}
        confirmLabel="Revert"
        confirmVariant="warning"
        isLoading={statusMutation.isPending}
        onConfirm={() => {
          if (!collegeToRevert) return;
          statusMutation.mutate({ id: collegeToRevert._id, status: "pending" }, {
            onSuccess: () => {
              setRevertConfirmOpen(false);
              setCollegeToRevert(null);
              toast.success("College status reverted to pending");
            },
            onError: (err) => {
              toast.error(err?.response?.data?.message || "Failed to revert status");
            }
          });
        }}
        onCancel={() => {
          setRevertConfirmOpen(false);
          setCollegeToRevert(null);
        }}
      />
    </div>
  );
};

export default CollegeApprovalsPage;