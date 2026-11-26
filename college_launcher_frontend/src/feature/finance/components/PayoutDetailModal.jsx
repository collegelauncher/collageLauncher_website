"use client";

import React from "react";
import Modal from "@/shared/components/common/Model";
import Button from "@/shared/components/ui/Button";
import { usePayout } from "../hooks/usePayout";
import {
  RiBankCardLine,
  RiQrCodeLine,
  RiMoneyRupeeCircleLine,
  RiUserLine,
  RiTimeLine,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiLoader4Line
} from "react-icons/ri";

const PayoutDetailModal = ({
  isOpen,
  onClose,
  payoutId,
  onApprove,
  onReject,
  onProcess,
  actionLoading = {}
}) => {
  const { data: payout, isLoading } = usePayout(payoutId);

  const handleApprove = () => {
    if (onApprove && payout) {
      onApprove(payout._id || payout.id);
    }
  };

  const handleReject = () => {
    if (onReject && payout) {
      onReject(payout._id || payout.id);
    }
  };

  const handleProcess = () => {
    if (onProcess && payout) {
      onProcess(payout._id || payout.id);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      approved: "bg-blue-50 text-blue-700 border-blue-200",
      rejected: "bg-rose-50 text-rose-700 border-rose-200",
      processed: "bg-emerald-50 text-emerald-700 border-emerald-200"
    };
    return (
      <span className={`inline-flex items-center rounded-xl px-3 py-1 text-xs font-bold capitalize border ${statusConfig[status] || "bg-gray-50 text-gray-700"}`}>
        {status}
      </span>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Payout Details" size="lg">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-3">
          <RiLoader4Line className="text-4xl text-primary-500 animate-spin" />
          <p className="text-sm font-medium text-gray-500">Fetching payout credentials...</p>
        </div>
      ) : payout ? (
        <div className="space-y-6">
          {/* Main Info Header */}
          <div className="bg-gradient-to-r from-violet-50 via-indigo-50 to-blue-50 rounded-2xl p-5 border border-indigo-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-white border border-indigo-200 flex items-center justify-center shadow-sm">
                <RiMoneyRupeeCircleLine className="text-2xl text-violet-600" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">Requested Amount</p>
                <p className="text-3xl font-black text-gray-900 leading-none mt-1">₹{payout.amount?.toLocaleString("en-IN")}</p>
              </div>
            </div>
            <div className="flex flex-col items-start md:items-end gap-1">
              <span className="text-xs font-medium text-gray-500">Current Status</span>
              {getStatusBadge(payout.status)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Agent Info Card */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4 shadow-sm hover:shadow-md transition-shadow duration-200">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                <RiUserLine className="text-violet-500 text-lg" />
                Agent Details
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-gray-400">Name</p>
                  <p className="text-sm font-semibold text-gray-800">{payout.userId?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400">Email Address</p>
                  <p className="text-sm font-semibold text-gray-800">{payout.userId?.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400">Request Date</p>
                  <p className="text-sm font-semibold text-gray-800">
                    {payout.createdAt ? new Date(payout.createdAt).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    }) : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Transfer Credentials */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4 shadow-sm hover:shadow-md transition-shadow duration-200">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                <RiBankCardLine className="text-violet-500 text-lg" />
                Bank / UPI Credentials
              </h3>

              {payout.bankDetails && payout.bankDetails.accountNumber ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs font-medium text-gray-400">Account Holder</p>
                      <p className="text-sm font-semibold text-gray-800">{payout.bankDetails.accountName || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-400">Bank Name</p>
                      <p className="text-sm font-semibold text-gray-800">{payout.bankDetails.bankName || "N/A"}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-400">Account Number</p>
                    <p className="text-sm font-mono font-bold text-gray-800 bg-gray-50 px-2 py-1 rounded border border-gray-100 inline-block tracking-wider">
                      {payout.bankDetails.accountNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-400">IFSC Code</p>
                    <p className="text-sm font-mono font-bold text-gray-800 bg-gray-50 px-2 py-1 rounded border border-gray-100 inline-block">
                      {payout.bankDetails.ifsc}
                    </p>
                  </div>
                </div>
              ) : payout.upiId ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-gray-400 flex items-center gap-1">
                      <RiQrCodeLine /> UPI ID
                    </p>
                    <p className="text-sm font-mono font-bold text-gray-800 bg-violet-50/50 text-violet-700 px-3 py-1.5 rounded-xl border border-violet-100 inline-block tracking-wide mt-1">
                      {payout.upiId}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center text-sm text-gray-400 font-medium">
                  No Bank or UPI details provided.
                </div>
              )}
            </div>
          </div>

          {/* Workflow Status Info */}
          {(payout.status === "rejected" || payout.status === "processed") && (
            <div className={`p-4 rounded-xl border flex gap-3 ${payout.status === "rejected" ? "bg-rose-50/50 border-rose-100 text-rose-700" : "bg-emerald-50/50 border-emerald-100 text-emerald-700"}`}>
              {payout.status === "rejected" ? (
                <>
                  <RiCloseCircleLine className="text-xl shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider">Rejection Details</p>
                    <p className="text-sm font-semibold mt-1 text-rose-950">{payout.rejectionReason || "No reason specified."}</p>
                  </div>
                </>
              ) : (
                <>
                  <RiCheckboxCircleLine className="text-xl shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider">Processing Details</p>
                    <p className="text-sm font-semibold mt-1 text-emerald-950">
                      This withdrawal has been fully processed and paid.
                      {payout.processedAt && ` (Processed on: ${new Date(payout.processedAt).toLocaleDateString()})`}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Action Footer */}
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>

            {payout.status === "pending" && (
              <>
                <Button
                  variant="danger"
                  onClick={handleReject}
                  loading={actionLoading.reject}
                >
                  Reject Payout
                </Button>
                <Button
                  variant="primary"
                  onClick={handleApprove}
                  loading={actionLoading.approve}
                >
                  Approve Payout
                </Button>
              </>
            )}

            {payout.status === "approved" && (
              <Button
                variant="primary"
                onClick={handleProcess}
                loading={actionLoading.process}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Mark Processed
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="py-8 text-center text-gray-500">
          Failed to load payout details.
        </div>
      )}
    </Modal>
  );
};

export default PayoutDetailModal;
