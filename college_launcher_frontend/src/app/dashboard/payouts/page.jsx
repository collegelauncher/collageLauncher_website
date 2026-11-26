"use client";

import React from "react";
import PayoutList from "@/feature/finance/components/PayoutList";
import PayoutStats from "@/feature/finance/components/PayoutStats";

const PayoutsPage = () => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Payout Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">View and manage agent payout requests.</p>
        </div>
      </div>

      <PayoutStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <PayoutList />
      </div>
    </div>
  );
};

export default PayoutsPage;