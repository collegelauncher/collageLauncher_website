"use client";

import { useState } from "react";
import {
  useFinancePayments,
  useVerifyPayment,
  useUpdatePaymentStatus,
  useExportPayments,
} from "../hooks/useFinance";
import {
  PAYMENT_STATUS_OPTIONS,
  PAYMENT_TYPE_OPTIONS,
} from "../constants/financeDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import {
  RiDownload2Line,
  RiCheckLine,
  RiCloseLine,
  RiEyeLine,
  RiLoader4Line,
} from "react-icons/ri";

function PaymentStatusBadge({ status }) {
  const cfg =
    PAYMENT_STATUS_OPTIONS.find((s) => s.value === status) ||
    PAYMENT_STATUS_OPTIONS[0];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

function VerifyModal({ payment, onClose }) {
  const verify = useVerifyPayment();
  const [form, setForm] = useState({ status: "success", transactionRef: "", notes: "" });

  const handleSubmit = () => {
    verify.mutate(
      { id: payment._id, ...form },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <h2 className="text-lg font-bold text-gray-900">Verify Payment</h2>
        <p className="text-sm text-gray-500">
          Payment: <span className="font-medium text-gray-700">₹{payment.amount?.toLocaleString()}</span>
          {" — "}{payment.userId?.name}
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Status *</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              {["success", "failed", "refunded"].map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Transaction Ref</label>
            <input
              type="text"
              placeholder="TXN20260501XYZ"
              value={form.transactionRef}
              onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Notes</label>
            <textarea
              rows={2}
              placeholder="Optional notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={handleSubmit} loading={verify.isPending}>
            Verify Payment
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FinancePaymentsPage() {
  const { params, queryParams, handleFilter, handleSearch, handlePageChange } =
    useTableParams();
  const { data, isLoading } = useFinancePayments(queryParams);
  const exportPayments = useExportPayments();
  const [verifyTarget, setVerifyTarget] = useState(null);

  const handleExport = () => {
    exportPayments.mutate(queryParams, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "payments.csv";
        a.click();
        URL.revokeObjectURL(url);
      },
    });
  };

  const summary = data?.data?.summary;

  const columns = [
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
        <span className="text-sm font-semibold text-gray-900">
          ₹{(row.amount ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (row) => (
        <span className="text-sm text-gray-600 capitalize">
          {row.paymentType?.replace(/_/g, " ") || "—"}
        </span>
      ),
    },
    {
      key: "gateway",
      label: "Gateway",
      render: (row) => (
        <span className="text-sm text-gray-500">{row.gateway || "—"}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <PaymentStatusBadge status={row.status} />,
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
      render: (row) => (
        <button
          onClick={() => setVerifyTarget(row)}
          className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-500 transition-colors"
          title="Verify / Update Status"
        >
          <RiCheckLine className="text-sm" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and verify all payments</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          loading={exportPayments.isPending}
        >
          <RiDownload2Line /> Export CSV
        </Button>
      </div>

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Success",  ...summary.success,  color: "bg-emerald-50 text-emerald-700" },
            { label: "Pending",  ...summary.pending,  color: "bg-amber-50 text-amber-700" },
            { label: "Failed",   ...summary.failed,   color: "bg-red-50 text-red-700" },
            { label: "Refunded", ...summary.refunded, color: "bg-purple-50 text-purple-700" },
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
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search user name, email, phone..."
        filters={[
          { key: "status",      label: "Status",  options: PAYMENT_STATUS_OPTIONS },
          { key: "paymentType", label: "Type",    options: PAYMENT_TYPE_OPTIONS },
        ]}
        filterValues={{ status: params.status, paymentType: params.paymentType }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No payments found"
        tableId="finance-payments"
      />

      {verifyTarget && (
        <VerifyModal payment={verifyTarget} onClose={() => setVerifyTarget(null)} />
      )}
    </div>
  );
}
