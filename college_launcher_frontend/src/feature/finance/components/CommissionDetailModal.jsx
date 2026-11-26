"use client";

import React from "react";
import Modal from "@/shared/components/common/Model";
import Button from "@/shared/components/ui/Button";
import { useCommission } from "../hooks/useCommission";
import {
  RiUserLine,
  RiFileList3Line,
  RiMoneyRupeeCircleLine,
  RiShieldCheckLine,
  RiTimeLine,
  RiLoader4Line,
  RiCloseCircleLine,
  RiCheckboxCircleLine
} from "react-icons/ri";

const CommissionDetailModal = ({
  isOpen,
  onClose,
  commissionId,
  onApprove,
  onReject,
  onPay,
  actionLoading = {}
}) => {
  const { data: commission, isLoading } = useCommission(commissionId);

  const handleApprove = () => {
    if (onApprove && commission) {
      onApprove(commission._id || commission.id);
    }
  };

  const handleReject = () => {
    if (onReject && commission) {
      onReject(commission._id || commission.id);
    }
  };

  const handlePay = () => {
    if (onPay && commission) {
      onPay(commission._id || commission.id);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      approved: "bg-blue-50 text-blue-700 border-blue-200",
      paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
      rejected: "bg-rose-50 text-rose-700 border-rose-200"
    };
    return (
      <span className={`inline-flex items-center rounded-xl px-3 py-1 text-xs font-bold capitalize border ${statusConfig[status] || "bg-gray-50 text-gray-700"}`}>
        {status}
      </span>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Commission Details" size="lg">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-3">
          <RiLoader4Line className="text-4xl text-primary-500 animate-spin" />
          <p className="text-sm font-medium text-gray-500">Fetching commission details...</p>
        </div>
      ) : commission ? (
        <div className="space-y-6">
          {/* Header Amount Card */}
          <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-yellow-50 rounded-2xl p-5 border border-amber-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-white border border-amber-200 flex items-center justify-center shadow-sm">
                <RiMoneyRupeeCircleLine className="text-2xl text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">Commission Amount</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <p className="text-3xl font-black text-gray-900 leading-none">₹{commission.amount?.toLocaleString("en-IN")}</p>
                  <p className="text-xs font-bold text-gray-500">({commission.percentage}% of fee)</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-start md:items-end gap-1">
              <span className="text-xs font-medium text-gray-500">Commission Status</span>
              {getStatusBadge(commission.status)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left side details */}
            <div className="space-y-6">
              {/* Agent Details */}
              <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-200">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                  <RiUserLine className="text-orange-500 text-lg" />
                  Agent Info
                </h3>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-medium text-gray-400">Agent Name</p>
                    <p className="text-sm font-semibold text-gray-800">{commission.agentId?.name || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-400">Agent Email</p>
                    <p className="text-sm font-semibold text-gray-800">{commission.agentId?.email || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Student Details */}
              <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-200">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                  <RiUserLine className="text-blue-500 text-lg" />
                  Student Info
                </h3>
                {commission.studentId ? (
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-medium text-gray-400">Student Name</p>
                      <p className="text-sm font-semibold text-gray-800">{commission.studentId.userId?.name || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-400">Student Email</p>
                      <p className="text-sm font-semibold text-gray-800">{commission.studentId.userId?.email || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-400">Phone</p>
                      <p className="text-sm font-semibold text-gray-800">{commission.studentId.userId?.phone || "N/A"}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No student linked.</p>
                )}
              </div>
            </div>

            {/* Right side details */}
            <div className="space-y-6">
              {/* Application Details */}
              <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-200">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                  <RiFileList3Line className="text-emerald-500 text-lg" />
                  Application Info
                </h3>
                {commission.applicationId ? (
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-medium text-gray-400">College Name</p>
                      <p className="text-sm font-semibold text-gray-800">{commission.applicationId.collegeId?.name || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-400">Course / Stream</p>
                      <p className="text-sm font-semibold text-gray-800">{commission.applicationId.course || "N/A"}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs font-medium text-gray-400">Admit Status</p>
                        <span className="inline-block mt-0.5 text-xs font-bold capitalize text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                          {commission.applicationId.status || "N/A"}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-400">Payment Status</p>
                        <span className="inline-block mt-0.5 text-xs font-bold capitalize text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                          {commission.applicationId.paymentStatus || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No application linked.</p>
                )}
              </div>

              {/* Commission Rule Details */}
              <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-200">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                  <RiShieldCheckLine className="text-indigo-500 text-lg" />
                  Rule Applied
                </h3>
                {commission.commissionRuleId ? (
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-medium text-gray-400">Rule Name</p>
                      <p className="text-sm font-semibold text-gray-800">{commission.commissionRuleId.name || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-400">Description</p>
                      <p className="text-xs text-gray-500 leading-normal">{commission.commissionRuleId.description || "No description."}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No custom rule linked.</p>
                )}
              </div>
            </div>
          </div>

          {/* Rejection / Payment remarks info */}
          {(commission.status === "rejected" || commission.status === "paid") && (
            <div className={`p-4 rounded-xl border flex gap-3 ${commission.status === "rejected" ? "bg-rose-50/50 border-rose-100 text-rose-700" : "bg-emerald-50/50 border-emerald-100 text-emerald-700"}`}>
              {commission.status === "rejected" ? (
                <>
                  <RiCloseCircleLine className="text-xl shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider">Rejection Details</p>
                    <p className="text-sm font-semibold mt-1 text-rose-950">{commission.rejectionReason || "No reason specified."}</p>
                  </div>
                </>
              ) : (
                <>
                  <RiCheckboxCircleLine className="text-xl shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider">Payment Details</p>
                    <p className="text-sm font-semibold mt-1 text-emerald-950">
                      This commission has been fully paid out to the agent.
                      {commission.paidAt && ` (Paid on: ${new Date(commission.paidAt).toLocaleDateString()})`}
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

            {commission.status === "pending" && (
              <>
                <Button
                  variant="danger"
                  onClick={handleReject}
                  loading={actionLoading.reject}
                >
                  Reject Commission
                </Button>
                <Button
                  variant="primary"
                  onClick={handleApprove}
                  loading={actionLoading.approve}
                >
                  Approve Commission
                </Button>
              </>
            )}

            {commission.status === "approved" && (
              <Button
                variant="primary"
                onClick={handlePay}
                loading={actionLoading.pay}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Mark as Paid
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="py-8 text-center text-gray-500">
          Failed to load commission details.
        </div>
      )}
    </Modal>
  );
};

export default CommissionDetailModal;
