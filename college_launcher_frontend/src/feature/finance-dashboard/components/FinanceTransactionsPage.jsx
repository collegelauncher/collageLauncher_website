"use client";

import Link from "next/link";
import { useFinanceTransactions, useExportTransactions } from "../hooks/useFinance";
import { TRANSACTION_TYPE_OPTIONS } from "../constants/financeDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import { RiDownload2Line, RiArrowUpLine, RiArrowDownLine, RiExternalLinkLine } from "react-icons/ri";

export default function FinanceTransactionsPage() {
  const { params, queryParams, handleFilter, handleSearch, handlePageChange } =
    useTableParams();
  const { data, isLoading } = useFinanceTransactions(queryParams);
  const exportTxn = useExportTransactions();

  const handleExport = () => {
    exportTxn.mutate(queryParams, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "transactions.csv";
        a.click();
        URL.revokeObjectURL(url);
      },
    });
  };

  const summary = data?.data?.summary;

  const columns = [
    {
      key: "type",
      label: "Type",
      render: (row) => {
        const txId = row._id || row.id;
        return (
          <Link href={`/dashboard/transactions/${txId}`} className="flex items-center gap-2 hover:opacity-75 transition-opacity">
            <div
              className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                row.type === "credit"
                  ? "bg-emerald-50 text-emerald-500"
                  : "bg-red-50 text-red-500"
              }`}
            >
              {row.type === "credit" ? (
                <RiArrowUpLine className="text-sm" />
              ) : (
                <RiArrowDownLine className="text-sm" />
              )}
            </div>
            <span
              className={`text-xs font-semibold uppercase ${
                row.type === "credit" ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {row.type}
            </span>
            <RiExternalLinkLine className="text-gray-300 text-xs" />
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
          <p className="text-xs text-gray-400 capitalize">{row.userId?.role}</p>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span
          className={`text-sm font-semibold ${
            row.type === "credit" ? "text-emerald-600" : "text-red-600"
          }`}
        >
          {row.type === "credit" ? "+" : "-"}₹{(row.amount ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "balance",
      label: "Balance After",
      render: (row) => (
        <span className="text-sm text-gray-700 font-mono">
          ₹{(row.balanceAfter ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "source",
      label: "Source",
      render: (row) => (
        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg capitalize">
          {row.source?.replace(/_/g, " ") || "—"}
        </span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (row) => (
        <p className="text-xs text-gray-500 max-w-xs truncate">{row.description || "—"}</p>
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
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-sm text-gray-500 mt-1">
            Wallet credit and debit history
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          loading={exportTxn.isPending}
        >
          <RiDownload2Line /> Export CSV
        </Button>
      </div>

      {summary && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Credits", count: summary.totalCredits?.count, amount: summary.totalCredits?.amount, color: "bg-emerald-50 text-emerald-700" },
            { label: "Total Debits",  count: summary.totalDebits?.count,  amount: summary.totalDebits?.amount,  color: "bg-red-50 text-red-700" },
            { label: "Net Flow",      count: null,                         amount: summary.netFlow,              color: "bg-primary-50 text-primary-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">₹{(s.amount ?? 0).toLocaleString()}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
              {s.count !== null && (
                <p className="text-xs opacity-70 mt-0.5">{s.count ?? 0} transactions</p>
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
        searchPlaceholder="Search user name, email..."
        filters={[
          { key: "type",   label: "Type",   options: TRANSACTION_TYPE_OPTIONS },
        ]}
        filterValues={{ type: params.type }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No transactions found"
        tableId="finance-transactions"
      />
    </div>
  );
}
