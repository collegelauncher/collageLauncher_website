"use client";

import { useState } from "react";
import {
  useFinancePayouts,
  useApprovePayout,
  useRejectPayout,
  useProcessPayout,
} from "../hooks/useFinance";
import { PAYOUT_STATUS_OPTIONS } from "../constants/financeDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import { RiCheckLine, RiCloseLine, RiSendPlaneLine } from "react-icons/ri";

function PayoutStatusBadge({ status }) {
  const cfg =
    PAYOUT_STATUS_OPTIONS.find((s) => s.value === status) ||
    PAYOUT_STATUS_OPTIONS[0];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

function RejectPayoutModal({ payoutId, onClose }) {
  const reject = useRejectPayout();
  const [reason, setReason] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900">Reject Payout</h2>
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Reason *</label>
          <textarea
            rows={3}
            placeholder="Reason for rejection..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button
            className="flex-1 bg-red-500 hover:bg-red-600"
            onClick={() =>
              reject.mutate({ id: payoutId, reason }, { onSuccess: onClose })
            }
            loading={reject.isPending}
          >
            Reject
          </Button>
        </div>
      </div>
    </div>
  );
}

function ProcessPayoutModal({ payout, onClose }) {
  const process = useProcessPayout();
  const [transactionRef, setTransactionRef] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900">Process Payout</h2>
        <p className="text-sm text-gray-500">
          Agent: <span className="font-medium text-gray-700">{payout.userId?.name}</span>
          <br />
          Amount:{" "}
          <span className="font-semibold text-emerald-600">
            ₹{(payout.amount ?? 0).toLocaleString()}
          </span>
        </p>
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">
            Transaction Reference *
          </label>
          <input
            type="text"
            placeholder="NEFT20260531ABC"
            value={transactionRef}
            onChange={(e) => setTransactionRef(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
          <p className="text-xs text-gray-400 mt-1">
            Bank transfer reference number
          </p>
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button
            className="flex-1"
            onClick={() =>
              process.mutate(
                { id: payout._id, transactionRef },
                { onSuccess: onClose }
              )
            }
            loading={process.isPending}
          >
            Process Payment
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FinancePayoutsPage() {
  const { params, queryParams, handleFilter, handlePageChange } = useTableParams();
  const { data, isLoading } = useFinancePayouts(queryParams);
  const approve = useApprovePayout();
  const [rejectTarget, setRejectTarget]   = useState(null);
  const [processTarget, setProcessTarget] = useState(null);

  const summary = data?.data?.summary;

  const columns = [
    {
      key: "agent",
      label: "Agent",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.userId?.name || "—"}</p>
          <p className="text-xs text-gray-400">{row.userId?.phone}</p>
        </div>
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
      key: "bank",
      label: "Bank Details",
      render: (row) => (
        <div>
          <p className="text-sm text-gray-700 font-mono">{row.bankDetails?.accountNumber || row.upiId || "—"}</p>
          <p className="text-xs text-gray-400">
            {row.bankDetails ? `${row.bankDetails.ifsc} · ${row.bankDetails.bankName}` : row.upiId ? "UPI Payment" : "—"}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <PayoutStatusBadge status={row.status} />,
    },
    {
      key: "date",
      label: "Requested",
      render: (row) => (
        <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1">
          {row.status === "pending" && (
            <>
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
            </>
          )}
          {row.status === "approved" && (
            <button
              onClick={() => setProcessTarget(row)}
              className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-500 transition-colors"
              title="Process Payment"
            >
              <RiSendPlaneLine className="text-sm" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payouts</h1>
        <p className="text-sm text-gray-500 mt-1">
          Approve and process agent withdrawal requests
        </p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Pending",   count: summary.pending?.count,   amount: summary.pending?.amount,   color: "bg-amber-50 text-amber-700" },
            { label: "Approved",  count: summary.approved?.count,  amount: summary.approved?.amount,  color: "bg-blue-50 text-blue-700" },
            { label: "Processed", count: summary.processed?.count, amount: summary.processed?.amount, color: "bg-emerald-50 text-emerald-700" },
            { label: "Total Paid",count: null,                     amount: summary.totalPaid,          color: "bg-primary-50 text-primary-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">₹{(s.amount ?? 0).toLocaleString()}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
              {s.count !== null && (
                <p className="text-xs opacity-70 mt-0.5">{s.count ?? 0} requests</p>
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
        filters={[{ key: "status", label: "Status", options: PAYOUT_STATUS_OPTIONS }]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No payout requests found"
        tableId="finance-payouts"
      />

      {rejectTarget && (
        <RejectPayoutModal
          payoutId={rejectTarget}
          onClose={() => setRejectTarget(null)}
        />
      )}
      {processTarget && (
        <ProcessPayoutModal
          payout={processTarget}
          onClose={() => setProcessTarget(null)}
        />
      )}
    </div>
  );
}
