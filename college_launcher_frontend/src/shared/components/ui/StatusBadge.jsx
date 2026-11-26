import React from "react";

const StatusBadge = ({ status, isActive, size = "md" }) => {
  const getConfig = () => {
    if (status === 'blocked') {
      return {
        bg: "bg-rose-50",
        text: "text-rose-600",
        border: "border-rose-200",
        dotColor: "bg-rose-500",
        label: "Blocked"
      };
    }
    if (status === 'rejected') {
      return {
        bg: "bg-gray-100",
        text: "text-gray-600",
        border: "border-gray-200",
        dotColor: "bg-gray-500",
        label: "Rejected"
      };
    }
    if (status === 'suspended') {
      return {
        bg: "bg-amber-50",
        text: "text-amber-600",
        border: "border-amber-200",
        dotColor: "bg-amber-500",
        label: "Suspended"
      };
    }
    if (status === 'pending') {
      return {
        bg: "bg-blue-50",
        text: "text-blue-600",
        border: "border-blue-200",
        dotColor: "bg-blue-500",
        label: "Pending"
      };
    }
    if (status === 'approved' || isActive === true) {
      return {
        bg: "bg-emerald-50",
        text: "text-emerald-600",
        border: "border-emerald-200",
        dotColor: "bg-emerald-500",
        label: "Approved"
      };
    }
    if (isActive === false || status === 'inactive') {
      return {
        bg: "bg-gray-100",
        text: "text-gray-500",
        border: "border-gray-200",
        dotColor: "bg-gray-400",
        label: "Inactive"
      };
    }
    return {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "border-emerald-200",
      dotColor: "bg-emerald-500",
      label: "Active"
    };
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-sm",
    lg: "px-3 py-1.5 text-base"
  };

  const config = getConfig();

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg font-semibold uppercase tracking-wider border ${config.bg} ${config.text} ${config.border} ${sizeClasses[size]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor} ${status === 'approved' || isActive === true ? 'animate-pulse' : ''}`} />
      {config.label}
    </span>
  );
};

export default StatusBadge;
