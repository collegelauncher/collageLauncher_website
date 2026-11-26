"use client";

import { useState } from "react";
import { useAgentPerformance } from "../hooks/useAgent";
import Card from "@/shared/components/ui/Card";
import { RiLoader4Line, RiBarChart2Line } from "react-icons/ri";

const MetricCard = ({ label, value, sub, color = "gray" }) => {
  const colors = {
    primary: "text-primary-600 bg-primary-50",
    green: "text-emerald-600 bg-emerald-50",
    amber: "text-amber-600 bg-amber-50",
    blue: "text-blue-600 bg-blue-50",
    red: "text-red-600 bg-red-50",
    gray: "text-gray-700 bg-gray-50",
  };
  return (
    <div className={`rounded-xl p-4 ${colors[color]}`}>
      <p className="text-2xl font-bold">{value ?? "—"}</p>
      <p className="text-sm font-medium mt-0.5">{label}</p>
      {sub && <p className="text-xs opacity-70 mt-0.5">{sub}</p>}
    </div>
  );
};

export default function AgentPerformancePage() {
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const { data, isLoading } = useAgentPerformance(
    dateRange.startDate && dateRange.endDate ? dateRange : {}
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const perf = data || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Performance</h1>
          <p className="text-sm text-gray-500 mt-1">Track your key metrics over time</p>
        </div>

        {/* Date Range Filter */}
        <div className="flex items-center gap-3">
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">From</label>
            <input
              type="date"
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10"
              value={dateRange.startDate}
              onChange={(e) => setDateRange((p) => ({ ...p, startDate: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">To</label>
            <input
              type="date"
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10"
              value={dateRange.endDate}
              onChange={(e) => setDateRange((p) => ({ ...p, endDate: e.target.value }))}
            />
          </div>
          {(dateRange.startDate || dateRange.endDate) && (
            <button
              onClick={() => setDateRange({ startDate: "", endDate: "" })}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium mt-5"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Students */}
      <Card>
        <h2 className="font-semibold text-gray-900 mb-4">Students Referred</h2>
        <MetricCard label="Total Referred" value={perf.students?.referred} color="primary" />
      </Card>

      {/* Leads */}
      <Card>
        <h2 className="font-semibold text-gray-900 mb-4">Leads</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <MetricCard label="Total" value={perf.leads?.total} color="primary" />
          <MetricCard label="New" value={perf.leads?.new} color="blue" />
          <MetricCard label="Contacted" value={perf.leads?.contacted} color="amber" />
          <MetricCard label="Qualified" value={perf.leads?.qualified} color="gray" />
          <MetricCard label="Converted" value={perf.leads?.converted} color="green" />
          <MetricCard
            label="Conversion"
            value={`${perf.leads?.conversionRate ?? 0}%`}
            color="gray"
          />
        </div>
      </Card>

      {/* Applications & Commissions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Card>
          <h2 className="font-semibold text-gray-900 mb-4">Applications</h2>
          <div className="grid grid-cols-3 gap-3">
            <MetricCard label="Total" value={perf.applications?.total} color="primary" />
            <MetricCard label="Approved" value={perf.applications?.approved} color="green" />
            <MetricCard
              label="Conversion"
              value={`${perf.applications?.conversionRate ?? 0}%`}
              color="blue"
            />
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold text-gray-900 mb-4">Commissions</h2>
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              label="Pending"
              value={`₹${(perf.commissions?.pending?.amount ?? 0).toLocaleString()}`}
              sub={`${perf.commissions?.pending?.count ?? 0} records`}
              color="amber"
            />
            <MetricCard
              label="Total Earned"
              value={`₹${(perf.commissions?.totalEarned ?? 0).toLocaleString()}`}
              color="green"
            />
          </div>
        </Card>
      </div>

      {/* Monthly Trend */}
      {perf.monthlyTrend?.students?.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <RiBarChart2Line className="text-primary-500" />
            <h2 className="font-semibold text-gray-900">Monthly Trend — Students</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Month</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Students Referred</th>
                </tr>
              </thead>
              <tbody>
                {perf.monthlyTrend.students.map((row) => (
                  <tr key={row._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900">{row._id}</td>
                    <td className="px-6 py-3 text-gray-600">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {perf.monthlyTrend?.earnings?.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <RiBarChart2Line className="text-primary-500" />
            <h2 className="font-semibold text-gray-900">Monthly Trend — Earnings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Month</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Amount</th>
                  <th className="text-left px-6 py-3 font-medium text-gray-500">Commissions</th>
                </tr>
              </thead>
              <tbody>
                {perf.monthlyTrend.earnings.map((row) => (
                  <tr key={row._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900">{row._id}</td>
                    <td className="px-6 py-3 text-emerald-600 font-medium">₹{row.amount?.toLocaleString()}</td>
                    <td className="px-6 py-3 text-gray-600">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
