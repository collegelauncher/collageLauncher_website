"use client";

import React, { useMemo } from "react";
import {
  RiGroupLine,
  RiMoneyDollarCircleLine,
  RiFileList3Line,
  RiBarChartGroupedLine,
  RiUserStarLine,
  RiCheckboxCircleLine,
  RiFireLine,
  RiArrowUpLine,
  RiArrowDownLine
} from "react-icons/ri";

const StatsGrid = ({ summary }) => {
  const stats = useMemo(() => {
    if (!summary) return [];
    
    return [
      {
        title: "Total Leads",
        value: summary.totalLeads ?? 0,
        change: summary.newLeadsThisMonth ?? 0,
        trend: (summary.newLeadsThisMonth ?? 0) > 0 ? 'up' : 'neutral',
        icon: RiGroupLine,
        color: "blue",
        gradient: "from-blue-500 to-blue-600",
        bgGradient: "from-blue-50 to-blue-100/50"
      },
      {
        title: "Qualified Leads",
        value: summary.qualifiedLeads ?? 0,
        change: 0,
        trend: 'neutral',
        icon: RiUserStarLine,
        color: "indigo",
        gradient: "from-indigo-500 to-indigo-600",
        bgGradient: "from-indigo-50 to-indigo-100/50"
      },
      {
        title: "Hot Leads",
        value: summary.hotLeads ?? 0,
        change: 0,
        trend: 'neutral',
        icon: RiFireLine,
        color: "orange",
        gradient: "from-orange-500 to-orange-600",
        bgGradient: "from-orange-50 to-orange-100/50"
      },
      {
        title: "Applications",
        value: summary.totalApplications ?? 0,
        change: summary.newApplicationsThisMonth ?? 0,
        trend: (summary.newApplicationsThisMonth ?? 0) > 0 ? 'up' : 'neutral',
        icon: RiFileList3Line,
        color: "purple",
        gradient: "from-purple-500 to-purple-600",
        bgGradient: "from-purple-50 to-purple-100/50"
      },
      {
        title: "Admissions",
        value: summary.totalAdmissions ?? 0,
        change: 0,
        trend: 'neutral',
        icon: RiCheckboxCircleLine,
        color: "emerald",
        gradient: "from-emerald-500 to-emerald-600",
        bgGradient: "from-emerald-50 to-emerald-100/50"
      },
      {
        title: "Conversion Rate",
        value: `${summary.totalLeads ? Math.round(((summary.totalAdmissions || 0) / summary.totalLeads) * 100) : 0}%`,
        change: 0,
        trend: 'neutral',
        icon: RiBarChartGroupedLine,
        color: "amber",
        gradient: "from-amber-500 to-amber-600",
        bgGradient: "from-amber-50 to-amber-100/50"
      },
    ];
  }, [summary]);

  if (!summary) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="
            group bg-white rounded-xl border border-gray-200 p-5
            hover:shadow-lg hover:shadow-gray-100/50 hover:border-gray-300
            transition-all duration-200 cursor-default
          "
        >
          {/* Icon + Trend */}
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.bgGradient}`}>
              <stat.icon className={`text-xl bg-clip-text text-transparent bg-gradient-to-r ${stat.gradient}`} />
            </div>
            {stat.change !== 0 && (
              <div className={`
                flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded-full
                ${stat.trend === 'up'
                  ? 'bg-green-50 text-green-600'
                  : stat.trend === 'down'
                    ? 'bg-red-50 text-red-600'
                    : 'bg-gray-50 text-gray-500'
                }
              `}>
                {stat.trend === 'up' ? <RiArrowUpLine className="text-sm" /> : stat.trend === 'down' ? <RiArrowDownLine className="text-sm" /> : null}
                {Math.abs(stat.change)}%
              </div>
            )}
          </div>

          {/* Title + Value */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
              {stat.title}
            </p>
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
              {stat.value}
            </h3>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsGrid;
