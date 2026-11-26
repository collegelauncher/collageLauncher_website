"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useFinanceRefunds,
  useProcessRefund,
  useUpdateRefundStatus,
} from "../hooks/useFinance";
import { REFUND_STATUS_OPTIONS } from "../constants/financeDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import { RiAddLine } from "react-icons/ri";

function RefundStatusBadge({ status }) {
  const cfg = REFUND_STATUS_OPTIONS.find((s) => s.value === status) || REFUND_STATUS_OPTIONS[0];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

function ProcessRefundModal({ onClose }) {
  const process = useProcessRefund();
  const [form, setForm] = useState({ paymentId: "", amount: "", reason: "" });

  const handleSubmit = () => {
    process.mutate(
      { ...form, amount: parseFloat(form.amount) },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900">Process Refund</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Payment ID *</label>
            <input type="text" placeholder="MongoDB Payment ID" value={form.paymentId}
              onChange={(e) => setForm({ ...form, paymentId: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Refund Amount *</label>
            <input type="number" placeholder="5000" value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Reason *</label>
            <textarea rows={2} placeholder="Reason for refund..." value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
            />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit} loading={process.isPending}>
            Process Refund
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FinanceRefundsPage() {
  const { params, queryParams, handleFilter, handlePageChange } = useTableParams();
  const { data, isLoading } = useFinanceRefunds(queryParams);
  const updateStatus = useUpdateRefundStatus();
  const [showModal, setShowModal] = useState(false);

  const summary = data?.data?.summary;

  const columns = [
    {
      key: "invoiceNumber",
      label: "Refund #",
      render: (row) => {
        const refundId = row._id || row.id;
        return (
          <Link
            href={`/dashboard/refunds/${refundId}`}
            className="text-sm font-medium text-primary-600 font-mono hover:underline hover:text-primary-700 transition-colors"
          >
            {row.invoiceNumber || refundId?.slice(-8) || "—"}
          </Link>
        );
      },
    },
    {
      key: "user",
      label: "User",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.userId?.name || "—"}</p>
          <p className="text-xs text-gray-400">{row.userId?.email}</p>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-900">₹{(row.total ?? 0).toLocaleString()}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => updateStatus.mutate({ id: row._id, status: e.target.value })}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-300"
        >
          {REFUND_STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      ),
    },
    {
      key: "notes",
      label: "Notes",
      render: (row) => (
        <p className="text-xs text-gray-500 max-w-xs truncate">{row.notes || "—"}</p>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (row) => (
        <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Refunds</h1>
          <p className="text-sm text-gray-500 mt-1">Process and track refunds</p>
        </div>
        <Button size="sm" onClick={() => setShowModal(true)}>
          <RiAddLine /> New Refund
        </Button>
      </div>

      {summary && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Pending",  count: summary.pending?.count,  amount: summary.pending?.amount,  color: "bg-amber-50 text-amber-700" },
            { label: "Paid",     count: summary.paid?.count,     amount: summary.paid?.amount,     color: "bg-emerald-50 text-emerald-700" },
            { label: "Refunded", count: summary.cancelled?.count, amount: summary.totalRefunded,   color: "bg-purple-50 text-purple-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">₹{(s.amount ?? 0).toLocaleString()}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
              <p className="text-xs opacity-70 mt-0.5">{s.count ?? 0} records</p>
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
        filters={[{ key: "status", label: "Status", options: REFUND_STATUS_OPTIONS }]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No refunds found"
        tableId="finance-refunds"
      />

      {showModal && <ProcessRefundModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
