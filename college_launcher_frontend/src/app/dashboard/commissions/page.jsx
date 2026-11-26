"use client";

import React from "react";
import CommissionList from "@/feature/finance/components/CommissionList";
import CommissionStats from "@/feature/finance/components/CommissionStats";

const CommissionsPage = () => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Commission Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">View and manage agent commissions.</p>
        </div>
      </div>

      <CommissionStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <CommissionList />
      </div>
    </div>
  );
};

export default CommissionsPage;