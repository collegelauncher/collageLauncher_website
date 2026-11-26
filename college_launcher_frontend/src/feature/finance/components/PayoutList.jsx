"use client";

import React, { useState } from "react";
import {
  usePayouts,
  useApprovePayout,
  useRejectPayout,
  useProcessPayout
} from "../hooks/usePayout";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import PayoutDetailModal from "./PayoutDetailModal";
import { formatDate } from "@/utils/helpers";
import {
  RiMoneyRupeeCircleLine,
  RiCheckLine,
  RiCloseLine,
  RiCalendarLine,
  RiLoader4Line,
  RiBankCardLine,
  RiUserLine
} from "react-icons/ri";

const PayoutList = () => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange
  } = useTableParams({ limit: 10 });

  const { data, isLoading } = usePayouts(queryParams);

  const approveMutation = useApprovePayout();
  const rejectMutation = useRejectPayout();
  const processMutation = useProcessPayout();

  const [selectedPayoutId, setSelectedPayoutId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const payouts = data?.data || [];
  const pagination = data?.pagination || {};

  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "processed", label: "Processed" }
  ];

  const handleApprove = (id, amount) => {
    const amtStr = amount ? ` of ₹${amount.toLocaleString()}` : "";
    if (window.confirm(`Approve payout${amtStr}?`)) {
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

  const handleProcess = (id) => {
    if (window.confirm("Mark this payout as processed?")) {
      processMutation.mutate(id, {
        onSuccess: () => {
          setIsModalOpen(false);
        }
      });
    }
  };

  const columns = [
    {
      key: "user",
      label: "Agent",
      render: (payout) => (
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-violet-50 to-violet-100 border border-violet-200 flex items-center justify-center">
            <RiUserLine className="text-xl text-violet-600" />
          </div>

          <div>
            <p className="font-semibold text-gray-900 text-sm">
              {payout.userId?.name || "N/A"}
            </p>

            <p className="text-xs text-gray-500">
              {payout.userId?.email || "N/A"}
            </p>
          </div>
        </div>
      )
    },

    {
      key: "amount",
      label: "Amount",
      render: (payout) => (
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <RiMoneyRupeeCircleLine className="text-lg text-emerald-600" />
          </div>

          <div>
            <p className="font-bold text-gray-900 text-sm">
              ₹{payout.amount?.toLocaleString()}
            </p>

            <p className="text-xs text-gray-500">
              Payout Amount
            </p>
          </div>
        </div>
      )
    },

    {
      key: "status",
      label: "Status",
      render: (payout) => {
        const statusConfig = {
          pending:
            "bg-amber-50 text-amber-700 border border-amber-100",
          approved:
            "bg-blue-50 text-blue-700 border border-blue-100",
          rejected:
            "bg-rose-50 text-rose-700 border border-rose-100",
          processed:
            "bg-emerald-50 text-emerald-700 border border-emerald-100"
        };

        return (
          <span
            className={`inline-flex items-center rounded-xl px-3 py-1.5 text-xs font-bold capitalize ${statusConfig[payout.status]}`}
          >
            {payout.status}
          </span>
        );
      }
    },

    {
      key: "createdAt",
      label: "Date",
      render: (payout) => (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center">
            <RiCalendarLine className="text-base text-gray-500" />
          </div>

          <span className="font-medium">
            {formatDate(payout.createdAt)}
          </span>
        </div>
      )
    },

    {
      key: "actions",
      label: "Actions",
      render: (payout) => (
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
                setSelectedPayoutId(payout._id || payout.id);
                setIsModalOpen(true);
              }
            }}
            secondaryActions={[
              ...(payout.status === "pending"
                ? [
                  {
                    label: "Approve Payout",
                    icon: (
                      <RiCheckLine className="text-xl text-emerald-600" />
                    ),
                    onClick: () => handleApprove(payout._id || payout.id, payout.amount)
                  },
                  {
                    label: "Reject Payout",
                    icon: (
                      <RiCloseLine className="text-xl text-rose-600" />
                    ),
                    onClick: () => handleReject(payout._id || payout.id)
                  }
                ]
                : []),

              ...(payout.status === "approved"
                ? [
                  {
                    label: "Mark Processed",
                    icon: (
                      <RiBankCardLine className="text-xl text-blue-600" />
                    ),
                    onClick: () => handleProcess(payout._id || payout.id)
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
          data={payouts}
          columns={columns}
          isLoading={isLoading}
          totalItems={pagination.total || 0}
          totalPages={pagination.totalPages || 1}
          currentPage={params.page}
          itemsPerPage={params.limit}
          onPageChange={handlePageChange}
          searchValue={params.search}
          onSearch={handleSearch}
          searchPlaceholder="Search payouts..."
          filters={[
            {
              key: "status",
              label: "All Status",
              options: statusOptions
            }
          ]}
          filterValues={{ status: params.status }}
          onFilter={handleFilter}
          emptyMessage="No payouts found"
          tableId="payouts"
        />
      </Card>

      <PayoutDetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPayoutId(null);
        }}
        payoutId={selectedPayoutId}
        onApprove={handleApprove}
        onReject={handleReject}
        onProcess={handleProcess}
        actionLoading={{
          approve: approveMutation.isPending,
          reject: rejectMutation.isPending,
          process: processMutation.isPending
        }}
      />
    </>
  );
};

export default PayoutList;

