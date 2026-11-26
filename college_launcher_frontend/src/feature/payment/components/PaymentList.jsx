"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";

import {
  usePayments,
  useUpdatePaymentStatus,
  useExportPayments,
  useProcessRefund,
} from "../hooks/usePayment";

import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";

import {
  RiMoneyRupeeCircleLine,
  RiCalendarLine,
  RiRefreshLine,
  RiCheckLine,
  RiCloseLine,
} from "react-icons/ri";

const PaymentList = () => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange,
  } = useTableParams({ limit: 10 });

  const [isExporting, setIsExporting] = useState(false);
  const { data, isLoading } = usePayments(queryParams);

  const statusMutation = useUpdatePaymentStatus();
  const exportMutation = useExportPayments();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ paymentId: "", amount: "", reason: "" });
  const [selectedPayment, setSelectedPayment] = useState(null);
  const processRefundMutation = useProcessRefund();

  const RefundModal = () => {
    const handleSubmit = () => {
      if (!form.paymentId || !form.amount || !form.reason) {
        toast.error("Please fill in all fields");
        return;
      }
      if (parseFloat(form.amount) <= 0) {
        toast.error("Refund amount must be greater than zero");
        return;
      }
      processRefundMutation.mutate(
        { paymentId: form.paymentId, amount: parseFloat(form.amount), reason: form.reason },
        {
          onSuccess: () => {
            setModalOpen(false);
            setForm({ paymentId: "", amount: "", reason: "" });
            toast.success("Refund processed successfully");
          },
          onError: (error) => {
            console.error("Refund failed", error);
            toast.error("Failed to process refund");
          },
        }
      );
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Process Refund</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Payment ID *</label>
              <input
                type="text"
                placeholder="MongoDB Payment ID"
                value={form.paymentId}
                onChange={(e) => setForm({ ...form, paymentId: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                readOnly
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Refund Amount *</label>
              <input
                type="number"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Reason *</label>
              <textarea
                rows={2}
                placeholder="Reason for refund..."
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              loading={processRefundMutation.isPending}
            >
              Process Refund
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const payments = data?.data || [];
  const pagination = data?.pagination || {};

  const statusOptions = [
    { value: "", label: "All Status" },
    { value: "pending", label: "Pending" },
    { value: "success", label: "Success" },
    { value: "failed", label: "Failed" },
    { value: "refunded", label: "Refunded" },
  ];

  const typeOptions = [
    { value: "", label: "All Types" },
    { value: "application_fee", label: "Application Fee" },
    { value: "admission_fee", label: "Admission Fee" },
    { value: "counseling_fee", label: "Counseling Fee" },
    { value: "listing_fee", label: "Listing Fee" },
    { value: "commission", label: "Commission" },
    { value: "refund", label: "Refund" },
  ];

  const gatewayOptions = [
    { value: "", label: "All Gateways" },
    { value: "razorpay", label: "Razorpay" },
    { value: "manual", label: "Manual" },
  ];

  const columns = [
    {
      key: "paymentId",
      label: "Payment ID",
      render: (payment) => (
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {payment.paymentId}
          </p>
          <p className="text-xs text-gray-500">
            {payment.razorpayPaymentId}
          </p>
        </div>
      ),
    },
    {
      key: "user",
      label: "User",
      render: (payment) => (
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {payment.userId?.name}
          </p>
          <p className="text-xs text-gray-500">
            {payment.userId?.email}
          </p>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (payment) => (
        <div className="flex items-center gap-2">
          <div
            className="
              flex h-9 w-9 items-center
              justify-center rounded-xl
              bg-emerald-50 text-emerald-600
            "
          >
            <RiMoneyRupeeCircleLine className="text-xl" />
          </div>
          <p className="text-sm font-semibold text-gray-900">
            ₹{(payment.amount ?? 0).toLocaleString()}
          </p>
        </div>
      ),
    },
    {
      key: "paymentType",
      label: "Type",
      render: (payment) => (
        <span
          className="
            rounded-xl bg-gray-100
            px-3 py-1 text-xs
            font-medium text-gray-600
          "
        >
          {payment.paymentType || "N/A"}
        </span>
      ),
    },
    {
      key: "gateway",
      label: "Gateway",
      render: (payment) => (
        <span className="text-sm font-medium text-gray-600">
          {payment.gateway || "N/A"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (payment) => {
        const statusConfig = {
          success: "bg-emerald-50 text-emerald-600",
          pending: "bg-amber-50 text-amber-600",
          failed: "bg-rose-50 text-rose-600",
          refunded: "bg-gray-100 text-gray-500",
        };

        return (
          <span
            className={`
              inline-flex items-center
              rounded-xl px-3 py-1
              text-xs font-semibold capitalize
              ${statusConfig[payment.status] || statusConfig.pending}
            `}
          >
            {payment.status}
          </span>
        );
      },
    },
    {
      key: "paidAt",
      label: "Paid At",
      render: (payment) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine className="text-base text-gray-400" />
          {payment.paidAt ? formatDate(payment.paidAt) : "—"}
        </div>
      ),
    },
    {
      key: "refund",
      label: "Refund",
      render: (payment) => {
        if (!payment.refundAmount) {
          return (
            <span className="text-xs text-gray-400">
              —
            </span>
          );
        }

        return (
          <div>
            <p className="text-sm font-semibold text-rose-600">
              ₹{(payment.refundAmount ?? 0).toLocaleString()}
            </p>
            {payment.refundedAt && (
              <p className="text-xs text-gray-400">
                {formatDate(payment.refundedAt)}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (payment) => (
        <ActionButtons
          primaryAction={{
            label: "View",
            onClick: () => {
              setSelectedPayment(payment);
            },
            props: {
              size: "sm",
              className: "min-w-[95px] px-5 py-2.5 rounded-xl font-semibold",
            },
          }}
          secondaryActions={[
            payment.status !== "success" && {
              label: "Mark Success",
              icon: <RiCheckLine className="h-5 w-5" />,
              onClick: () => {
                statusMutation.mutate({
                  id: payment._id,
                  status: "success",
                });
              },
            },
            payment.status !== "failed" && {
              label: "Mark Failed",
              icon: <RiCloseLine className="h-5 w-5" />,
              onClick: () => {
                statusMutation.mutate({
                  id: payment._id,
                  status: "failed",
                });
              },
            },
            payment.status === "success" && payment.amount > (payment.refundAmount || 0) && {
              label: "Process Refund",
              icon: <RiRefreshLine className="h-5 w-5" />,
              onClick: () => {
                setForm({
                  paymentId: payment._id,
                  amount: payment.amount - (payment.refundAmount || 0),
                  reason: "",
                });
                setModalOpen(true);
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
        ...params,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `payments_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export failed", error);
    } finally {
      setIsExporting(false);
    }
  };

  const renderPaymentDetail = (payment) => {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500">Payment Status</span>
            <span className={`px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider ${
              payment.status === 'success' ? 'bg-emerald-50 text-emerald-600' :
              payment.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
            }`}>
              {payment.status}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500">Amount Paid</span>
            <span className="text-lg font-black text-gray-900">₹{(payment.amount ?? 0).toLocaleString()}</span>
          </div>
          {(payment.refundAmount ?? 0) > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold uppercase tracking-wider text-rose-500">Amount Refunded</span>
              <span className="text-lg font-bold text-rose-600">₹{payment.refundAmount.toLocaleString()}</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Transaction Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-gray-400 font-medium mb-1">Payment ID</p>
              <p className="text-sm font-semibold text-gray-900 truncate" title={payment.paymentId}>{payment.paymentId}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-gray-400 font-medium mb-1">Razorpay ID</p>
              <p className="text-sm font-semibold text-gray-900 truncate" title={payment.razorpayPaymentId}>{payment.razorpayPaymentId || '—'}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm col-span-2">
              <p className="text-xs text-gray-400 font-medium mb-1">Payment Type</p>
              <p className="text-sm font-semibold text-gray-700 capitalize">{payment.paymentType?.replace('_', ' ') || 'N/A'}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-gray-400 font-medium mb-1">Payment Gateway</p>
              <p className="text-sm font-semibold text-gray-700 capitalize">{payment.gateway || 'Manual'}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-gray-400 font-medium mb-1">Payment Date</p>
              <p className="text-sm font-semibold text-gray-700">{payment.paidAt ? formatDate(payment.paidAt) : '—'}</p>
            </div>
          </div>
        </div>

        {payment.userId && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">User Information</h4>
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500 font-medium">Name</span>
                <span className="text-sm font-semibold text-gray-900">{payment.userId.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500 font-medium">Email</span>
                <span className="text-sm font-semibold text-gray-900">{payment.userId.email}</span>
              </div>
              {payment.userId.phone && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 font-medium">Phone</span>
                  <span className="text-sm font-semibold text-gray-900">{payment.userId.phone}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <DataTable
        data={payments}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search by user name, email or payment ID..."
        filters={[
          {
            key: "status",
            label: "All Status",
            options: statusOptions,
          },
          {
            key: "paymentType",
            label: "All Types",
            options: typeOptions,
          },
          {
            key: "gateway",
            label: "All Gateways",
            options: gatewayOptions,
          },
        ]}
        filterValues={{
          status: params.status,
          paymentType: params.paymentType,
          gateway: params.gateway,
        }}
        onFilter={handleFilter}
        onExport={handleExport}
        isExporting={isExporting}
        emptyMessage="No payments found"
        tableId="payments"
        showDetailPanel={true}
        renderDetailPanel={renderPaymentDetail}
        renderHeader={(payment) => `Payment Details - ${payment?.paymentId}`}
        selectedRow={selectedPayment}
        onSelectRow={setSelectedPayment}
      />

      {modalOpen && <RefundModal />}
    </>
  );
};

export default PaymentList;
