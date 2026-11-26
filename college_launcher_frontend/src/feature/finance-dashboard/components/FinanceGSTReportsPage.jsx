"use client";

import { useFinanceGSTReports, useExportGSTReports } from "../hooks/useFinance";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import { RiDownload2Line } from "react-icons/ri";

export default function FinanceGSTReportsPage() {
  const { params, queryParams, handlePageChange } = useTableParams();
  const { data, isLoading } = useFinanceGSTReports(queryParams);
  const exportGST = useExportGSTReports();

  const handleExport = () => {
    exportGST.mutate(queryParams, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "gst-report.csv";
        a.click();
        URL.revokeObjectURL(url);
      },
    });
  };

  const summary = data?.data?.gstSummary;

  const columns = [
    {
      key: "invoiceNumber",
      label: "Invoice #",
      render: (row) => (
        <span className="text-sm font-medium text-primary-600 font-mono">
          {row.invoiceNumber || "—"}
        </span>
      ),
    },
    {
      key: "user",
      label: "User",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.user?.name || "—"}</p>
          <p className="text-xs text-gray-400">{row.user?.email}</p>
        </div>
      ),
    },
    {
      key: "taxable",
      label: "Taxable Amount",
      render: (row) => (
        <span className="text-sm font-medium text-gray-900">
          ₹{(row.taxableAmount ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "gstRate",
      label: "GST %",
      render: (row) => (
        <span className="text-sm text-gray-600">{row.gstRate ?? 0}%</span>
      ),
    },
    {
      key: "cgst",
      label: "CGST",
      render: (row) => (
        <span className="text-sm text-gray-700">₹{(row.cgst ?? 0).toLocaleString()}</span>
      ),
    },
    {
      key: "sgst",
      label: "SGST",
      render: (row) => (
        <span className="text-sm text-gray-700">₹{(row.sgst ?? 0).toLocaleString()}</span>
      ),
    },
    {
      key: "igst",
      label: "IGST",
      render: (row) => (
        <span className="text-sm text-gray-700">₹{(row.igst ?? 0).toLocaleString()}</span>
      ),
    },
    {
      key: "totalGST",
      label: "Total GST",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-900">
          ₹{(row.totalGST ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "total",
      label: "Invoice Total",
      render: (row) => (
        <span className="text-sm font-bold text-emerald-600">
          ₹{(row.totalAmount ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (row) => (
        <span className="text-sm text-gray-500">
          {row.invoiceDate ? formatDate(row.invoiceDate) : "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">GST Reports</h1>
          <p className="text-sm text-gray-500 mt-1">
            CGST / SGST / IGST breakdown on invoices
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          loading={exportGST.isPending}
        >
          <RiDownload2Line /> Export CSV
        </Button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Taxable Value",    value: summary.totalTaxableValue,   color: "bg-gray-50 text-gray-700" },
            { label: "GST Collected",    value: summary.totalGSTCollected,   color: "bg-amber-50 text-amber-700" },
            { label: "Invoice Value",    value: summary.totalInvoiceValue,   color: "bg-emerald-50 text-emerald-700" },
            { label: "Total Invoices",   value: summary.totalInvoices, isCount: true, color: "bg-primary-50 text-primary-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">
                {s.isCount ? s.value : `₹${(s.value ?? 0).toLocaleString()}`}
              </p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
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
        onPageChange={handlePageChange}
        emptyMessage="No GST records found"
        tableId="finance-gst"
      />
    </div>
  );
}
