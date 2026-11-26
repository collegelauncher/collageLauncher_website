"use client";

import React from "react";
import { useAgentStats } from "../hooks/useAgent";
import Card from "@/shared/components/ui/Card";
import { RiUserLine, RiMoneyRupeeCircleLine, RiCheckLine, RiTimeLine } from "react-icons/ri";

const AgentStats = () => {
  const { data: stats, isLoading } = useAgentStats();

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
    { label: "Total Agents", value: stats?.total || 0, icon: RiUserLine, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Active", value: stats?.active || 0, icon: RiCheckLine, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Total Earnings", value: `₹${(stats?.totalEarnings || 0).toLocaleString()}`, icon: RiMoneyRupeeCircleLine, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Pending Payouts", value: `₹${(stats?.pendingCommission || 0).toLocaleString()}`, icon: RiTimeLine, color: "text-amber-600", bg: "bg-amber-50" }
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

export default AgentStats;