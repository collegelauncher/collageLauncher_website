"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { getAgentById, getAgentPayouts } from "@/feature/agent/api/agent.service";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import { formatDate } from "@/utils/helpers";
import {
  RiEyeLine,
  RiUserLine,
  RiLoader4Line,
  RiMoneyRupeeCircleLine,
  RiTimeLine,
  RiCheckLine,
  RiArrowLeftLine,
  RiDownload2Line,
  RiCloseLine,
} from "react-icons/ri";

// ── Inline Payout Detail Modal ────────────────────────────────────────────────
function PayoutDetailModal({ payout, onClose }) {
  if (!payout) return null;

  const statusColors = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    approved: "bg-blue-50 text-blue-700 border-blue-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    processed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  const rows = [
    { label: "Payout ID", value: payout._id || payout.id },
    { label: "Amount", value: `₹${(payout.amount ?? 0).toLocaleString()}` },
    {
      label: "Status",
      value: (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${statusColors[payout.status] || ""}`}
        >
          {payout.status}
        </span>
      ),
    },
    { label: "Payment Method", value: payout.paymentMethod || "—" },
    { label: "Bank / UPI Reference", value: payout.upiId || payout.bankAccount?.accountNumber || "—" },
    { label: "Requested On", value: formatDate(payout.createdAt) },
    { label: "Processed On", value: payout.processedAt ? formatDate(payout.processedAt) : "—" },
    { label: "Notes", value: payout.notes || "—" },
    { label: "Rejection Reason", value: payout.rejectionReason || "—" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Payout Details</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <RiCloseLine className="text-xl" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-3">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <span className="text-sm font-medium text-gray-500 whitespace-nowrap">{label}</span>
              <span className="text-sm text-gray-900 text-right break-all">{value}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-semibold text-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AgentPayoutsDetailPage() {
  const params = useParams();
  const router = useRouter();
  const agentId = params.agentId;

  const [selectedPayout, setSelectedPayout] = useState(null);

  const { params: tableParams, queryParams, handleFilter, handleSearch, handlePageChange } =
    useTableParams();

  const { data: agent, isLoading: agentLoading } = useQuery({
    queryKey: ["agent", agentId],
    queryFn: () => getAgentById(agentId),
    enabled: !!agentId,
  });

  const { data: payoutsData, isLoading: payoutsLoading } = useQuery({
    queryKey: ["agent-payouts", agentId, queryParams],
    queryFn: () => getAgentPayouts(agentId, queryParams),
    enabled: !!agentId,
  });

  const payouts = payoutsData?.data || [];
  const pagination = payoutsData?.pagination || {};
  const summary = payoutsData?.summary || {};

  const isLoading = agentLoading || payoutsLoading;

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-600 border-amber-200";
      case "approved":
        return "bg-blue-50 text-blue-600 border-blue-200";
      case "rejected":
        return "bg-red-50 text-red-600 border-red-200";
      case "processed":
        return "bg-emerald-50 text-emerald-600 border-emerald-200";
      default:
        return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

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
      render: (row) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${getStatusColor(row.status)}`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "requestedDate",
      label: "Requested Date",
      render: (row) => (
        <span className="text-sm text-gray-700">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: "processedDate",
      label: "Processed Date",
      render: (row) => (
        <span className="text-sm text-gray-700">
          {row.processedAt ? formatDate(row.processedAt) : "—"}
        </span>
      ),
    },
    {
      key: "notes",
      label: "Notes",
      render: (row) => (
        <p className="text-sm text-gray-500 max-w-xs truncate">
          {row.notes || row.rejectionReason || "—"}
        </p>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedPayout(row)}
            className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-500 transition-colors"
            title="View Details"
          >
            <RiEyeLine className="text-sm" />
          </button>
        </div>
      ),
    },
  ];

  const statItems = [
    {
      label: "Total Payouts",
      value: summary.totalRequests || 0,
      icon: RiMoneyRupeeCircleLine,
      color: "text-primary-600",
      bg: "bg-primary-50",
    },
    {
      label: "Pending",
      value: `₹${(summary.pending?.amount || 0).toLocaleString()}`,
      icon: RiTimeLine,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Approved",
      value: `₹${(summary.approved?.amount || 0).toLocaleString()}`,
      icon: RiCheckLine,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Total Amount",
      value: `₹${(summary.totalPaid || 0).toLocaleString()}`,
      icon: RiDownload2Line,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  if (isLoading && !agent) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-3">
          <RiLoader4Line className="text-5xl animate-spin text-primary-600 mx-auto" />
          <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Payout detail modal */}
      {selectedPayout && (
        <PayoutDetailModal
          payout={selectedPayout}
          onClose={() => setSelectedPayout(null)}
        />
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            <RiArrowLeftLine className="text-base" /> Back
          </button>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payouts</h1>
          <p className="text-sm text-gray-500 mt-1">
            Withdrawal history for {agent?.name}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center text-orange-600">
            <RiUserLine className="text-2xl" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">{agent?.name || "Agent"}</h1>
            <p className="text-sm text-gray-500">{agent?.email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((item) => (
          <Card key={item.label}>
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${item.bg}`}>
                <item.icon className={`text-lg ${item.color}`} />
              </div>
              <div>
                <p className="text-lg font-black text-gray-900">{item.value}</p>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {item.label}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <DataTable
        data={payouts}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={tableParams.page}
        itemsPerPage={tableParams.limit}
        onPageChange={handlePageChange}
        searchValue={tableParams.search}
        onSearch={handleSearch}
        searchPlaceholder="Search payouts..."
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "processed", label: "Processed" },
            ],
          },
        ]}
        filterValues={{ status: tableParams.status }}
        onFilter={handleFilter}
        emptyMessage="No payouts found"
        tableId="agent-payouts"
      />
    </div>
  );
}
