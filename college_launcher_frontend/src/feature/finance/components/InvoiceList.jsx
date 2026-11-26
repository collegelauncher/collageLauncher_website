"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";

import {
  useInvoices,
  useCreateInvoice,
  useDownloadInvoice,
  useUpdateInvoiceStatus,
  useExportInvoices,
} from "../hooks/useInvoice";

import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import { formatDate } from "@/utils/helpers";

import {
  RiFileTextLine,
  RiDownloadLine,
  RiCalendarLine,
  RiUserLine,
  RiCheckLine,
  RiCloseLine,
} from "react-icons/ri";

const InvoiceList = ({ onOpenInvoiceForm }) => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange,
  } = useTableParams({ limit: 10 });

  const [isExporting, setIsExporting] = useState(false);

  const { data, isLoading } = useInvoices(queryParams);
  const statusMutation = useUpdateInvoiceStatus();
  const exportMutation = useExportInvoices();
  const downloadMutation = useDownloadInvoice();

  const invoices = data?.data || [];
  const pagination = data?.pagination || {};

  const statusOptions = [
    { value: "", label: "All Status" },
    { value: "draft", label: "Draft" },
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
    { value: "unpaid", label: "Unpaid" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const typeOptions = [
    { value: "", label: "All Types" },
    { value: "invoice", label: "Invoice" },
    { value: "refund", label: "Refund" },
    { value: "credit_note", label: "Credit Note" },
  ];

  const columns = [
    {
      key: "invoiceNumber",
      label: "Invoice",
      render: (invoice) => (
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {invoice.invoiceNumber}
          </p>
          <p className="text-xs text-gray-500">
            {invoice.items?.length || 0} item{invoice.items?.length !== 1 ? "s" : ""} — {invoice.items?.[0]?.description || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "user",
      label: "User",
      render: (invoice) => (
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-10 w-10 items-center
              justify-center rounded-xl
              bg-blue-50 text-blue-600
            "
          >
            <RiUserLine className="text-lg" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {invoice.userId?.name || "—"}
            </p>
            <p className="text-xs text-gray-500">
              {invoice.userId?.email || "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "financials",
      label: "Amount",
      render: (invoice) => (
        <div>
          <p className="text-sm font-semibold text-gray-900">
            ₹{invoice.total?.toLocaleString() || 0}
          </p>
          <p className="text-xs text-gray-500">
            {(invoice.taxRate ?? 18) > 0 &&
              `Tax ${invoice.taxRate ?? 18}%: ₹${invoice.tax?.toLocaleString() || 0}`}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (invoice) => {
        const statusConfig = {
          paid: "bg-emerald-50 text-emerald-600",
          pending: "bg-amber-50 text-amber-600",
          unpaid: "bg-rose-50 text-rose-600",
          draft: "bg-gray-100 text-gray-500",
          cancelled: "bg-gray-100 text-gray-500",
        };

        return (
          <span
            className={`
              inline-flex items-center
              rounded-xl px-3 py-1
              text-xs font-semibold capitalize
              ${statusConfig[invoice.status] || statusConfig.pending}
            `}
          >
            {invoice.status}
          </span>
        );
      },
    },
    {
      key: "dueDate",
      label: "Due Date",
      render: (invoice) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine className="text-base text-gray-400" />
          {invoice.dueDate ? formatDate(invoice.dueDate) : "—"}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (invoice) => (
        <ActionButtons
          primaryAction={{
            label: "Download",
            onClick: async () => {
              try {
                toast.loading("Generating PDF...", { id: "download-pdf" });
                const res = await downloadMutation.mutateAsync(invoice._id);
                if (res?.downloadUrl) {
                  window.open(res.downloadUrl, "_blank");
                  toast.success("PDF generated successfully", { id: "download-pdf" });
                } else {
                  toast.error("Download URL not found in response", { id: "download-pdf" });
                }
              } catch (err) {
                console.error("PDF generation failed", err);
                toast.error("Failed to generate PDF", { id: "download-pdf" });
              }
            },
            props: {
              size: "sm",
              className: "min-w-[110px] px-5 py-2.5 rounded-xl font-semibold",
              icon: <RiDownloadLine className="text-lg" />,
            },
          }}
          secondaryActions={[
            invoice.status !== "paid" && {
              label: "Mark as Paid",
              icon: <RiCheckLine className="h-5 w-5" />,
              onClick: () => {
                statusMutation.mutate({
                  id: invoice._id,
                  status: "paid",
                });
              },
            },
            invoice.status === "pending" && {
              label: "Cancel Invoice",
              icon: <RiCloseLine className="h-5 w-5" />,
              onClick: () => {
                statusMutation.mutate({
                  id: invoice._id,
                  status: "cancelled",
                });
              },
            },
          ].filter(Boolean)}
        />
      ),
    },
  ];

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportMutation.mutateAsync({
        ...queryParams,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoices_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export failed", error);
    } finally {
      setIsExporting(false);
    }
  };

  const renderInvoiceDetail = (invoice) => {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500">Invoice Status</span>
            <span className={`px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider ${
              invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
              invoice.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
            }`}>
              {invoice.status}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500">Total Amount</span>
            <span className="text-lg font-black text-gray-900">₹{invoice.total?.toLocaleString() || 0}</span>
          </div>
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>Subtotal</span>
            <span>₹{invoice.subtotal?.toLocaleString() || 0}</span>
          </div>
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>Tax ({invoice.taxRate ?? 18}%)</span>
            <span>₹{invoice.tax?.toLocaleString() || 0}</span>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Invoice Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-gray-400 font-medium mb-1">Invoice Number</p>
              <p className="text-sm font-semibold text-gray-900 truncate">{invoice.invoiceNumber}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-gray-400 font-medium mb-1">Due Date</p>
              <p className="text-sm font-semibold text-gray-900">{invoice.dueDate ? formatDate(invoice.dueDate) : '—'}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm col-span-2">
              <p className="text-xs text-gray-400 font-medium mb-1">Reference/Description</p>
              <p className="text-sm font-semibold text-gray-700">{invoice.items?.[0]?.description || 'N/A'}</p>
            </div>
          </div>
        </div>

        {invoice.userId && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Recipient Details</h4>
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500 font-medium">Name</span>
                <span className="text-sm font-semibold text-gray-900">{invoice.userId.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500 font-medium">Email</span>
                <span className="text-sm font-semibold text-gray-900">{invoice.userId.email}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="overflow-hidden border border-gray-100 p-0 shadow-sm">
      <div
        className="
          flex items-center justify-between
          border-b border-gray-100
          p-6
        "
      >
        <div>
          <h2 className="text-lg font-bold text-gray-900">Invoices</h2>
          <p className="text-sm text-gray-500">
            {pagination.total || 0} total invoices
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            loading={isExporting}
            icon={<RiDownloadLine className="text-lg" />}
            className="rounded-xl px-4"
          >
            Export CSV
          </Button>

          <Button
            size="sm"
            onClick={onOpenInvoiceForm}
            icon={<RiFileTextLine className="text-lg" />}
            className="rounded-xl px-4"
          >
            Create Invoice
          </Button>
        </div>
      </div>

      <DataTable
        data={invoices}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search by user name, email or invoice number..."
        filters={[
          {
            key: "status",
            label: "All Status",
            options: statusOptions,
          },
          {
            key: "type",
            label: "All Types",
            options: typeOptions,
          },
        ]}
        filterValues={{
          status: params.status,
          type: params.type,
        }}
        onFilter={handleFilter}
        onExport={handleExport}
        isExporting={isExporting}
        emptyMessage="No invoices found"
        tableId="invoices"
        showDetailPanel={true}
        renderDetailPanel={renderInvoiceDetail}
        renderHeader={(invoice) => `Invoice Details - ${invoice?.invoiceNumber}`}
      />
    </Card>
  );
};

export default InvoiceList;
