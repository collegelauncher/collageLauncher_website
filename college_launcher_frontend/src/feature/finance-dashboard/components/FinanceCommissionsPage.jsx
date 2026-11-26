"use client";

import { useState } from "react";
import {
  useFinanceCommissions,
  useApproveCommission,
  useRejectCommission,
} from "../hooks/useFinance";
import { COMMISSION_STATUS_OPTIONS } from "../constants/financeDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import { RiCheckLine, RiCloseLine, RiBuilding2Line } from "react-icons/ri";

function CommissionStatusBadge({ status }) {
  const cfg =
    COMMISSION_STATUS_OPTIONS.find((s) => s.value === status) ||
    COMMISSION_STATUS_OPTIONS[0];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

function RejectModal({ commissionId, onClose }) {
  const reject = useRejectCommission();
  const [reason, setReason] = useState("");

  const handleSubmit = () => {
    if (!reason.trim()) return;
    reject.mutate({ id: commissionId, reason }, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900">Reject Commission</h2>
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">
            Reason *
          </label>
          <textarea
            rows={3}
            placeholder="Reason for rejection..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="flex-1 bg-red-500 hover:bg-red-600"
            onClick={handleSubmit}
            loading={reject.isPending}
          >
            Reject
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FinanceCommissionsPage() {
  const { params, queryParams, handleFilter, handleSearch, handlePageChange } =
    useTableParams();
  const { data, isLoading } = useFinanceCommissions(queryParams);
  const approve = useApproveCommission();
  const [rejectTarget, setRejectTarget] = useState(null);

  const summary = data?.data?.summary;

  const columns = [
    {
      key: "agent",
      label: "Agent",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">
            {row.agentId?.name || "—"}
          </p>
          <p className="text-xs text-gray-400">{row.agentId?.email}</p>
        </div>
      ),
    },
    {
      key: "college",
      label: "College / Course",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
            {row.applicationId?.collegeId?.logo ? (
              <img
                src={row.applicationId.collegeId.logo}
                alt=""
                className="h-full w-full object-contain"
              />
            ) : (
              <RiBuilding2Line className="text-gray-400 text-xs" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {row.applicationId?.collegeId?.name || "—"}
            </p>
            <p className="text-xs text-gray-400">{row.applicationId?.course}</p>
          </div>
        </div>
      ),
    },
    {
      key: "student",
      label: "Student",
      render: (row) => (
        <span className="text-sm text-gray-700">{row.studentName || "—"}</span>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-900">
          ₹{(row.amount ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <CommissionStatusBadge status={row.status} />,
    },
    {
      key: "date",
      label: "Date",
      render: (row) => (
        <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) =>
        row.status === "pending" ? (
          <div className="flex items-center gap-1">
            <button
              onClick={() => approve.mutate(row._id)}
              disabled={approve.isPending}
              className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-500 transition-colors"
              title="Approve"
            >
              <RiCheckLine className="text-sm" />
            </button>
            <button
              onClick={() => setRejectTarget(row._id)}
              className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
              title="Reject"
            >
              <RiCloseLine className="text-sm" />
            </button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Commissions</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review and approve agent commissions
        </p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Pending",
              count: summary.pending?.count,
              amount: summary.pending?.amount,
              color: "bg-amber-50 text-amber-700",
            },
            {
              label: "Approved",
              count: summary.approved?.count,
              amount: summary.approved?.amount,
              color: "bg-blue-50 text-blue-700",
            },
            {
              label: "To Disburse",
              count: null,
              amount: summary.totalToDisburse,
              color: "bg-primary-50 text-primary-700",
            },
            {
              label: "Rejected",
              count: summary.rejected?.count,
              amount: summary.rejected?.amount,
              color: "bg-red-50 text-red-700",
            },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">
                ₹{(s.amount ?? 0).toLocaleString()}
              </p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
              {s.count !== null && (
                <p className="text-xs opacity-70 mt-0.5">{s.count ?? 0} records</p>
              )}
            </div>
          ))}
        </div>
      )}

      <DataTable
        data={data?.data?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={data?.data?.total || 0}
        totalPages={data?.data?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search agent name, email..."
        filters={[
          {
            key: "status",
            label: "Status",
            options: COMMISSION_STATUS_OPTIONS,
          },
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No commissions found"
        tableId="finance-commissions"
      />

      {rejectTarget && (
        <RejectModal
          commissionId={rejectTarget}
          onClose={() => setRejectTarget(null)}
        />
      )}
    </div>
  );
}
