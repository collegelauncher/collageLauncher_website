"use client";

import React from "react";
import { useCommissionStats } from "../hooks/useCommission";
import Card from "@/shared/components/ui/Card";
import { RiMoneyRupeeCircleLine, RiCheckLine, RiTimeLine, RiCloseLine } from "react-icons/ri";

const CommissionStats = () => {
  const { data: stats, isLoading } = useCommissionStats();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="p-5">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-8 bg-gray-200 rounded w-1/2" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  const statItems = [
    { label: "Total Commissions", value: stats?.total || 0, icon: RiMoneyRupeeCircleLine, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Pending", value: stats?.pending || 0, icon: RiTimeLine, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Approved", value: stats?.approved || 0, icon: RiCheckLine, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Total Amount", value: `₹${(stats?.totalAmount || 0).toLocaleString()}`, icon: RiMoneyRupeeCircleLine, color: "text-indigo-600", bg: "bg-indigo-50" }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {statItems.map((item, index) => (
        <Card key={index} className="p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${item.bg} border border-gray-100`}>
              <item.icon className={`text-lg ${item.color}`} />
            </div>
            <div>
              <p className="text-lg font-black text-gray-900">{item.value}</p>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{item.label}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default CommissionStats;