"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useAgentPayouts,
  useRequestAgentPayout,
  useCancelAgentPayout,
} from "../hooks/useAgent";
import { PAYOUT_STATUS_OPTIONS } from "../constants/agentDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import Modal from "@/shared/components/common/Model";
import { formatDate } from "@/utils/helpers";
import { RiAddLine } from "react-icons/ri";

function PayoutStatusBadge({ status }) {
  const cfg = PAYOUT_STATUS_OPTIONS.find((s) => s.value === status) || PAYOUT_STATUS_OPTIONS[0];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

export default function AgentPayoutsPage() {
  const { params, queryParams, handleFilter, handlePageChange } = useTableParams();
  const { data, isLoading } = useAgentPayouts(queryParams);
  const requestPayout = useRequestAgentPayout();
  const cancelPayout = useCancelAgentPayout();

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("bank"); // 'bank' | 'upi'

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onRequestPayout = (values) => {
    const payload = { amount: Number(values.amount) };
    if (paymentMethod === "upi") {
      payload.upiId = values.upiId;
    } else {
      payload.bankDetails = {
        accountNumber: values.accountNumber,
        ifsc: values.ifsc,
        accountName: values.accountName,
        bankName: values.bankName,
      };
    }
    requestPayout.mutate(payload, {
      onSuccess: () => {
        reset();
        setShowRequestModal(false);
      },
    });
  };

  const summary = data?.summary;

  const columns = [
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
      render: (row) => <PayoutStatusBadge status={row.status} />,
    },
    {
      key: "bankDetails",
      label: "Account",
      render: (row) =>
        row.bankDetails ? (
          <div>
            <p className="text-sm text-gray-700">{row.bankDetails.bankName}</p>
            <p className="text-xs text-gray-400">{row.bankDetails.accountNumber}</p>
          </div>
        ) : row.upiId ? (
          <span className="text-sm text-gray-600">{row.upiId}</span>
        ) : (
          <span className="text-sm text-gray-400">—</span>
        ),
    },
    {
      key: "processedAt",
      label: "Processed",
      render: (row) => (
        <span className="text-sm text-gray-500">
          {row.processedAt ? formatDate(row.processedAt) : "—"}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Requested",
      render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>,
    },
    {
      key: "actions",
      label: "",
      render: (row) =>
        row.status === "pending" ? (
          <Button
            variant="outline"
            size="sm"
            className="text-red-500 border-red-200 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation();
              if (confirm("Cancel this payout request?")) cancelPayout.mutate(row._id);
            }}
          >
            Cancel
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payouts</h1>
          <p className="text-sm text-gray-500 mt-1">Withdraw your earnings to your bank account</p>
        </div>
        <Button onClick={() => setShowRequestModal(true)}>
          <RiAddLine /> Request Payout
        </Button>
      </div>

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Pending", value: `₹${(summary.pending?.amount ?? 0).toLocaleString()}`, sub: `${summary.pending?.count ?? 0} requests`, color: "bg-amber-50 text-amber-700" },
            { label: "Approved", value: `₹${(summary.approved?.amount ?? 0).toLocaleString()}`, sub: `${summary.approved?.count ?? 0} requests`, color: "bg-blue-50 text-blue-700" },
            { label: "Processed", value: `₹${(summary.processed?.amount ?? 0).toLocaleString()}`, sub: `${summary.processed?.count ?? 0} requests`, color: "bg-emerald-50 text-emerald-700" },
            { label: "Total Paid", value: `₹${(summary.totalPaid ?? 0).toLocaleString()}`, sub: "All time", color: "bg-primary-50 text-primary-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
              {s.sub && <p className="text-xs opacity-70 mt-0.5">{s.sub}</p>}
            </div>
          ))}
        </div>
      )}

      <DataTable
        data={data?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={data?.pagination?.total || 0}
        totalPages={data?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        filters={[
          {
            key: "status",
            label: "Status",
            options: PAYOUT_STATUS_OPTIONS,
          },
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No payout requests found"
        tableId="agent-payouts"
      />

      {/* Request Payout Modal */}
      <Modal isOpen={showRequestModal} onClose={() => setShowRequestModal(false)} title="Request Payout">
        <form onSubmit={handleSubmit(onRequestPayout)} className="space-y-5">
          <Input
            label="Amount (₹)"
            type="number"
            placeholder="Enter amount"
            error={errors.amount?.message}
            {...register("amount", { required: "Amount is required", min: { value: 1, message: "Amount must be positive" } })}
          />

          {/* Payment Method Toggle */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 block">Payment Method</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("bank")}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                  paymentMethod === "bank"
                    ? "bg-primary-50 border-primary-300 text-primary-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                Bank Transfer
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                  paymentMethod === "upi"
                    ? "bg-primary-50 border-primary-300 text-primary-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                UPI
              </button>
            </div>
          </div>

          {paymentMethod === "upi" ? (
            <Input
              label="UPI ID"
              placeholder="e.g. name@paytm"
              error={errors.upiId?.message}
              {...register("upiId", { required: "UPI ID is required" })}
            />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Account Number"
                  placeholder="Enter account number"
                  error={errors.accountNumber?.message}
                  {...register("accountNumber", { required: "Account number is required" })}
                />
                <Input
                  label="IFSC Code"
                  placeholder="e.g. SBIN0001234"
                  error={errors.ifsc?.message}
                  {...register("ifsc", { required: "IFSC is required" })}
                />
              </div>
              <Input
                label="Account Holder Name"
                placeholder="Name as on bank account"
                error={errors.accountName?.message}
                {...register("accountName", { required: "Account name is required" })}
              />
              <Input
                label="Bank Name"
                placeholder="e.g. State Bank of India"
                error={errors.bankName?.message}
                {...register("bankName", { required: "Bank name is required" })}
              />
            </div>
          )}

          <p className="text-xs text-gray-400">Expected processing: 2-5 business days.</p>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowRequestModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={requestPayout.isPending}>
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
