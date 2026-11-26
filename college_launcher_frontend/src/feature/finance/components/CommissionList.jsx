"use client";

import React, { useState } from "react";
import {
  useCommissions,
  useApproveCommission,
  useRejectCommission,
  usePayCommission
} from "../hooks/useCommission";

import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import CommissionDetailModal from "./CommissionDetailModal";

import { formatDate } from "@/utils/helpers";

import {
  RiMoneyRupeeCircleLine,
  RiCheckLine,
  RiCloseLine,
  RiCalendarLine,
  RiBankCardLine,
  RiUserLine
} from "react-icons/ri";

const CommissionList = () => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange
  } = useTableParams({ limit: 10 });

  const { data, isLoading } = useCommissions(queryParams);

  const approveMutation = useApproveCommission();
  const rejectMutation = useRejectCommission();
  const payMutation = usePayCommission();

  const [selectedCommissionId, setSelectedCommissionId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const commissions = data?.data || [];
  const pagination = data?.pagination || {};

  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "paid", label: "Paid" },
    { value: "rejected", label: "Rejected" }
  ];

  const handleApprove = (id, amount) => {
    const amtStr = amount ? ` of ₹${amount.toLocaleString()}` : "";
    if (window.confirm(`Approve commission${amtStr}?`)) {
      approveMutation.mutate(id, {
        onSuccess: () => {
          setIsModalOpen(false);
        }
      });
    }
  };

  const handleReject = (id) => {
    const reason = window.prompt("Enter rejection reason:");
    if (reason) {
      rejectMutation.mutate({ id, reason }, {
        onSuccess: () => {
          setIsModalOpen(false);
        }
      });
    }
  };

  const handlePay = (id) => {
    if (window.confirm("Mark this commission as paid?")) {
      payMutation.mutate(id, {
        onSuccess: () => {
          setIsModalOpen(false);
        }
      });
    }
  };

  const columns = [
    {
      key: "agent",
      label: "Agent",
      render: (commission) => (
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 flex items-center justify-center">
            <RiUserLine className="text-xl text-orange-600" />
          </div>

          <div>
            <p className="font-semibold text-gray-900 text-sm">
              {commission.agentId?.name || "N/A"}
            </p>

            <p className="text-xs text-gray-500">
              {commission.agentId?.email || "N/A"}
            </p>
          </div>
        </div>
      )
    },

    {
      key: "amount",
      label: "Amount",
      render: (commission) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <RiMoneyRupeeCircleLine className="text-xl text-emerald-600" />
          </div>

          <div>
            <p className="font-bold text-gray-900 text-sm">
              ₹{commission.amount?.toLocaleString()}
            </p>

            <p className="text-xs text-gray-500">
              {commission.percentage}% Commission
            </p>
          </div>
        </div>
      )
    },

    {
      key: "status",
      label: "Status",
      render: (commission) => {
        const statusConfig = {
          pending:
            "bg-amber-50 text-amber-700 border border-amber-100",
          approved:
            "bg-blue-50 text-blue-700 border border-blue-100",
          paid:
            "bg-emerald-50 text-emerald-700 border border-emerald-100",
          rejected:
            "bg-rose-50 text-rose-700 border border-rose-100"
        };

        return (
          <span
            className={`inline-flex items-center rounded-xl px-3 py-1.5 text-xs font-bold capitalize ${statusConfig[commission.status]}`}
          >
            {commission.status}
          </span>
        );
      }
    },

    {
      key: "createdAt",
      label: "Date",
      render: (commission) => (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center">
            <RiCalendarLine className="text-base text-gray-500" />
          </div>

          <span className="font-medium">
            {formatDate(commission.createdAt)}
          </span>
        </div>
      )
    },

    {
      key: "actions",
      label: "Actions",
      render: (commission) => (
        <div onClick={(e) => e.stopPropagation()}>
          <ActionButtons
            primaryAction={{
              label: "View",
              props: {
                size: "sm",
                variant: "outline",
                className:
                  "min-w-[90px] !px-4 !py-2 text-xs font-semibold",
              },
              onClick: () => {
                setSelectedCommissionId(commission._id || commission.id);
                setIsModalOpen(true);
              }
            }}
            secondaryActions={[
              ...(commission.status === "pending"
                ? [
                  {
                    label: "Approve Commission",
                    icon: (
                      <RiCheckLine className="text-xl text-emerald-600" />
                    ),
                    onClick: () => handleApprove(commission._id || commission.id, commission.amount)
                  },

                  {
                    label: "Reject Commission",
                    icon: (
                      <RiCloseLine className="text-xl text-rose-600" />
                    ),
                    onClick: () => handleReject(commission._id || commission.id)
                  }
                ]
                : []),

              ...(commission.status === "approved"
                ? [
                  {
                    label: "Mark as Paid",
                    icon: (
                      <RiBankCardLine className="text-xl text-blue-600" />
                    ),
                    onClick: () => handlePay(commission._id || commission.id)
                  }
                ]
                : [])
            ]}
          />
        </div>
      )
    }
  ];

  return (
    <>
      <Card className="overflow-hidden border border-gray-100 shadow-sm">
        <DataTable
          data={commissions}
          columns={columns}
          isLoading={isLoading}
          totalItems={pagination.total || 0}
          totalPages={pagination.totalPages || 1}
          currentPage={params.page}
          itemsPerPage={params.limit}
          onPageChange={handlePageChange}
          searchValue={params.search}
          onSearch={handleSearch}
          searchPlaceholder="Search commissions..."
          filters={[
            {
              key: "status",
              label: "All Status",
              options: statusOptions
            }
          ]}
          filterValues={{ status: params.status }}
          onFilter={handleFilter}
          emptyMessage="No commissions found"
          tableId="commissions"
        />
      </Card>

      <CommissionDetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedCommissionId(null);
        }}
        commissionId={selectedCommissionId}
        onApprove={handleApprove}
        onReject={handleReject}
        onPay={handlePay}
        actionLoading={{
          approve: approveMutation.isPending,
          reject: rejectMutation.isPending,
          pay: payMutation.isPending
        }}
      />
    </>
  );
};

export default CommissionList;

