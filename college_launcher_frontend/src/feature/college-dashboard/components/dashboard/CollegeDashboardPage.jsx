"use client";

import React from "react";
import { useCollegeDashboard, useCollegeContract } from "../../hooks/useCollegeDashboard";
import RecentNotifications from "./RecentNotifications";

const StatCard = ({ title, value, subtitle, color = "blue" }) => {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    indigo: "bg-indigo-50 text-indigo-600",
    rose: "bg-rose-50 text-rose-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center gap-3">
        <div className={`h-12 w-12 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <span className="text-xl font-bold">{value}</span>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">{title}</p>
          {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
};

const CollegeDashboardPage = () => {
  const { data: dashboardData, isLoading: isDashboardLoading } = useCollegeDashboard();
  const { data: contractData, isLoading: isContractLoading } = useCollegeContract();

  const college = dashboardData?.college;
  const stats = dashboardData?.stats;
  const contract = contractData?.contract || contractData?.data || contractData;

  if (isDashboardLoading || isContractLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            College Dashboard
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage your college profile, courses, and applications
          </p>
        </div>
        {college && (
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">{college.name}</p>
            <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-bold uppercase bg-emerald-50 text-emerald-600 border border-emerald-200">
              {college.status}
            </span>
          </div>
        )}
      </div>

      {stats && (
        <>
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Applications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Applications"
                value={stats.applications?.total ?? 0}
                color="blue"
              />
              <StatCard
                title="Pending"
                value={stats.applications?.pending ?? 0}
                color="indigo"
              />
              <StatCard
                title="Approved"
                value={stats.applications?.approved ?? 0}
                color="emerald"
              />
              <StatCard
                title="This Month"
                value={stats.applications?.thisMonth ?? 0}
                color="rose"
              />
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Leads</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Leads"
                value={stats.leads?.total ?? 0}
                color="blue"
              />
              <StatCard
                title="Converted"
                value={stats.leads?.converted ?? 0}
                color="emerald"
              />
              <StatCard
                title="Conversion Rate"
                value={`${stats.leads?.conversionRate ?? 0}%`}
                color="indigo"
              />
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Invoices</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Invoices"
                value={stats.invoices?.total ?? 0}
                color="rose"
              />
              <StatCard
                title="Pending Amount"
                value={`₹${stats.invoices?.pendingAmount ?? 0}`}
                color="blue"
              />
            </div>
          </div>
        </>
      )}

      {contract && (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Contract Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Contract Status</label>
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
          </div>
        </div>
      )}

       {!stats && !contract && (
         <div className="text-center py-12">
           <p className="text-gray-500">No dashboard data available</p>
         </div>
       )}

       {/* Recent Notifications Section */}
       <RecentNotifications />
     </div>
   );
 };

export default CollegeDashboardPage;