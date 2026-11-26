"use client";

import React from "react";
import { RiFileTextLine } from "react-icons/ri";
import { useCollegeContract } from "../../hooks/useCollegeDashboard";

const CollegeContractPage = () => {
  const { data: contractData, isLoading } = useCollegeContract();

  const contract = contractData?.contract || contractData?.data || contractData;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-64 mb-6" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Contract
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            View your college contract details
          </p>
        </div>
      </div>

      {contract ? (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Contract Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Status</label>
              <p className="text-gray-900 font-semibold">{contract.status || "N/A"}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Start Date</label>
              <p className="text-gray-900 font-semibold">{contract.startDate || "N/A"}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">End Date</label>
              <p className="text-gray-900 font-semibold">{contract.endDate || "N/A"}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Commission Rate</label>
              <p className="text-gray-900 font-semibold">{contract.commissionRate ? `${contract.commissionRate}%` : "N/A"}</p>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Terms</label>
              <p className="text-gray-900 font-semibold">{contract.terms || "N/A"}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <RiFileTextLine className="text-4xl text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No contract data available</p>
        </div>
      )}
    </div>
  );
};

export default CollegeContractPage;