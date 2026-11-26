"use client";

import React from "react";
import PaymentList from "@/feature/payment/components/PaymentList";
import PaymentStats from "@/feature/payment/components/PaymentStats";

const PaymentsPage = () => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Payment Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">View and manage all payments.</p>
        </div>
      </div>

      <PaymentStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <PaymentList />
      </div>
    </div>
  );
};

export default PaymentsPage;