"use client";

import React from "react";

export const StatusBadge = ({ status = "pending", className = "" }) => {
  const normalized = status.toLowerCase();
  
  const styles = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-rose-50 text-rose-700 border-rose-200",
    failed: "bg-rose-50 text-rose-700 border-rose-200",
    cancelled: "bg-gray-50 text-gray-600 border-gray-200",
    new: "bg-blue-50 text-blue-700 border-blue-200",
    converted: "bg-violet-50 text-violet-700 border-violet-200",
    paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    unpaid: "bg-rose-50 text-rose-700 border-rose-200",
    overdue: "bg-rose-50 text-rose-700 border-rose-200",
  };

  const currentStyle = styles[normalized] || "bg-gray-50 text-gray-700 border-gray-200";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${currentStyle} ${className}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default StatusBadge;
