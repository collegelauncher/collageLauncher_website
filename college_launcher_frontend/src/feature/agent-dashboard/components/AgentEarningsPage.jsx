"use client";

import { useState } from "react";
import { useAgentEarnings } from "../hooks/useAgent";
import Card from "@/shared/components/ui/Card";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import { RiLoader4Line, RiBarChart2Line } from "react-icons/ri";
import { formatDate } from "@/utils/helpers";

export default function AgentEarningsPage() {
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const { data, isLoading } = useAgentEarnings(
    dateRange.startDate && dateRange.endDate ? dateRange : {}
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const d = data || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Earnings</h1>
          <p className="text-sm text-gray-500 mt-1">Your earnings summary with TDS breakdown</p>
        </div>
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

      {/* Wallet */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Wallet Balance", value: `₹${(d.wallet?.balance ?? 0).toLocaleString()}`, color: "bg-primary-50 text-primary-700 border-primary-100" },
          { label: "Total Earned", value: `₹${(d.wallet?.totalEarned ?? 0).toLocaleString()}`, color: "bg-emerald-50 text-emerald-700 border-emerald-100" },
          { label: "Total Withdrawn", value: `₹${(d.wallet?.totalWithdrawn ?? 0).toLocaleString()}`, color: "bg-amber-50 text-amber-700 border-amber-100" },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl border p-5 ${s.color}`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Earnings Breakdown */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-gray-900">Earnings Breakdown</h2>
          {d.tdsSettings?.tdsEnabled && (
            <span className="text-xs bg-amber-50 text-amber-700 px-3 py-1 rounded-lg font-medium">
              TDS {d.tdsSettings.tdsPercentage}% applicable
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Gross Earnings", value: `₹${(d.earnings?.gross ?? 0).toLocaleString()}`, color: "bg-gray-50 text-gray-700" },
            { label: "TDS Deduction", value: `₹${(d.earnings?.tds ?? 0).toLocaleString()}`, color: "bg-red-50 text-red-700" },
            { label: "Net Earnings", value: `₹${(d.earnings?.net ?? 0).toLocaleString()}`, color: "bg-emerald-50 text-emerald-700" },
            { label: "Pending", value: `₹${(d.earnings?.pending ?? 0).toLocaleString()}`, color: "bg-amber-50 text-amber-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Monthly Trend */}
      {d.monthlyTrend?.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <RiBarChart2Line className="text-primary-500" />
            <h2 className="font-semibold text-gray-900">Monthly Earnings Trend</h2>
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
                {d.monthlyTrend.map((row) => (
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

      {/* Recent Payouts */}
      {d.recentPayouts?.length > 0 && (
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Payouts</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {d.recentPayouts.map((p) => (
              <div key={p._id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="text-sm font-semibold text-gray-900">₹{(p.amount ?? 0).toLocaleString()}</p>
                  <p className="text-xs text-gray-400">{formatDate(p.createdAt)}</p>
                </div>
                <StatusBadge status={p.status} size="sm" />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
