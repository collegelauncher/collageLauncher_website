"use client";

import Link from "next/link";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { useUpdateRefundStatus, useExportRefunds, useRefunds, useRefundStats } from "@/feature/super-admin/hooks/useRefund";
import { RiDownload2Line, RiExternalLinkLine, RiCheckLine, RiCloseLine } from "react-icons/ri";
import { useState } from "react";
import toast from "react-hot-toast";

// ── helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) =>
  Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const STATUS_STYLES = {
  pending:  "bg-amber-50 text-amber-700 border-amber-100",
  approved: "bg-blue-50 text-blue-700 border-blue-100",
  paid:     "bg-emerald-50 text-emerald-700 border-emerald-100",
  rejected: "bg-red-50 text-red-600 border-red-100",
};

function StatusBadge({ status }) {
  const s = status?.toLowerCase() ?? "pending";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wide ${
        STATUS_STYLES[s] ?? "bg-gray-50 text-gray-600 border-gray-100"
      }`}
    >
      {s}
    </span>
  );
}

// ── API calls ─────────────────────────────────────────────────────────────────
const fetchRefunds = (params) =>
  api.get("/super-admin/refunds", { params }).then((r) => r.data.data ?? r.data);

const fetchRefundStats = () =>
  api.get("/super-admin/refunds/stats").then((r) => r.data.data ?? r.data);

// ── page ──────────────────────────────────────────────────────────────────────
export default function RefundsPage() {
  const { params, queryParams, handleSearch, handlePageChange } = useTableParams({ limit: 10 });

  const { data: refundsData, isLoading: isLoadingRefunds } = useRefunds(queryParams);
  const { data: statsData } = useRefundStats();

  const refunds    = refundsData?.refunds ?? refundsData?.data ?? [];
  const pagination = refundsData?.pagination || {};
  const stats      = statsData ?? {};

  const STAT_CARDS = [
    { label: "Total Refunds", value: stats?.total ?? "—",                        color: "text-gray-900"   },
    { label: "Pending",       value: stats?.pending ?? "—",                       color: "text-amber-600"  },
    { label: "Approved",      value: stats?.approved ?? "—",                      color: "text-blue-600"   },
    { label: "Total Amount",  value: stats?.totalAmount ? `₹${fmt(stats.totalAmount)}` : "—", color: "text-emerald-600" },
  ];

  const { mutateAsync: exportRefundsAsync, isPending: isExporting } = useExportRefunds();

  const handleExportCSV = async () => {
    try {
      toast.loading("Exporting refunds...", { id: "export-refunds" });
      const blob = await exportRefundsAsync({
         // For simplicity, export all refunds. In a real scenario, you might want to respect current filters.
         // To respect filters, you would need to lift the filter state up to this page.
       });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `refunds_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Refunds exported successfully", { id: "export-refunds" });
    } catch (error) {
      console.error("Export failed", error);
      toast.error("Failed to export refunds", { id: "export-refunds" });
    }
  };

  const updateRefundStatusMutation = useUpdateRefundStatus();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null); // 'approve' or 'reject'
  const [modalRefundId, setModalRefundId] = useState(null);
  const [modalRemarks, setModalRemarks] = useState("");
  const [modalLoading, setModalLoading] = useState(false);

  const handleOpenModal = (type, refundId) => {
    setModalType(type);
    setModalRefundId(refundId);
    setModalRemarks("");
    setModalOpen(true);
  };

  const columns = [
    {
      key: "invoiceNumber",
      label: "Invoice #",
      render: (row) => (
        <Link
          href={`/dashboard/refunds/${row._id ?? row.id}`}
          className="inline-flex items-center gap-1 font-mono text-sm text-blue-600 hover:underline"
        >
          {row.invoiceNumber ?? (row._id ?? "—").slice(-8)}
          <RiExternalLinkLine className="text-xs" />
        </Link>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span className="font-semibold text-gray-900">
          ₹{fmt(row.refundAmount ?? row.amount)}
        </span>
      ),
    },
    {
      key: "user",
      label: "User",
      render: (row) => {
        const u = row.userId ?? row.user;
        return u ? (
          <div>
            <p className="text-sm font-medium text-gray-900">{u.name ?? "—"}</p>
            <p className="text-xs text-gray-400">{u.email ?? ""}</p>
          </div>
        ) : (
          <span className="text-gray-400 text-sm">—</span>
        );
      },
    },
    {
      key: "reason",
      label: "Reason",
      render: (row) => (
        <span className="text-sm text-gray-600 line-clamp-2">
          {row.refundReason ?? row.reason ?? row.notes ?? "—"}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (row) => (
        <span className="text-sm text-gray-500">{fmtDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.status === "pending" && (
            <>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  if (!modalOpen) handleOpenModal("approve", row._id ?? row.id);
                }}
                size="sm"
                disabled={modalOpen}
              >
                Approve
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (!modalOpen) handleOpenModal("reject", row._id ?? row.id);
                }}
                size="sm"
                disabled={modalOpen}
              >
                Reject
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const handleCloseModal = () => {
    setModalOpen(false);
    setModalType(null);
    setModalRefundId(null);
    setModalRemarks("");
    setModalLoading(false);
  };

  const handleSubmitModal = async () => {
    if (!modalRefundId || !modalType) return;
    setModalLoading(true);
    try {
      await updateRefundStatusMutation.mutateAsync({
        id: modalRefundId,
        status: modalType === "approve" ? "approved" : "rejected",
        remarks: modalRemarks,
      });
      handleCloseModal();
      toast.success(`Refund ${modalType}ed successfully`);
    } catch (error) {
      console.error(`Failed to ${modalType} refund`, error);
      toast.error(`Failed to ${modalType} refund`);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Refund Management
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            View and manage all refund requests.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            className="w-auto flex items-center gap-2 shadow-lg shadow-blue-100"
            onClick={handleExportCSV}
            loading={isExporting}
          >
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STAT_CARDS.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-gray-100 p-4"
          >
            <p className="text-xs font-medium text-gray-500 mb-1">{card.label}</p>
            <p className={`text-xl font-black ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <DataTable
          tableId="refunds-table"
          columns={columns}
          data={refunds}
          isLoading={isLoadingRefunds}
          totalItems={pagination.total || 0}
          totalPages={pagination.totalPages || pagination.pages || 1}
          currentPage={params.page}
          itemsPerPage={params.limit}
          onPageChange={handlePageChange}
          searchValue={params.search || ""}
          onSearch={handleSearch}
          searchPlaceholder="Search by invoice or user..."
          emptyMessage="No refunds found."
        />
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">
              {modalType === "approve" ? "Approve Refund" : "Reject Refund"}
            </h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Refund ID</label>
                <p className="text-sm font-medium text-gray-900">
                  {modalRefundId}
                </p>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Remarks *</label>
                <textarea
                  rows={3}
                  placeholder={modalType === "approve" ? "Enter remarks for approval..." : "Enter remarks for rejection..."}
                  value={modalRemarks}
                  onChange={(e) => setModalRemarks(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                  required
                />
                {modalLoading && <p className="text-xs text-gray-500">Submitting...</p>}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleSubmitModal}
                loading={modalLoading}
              >
                {modalType === "approve" ? "Approve" : "Reject"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
