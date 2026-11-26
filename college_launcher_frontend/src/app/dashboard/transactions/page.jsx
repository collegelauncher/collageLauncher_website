"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import api from "@/services/axios";
import {
  RiArrowUpLine,
  RiArrowDownLine,
  RiDownload2Line,
  RiExternalLinkLine,
} from "react-icons/ri";

// ── helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) =>
  Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

const TYPE_COLORS = {
  credit: "bg-emerald-50 text-emerald-600 border-emerald-100",
  debit:  "bg-red-50 text-red-600 border-red-100",
};

function TypeBadge({ type }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wide ${
        TYPE_COLORS[type] ?? "bg-gray-50 text-gray-600 border-gray-100"
      }`}
    >
      {type === "credit" ? (
        <RiArrowUpLine className="text-sm" />
      ) : (
        <RiArrowDownLine className="text-sm" />
      )}
      {type}
    </span>
  );
}

// ── API calls ─────────────────────────────────────────────────────────────────
const fetchTransactions = (params) =>
  api.get("/super-admin/transactions", { params }).then((r) => r.data.data ?? r.data);

const exportTransactionsCsv = (params) =>
  api
    .get("/super-admin/transactions/export", { params, responseType: "blob" })
    .then((r) => r.data);

// ── columns ───────────────────────────────────────────────────────────────────
const columns = [
  {
    key: "type",
    label: "Type",
    render: (row) => (
      <Link
        href={`/dashboard/transactions/${row._id ?? row.id}`}
        className="inline-flex items-center gap-2 hover:opacity-75 transition-opacity"
      >
        <TypeBadge type={row.type} />
        <RiExternalLinkLine className="text-gray-400 text-xs" />
      </Link>
    ),
  },
  {
    key: "amount",
    label: "Amount",
    render: (row) => (
      <span
        className={`font-semibold ${
          row.type === "credit" ? "text-emerald-600" : "text-red-600"
        }`}
      >
        {row.type === "credit" ? "+" : "−"}₹{fmt(row.amount)}
      </span>
    ),
  },
  {
    key: "source",
    label: "Source",
    render: (row) => (
      <span className="capitalize text-gray-700 text-sm">
        {(row.source ?? "—").replace(/_/g, " ")}
      </span>
    ),
  },
  {
    key: "user",
    label: "User",
    render: (row) => {
      const u = row.user ?? row.userId;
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
    key: "balanceAfter",
    label: "Balance After",
    render: (row) => (
      <span className="text-sm font-mono text-gray-700">₹{fmt(row.balanceAfter)}</span>
    ),
  },
  {
    key: "createdAt",
    label: "Date",
    render: (row) => (
      <span className="text-sm text-gray-500">{fmtDate(row.createdAt)}</span>
    ),
  },
];

// ── page ──────────────────────────────────────────────────────────────────────
export default function TransactionsPage() {
  const { params, queryParams, handleSearch, handlePageChange, handleFilter } =
    useTableParams({ limit: 10 });

  const { data, isLoading } = useQuery({
    queryKey: ["super-admin-transactions", queryParams],
    queryFn: () => fetchTransactions(queryParams),
  });

  const exportMutation = useMutation({
    mutationFn: () => exportTransactionsCsv(queryParams),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transactions-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },
  });

  const transactions = data?.transactions ?? data?.data ?? [];
  const pagination  = data?.pagination || {};
  const summary     = data?.summary ?? {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Transactions
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            All wallet transactions across the platform.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => exportMutation.mutate()}
          loading={exportMutation.isPending}
          className="w-auto gap-2"
        >
          <RiDownload2Line />
          Export CSV
        </Button>
      </div>

      {/* Summary cards */}
      {summary && Object.keys(summary).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Credits", value: `₹${fmt(summary.totalCredits)}`, color: "text-emerald-600" },
            { label: "Total Debits",  value: `₹${fmt(summary.totalDebits)}`,  color: "text-red-600"     },
            { label: "Net Flow",      value: `₹${fmt(summary.netFlow)}`,       color: "text-gray-900"   },
            { label: "Total Count",   value: summary.totalCount ?? "—",         color: "text-gray-900"   },
          ].map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-gray-100 p-4"
            >
              <p className="text-xs font-medium text-gray-500 mb-1">{card.label}</p>
              <p className={`text-xl font-black ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <DataTable
          tableId="transactions-table"
          columns={columns}
          data={transactions}
          isLoading={isLoading}
          totalItems={pagination.total || 0}
          totalPages={pagination.totalPages || pagination.pages || 1}
          currentPage={params.page}
          itemsPerPage={params.limit}
          onPageChange={handlePageChange}
          searchValue={params.search || ""}
          onSearch={handleSearch}
          searchPlaceholder="Search by source or user..."
          emptyMessage="No transactions found."
        />
      </div>
    </div>
  );
}
