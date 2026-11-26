"use client";

import { useState } from "react";
import {
  useFinanceInvoices,
  useCreateInvoice,
  useUpdateInvoiceStatus,
  useDownloadInvoice,
  useExportInvoices,
} from "../hooks/useFinance";
import { INVOICE_STATUS_OPTIONS } from "../constants/financeDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import {
  RiDownload2Line,
  RiAddLine,
  RiFileLine,
  RiExternalLinkLine,
} from "react-icons/ri";

function InvoiceStatusBadge({ status }) {
  const cfg =
    INVOICE_STATUS_OPTIONS.find((s) => s.value === status) ||
    INVOICE_STATUS_OPTIONS[0];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

function CreateInvoiceModal({ onClose }) {
  const create = useCreateInvoice();
  const [form, setForm] = useState({
    userId: "",
    subtotal: "",
    taxRate: 18,
    dueDate: "",
    notes: "",
  });
  const [items, setItems] = useState([{ description: "", quantity: 1, unitPrice: "" }]);

  const addItem = () =>
    setItems([...items, { description: "", quantity: 1, unitPrice: "" }]);

  const updateItem = (i, key, val) => {
    const updated = [...items];
    updated[i][key] = val;
    setItems(updated);
  };

  const handleSubmit = () => {
    create.mutate(
      {
        ...form,
        subtotal: parseFloat(form.subtotal),
        taxRate: parseFloat(form.taxRate),
        items: items.map((it) => ({
          ...it,
          quantity: parseInt(it.quantity),
          unitPrice: parseFloat(it.unitPrice),
        })),
      },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4 my-8">
        <h2 className="text-lg font-bold text-gray-900">Create Invoice</h2>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">User ID *</label>
            <input
              type="text"
              placeholder="MongoDB User ID"
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Items *</label>
            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-3 gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => updateItem(i, "description", e.target.value)}
                  className="col-span-3 sm:col-span-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
                <input
                  type="number"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => updateItem(i, "quantity", e.target.value)}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
                <input
                  type="number"
                  placeholder="Unit Price"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(i, "unitPrice", e.target.value)}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
              </div>
            ))}
            <button
              onClick={addItem}
              className="text-xs text-primary-600 hover:underline mt-1"
            >
              + Add Item
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Subtotal *</label>
              <input
                type="number"
                placeholder="15000"
                value={form.subtotal}
                onChange={(e) => setForm({ ...form, subtotal: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Tax Rate %</label>
              <input
                type="number"
                value={form.taxRate}
                onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Due Date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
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
          <Button className="flex-1" onClick={handleSubmit} loading={create.isPending}>
            Create Invoice
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FinanceInvoicesPage() {
  const { params, queryParams, handleFilter, handleSearch, handlePageChange } =
    useTableParams();
  const { data, isLoading } = useFinanceInvoices(queryParams);
  const updateStatus    = useUpdateInvoiceStatus();
  const downloadInvoice = useDownloadInvoice();
  const exportInvoices  = useExportInvoices();
  const [showCreate, setShowCreate] = useState(false);

  const handleExport = () => {
    exportInvoices.mutate(queryParams, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "invoices.csv";
        a.click();
        URL.revokeObjectURL(url);
      },
    });
  };

  const handleDownload = (id) => {
    downloadInvoice.mutate(id, {
      onSuccess: (res) => {
        if (res?.data?.downloadUrl) window.open(res.data.downloadUrl, "_blank");
      },
    });
  };

  const summary = data?.data?.summary;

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
          <p className="text-sm font-medium text-gray-900">{row.userId?.name || "—"}</p>
          <p className="text-xs text-gray-400">{row.userId?.email}</p>
        </div>
      ),
    },
    {
      key: "total",
      label: "Total",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-900">
          ₹{(row.total ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) =>
            updateStatus.mutate({ id: row._id, status: e.target.value })
          }
          className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-300"
        >
          {INVOICE_STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      ),
    },
    {
      key: "dueDate",
      label: "Due Date",
      render: (row) => (
        <span className="text-sm text-gray-500">
          {row.dueDate ? formatDate(row.dueDate) : "—"}
        </span>
      ),
    },
    {
      key: "date",
      label: "Created",
      render: (row) => (
        <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (row) =>
        row.pdfUrl ? (
          <button
            onClick={() => handleDownload(row._id)}
            className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-500 transition-colors"
            title="Download PDF"
          >
            <RiDownload2Line className="text-sm" />
          </button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-sm text-gray-500 mt-1">Create and manage invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} loading={exportInvoices.isPending}>
            <RiDownload2Line /> Export
          </Button>
          <Button size="sm" onClick={() => setShowCreate(true)}>
            <RiAddLine /> New Invoice
          </Button>
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Paid",     count: summary.paid?.count,    amount: summary.paid?.amount,    color: "bg-emerald-50 text-emerald-700" },
            { label: "Pending",  count: summary.pending?.count, amount: summary.pending?.amount, color: "bg-amber-50 text-amber-700" },
            { label: "Unpaid",   count: summary.unpaid?.count,  amount: summary.unpaid?.amount,  color: "bg-red-50 text-red-700" },
            { label: "Revenue",  count: null,                   amount: summary.totalRevenue,     color: "bg-primary-50 text-primary-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">₹{(s.amount ?? 0).toLocaleString()}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
              {s.count !== null && (
                <p className="text-xs opacity-70 mt-0.5">{s.count ?? 0} invoices</p>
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
        searchPlaceholder="Search user, invoice number..."
        filters={[{ key: "status", label: "Status", options: INVOICE_STATUS_OPTIONS }]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No invoices found"
        tableId="finance-invoices"
      />

      {showCreate && <CreateInvoiceModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
