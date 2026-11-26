import React from "react";

const RoleBadge = ({ role, size = "md" }) => {
  const roleConfig = {
    student: { 
      bg: "bg-blue-50", 
      text: "text-blue-600", 
      border: "border-blue-100",
      icon: "👤"
    },
    college: { 
      bg: "bg-purple-50", 
      text: "text-purple-600", 
      border: "border-purple-100",
      icon: "🏫"
    },
    agent: { 
      bg: "bg-orange-50", 
      text: "text-orange-600", 
      border: "border-orange-100",
      icon: "🤝"
    },
    counselor: { 
      bg: "bg-indigo-50", 
      text: "text-indigo-600", 
      border: "border-indigo-100",
      icon: "🎓"
    },
    finance: { 
      bg: "bg-emerald-50", 
      text: "text-emerald-600", 
      border: "border-emerald-100",
      icon: "💰"
    },
    admin: { 
      bg: "bg-slate-100", 
      text: "text-slate-700", 
      border: "border-slate-200",
      icon: "⚙️"
    },
    super_admin: { 
      bg: "bg-rose-50", 
      text: "text-rose-600", 
      border: "border-rose-100",
      icon: "👑"
    }
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-sm",
    lg: "px-3 py-1.5 text-base"
  };

  const config = roleConfig[role] || { 
    bg: "bg-gray-50", 
    text: "text-gray-500", 
    border: "border-gray-100",
    icon: "?"
  };

  const roleName = role?.replace('_', ' ');

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg font-semibold uppercase tracking-wider border ${config.bg} ${config.text} ${config.border} ${sizeClasses[size]}`}>
      <span className="text-xs">{config.icon}</span>
      {roleName}
    </span>
  );
};

export default RoleBadge;
