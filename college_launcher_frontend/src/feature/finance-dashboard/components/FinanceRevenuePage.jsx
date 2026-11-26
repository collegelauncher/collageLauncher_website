"use client";

import { useState } from "react";
import { useFinanceRevenue, useExportRevenue } from "../hooks/useFinance";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiDownload2Line, RiArrowUpLine, RiLoader4Line } from "react-icons/ri";

export default function FinanceRevenuePage() {
  const today = new Date();
  const startOfYear = `${today.getFullYear()}-01-01`;
  const todayStr = today.toISOString().split("T")[0];

  const [dateRange, setDateRange] = useState({
    startDate: startOfYear,
    endDate: todayStr,
  });

  const { data, isLoading } = useFinanceRevenue(dateRange);
  const exportRevenue = useExportRevenue();

  const handleExport = () => {
    exportRevenue.mutate(dateRange, {
      onSuccess: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "revenue-report.csv";
        a.click();
        URL.revokeObjectURL(url);
      },
    });
  };

  const rev    = data?.data?.revenue      || {};
  const byType = data?.data?.byPaymentType || {};
  const trend  = data?.data?.monthlyTrend  || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Revenue Report</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gross revenue, expenses and net earnings
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 font-medium">From</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) =>
                setDateRange({ ...dateRange, startDate: e.target.value })
              }
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 font-medium">To</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) =>
                setDateRange({ ...dateRange, endDate: e.target.value })
              }
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            loading={exportRevenue.isPending}
          >
            <RiDownload2Line /> Export
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
        </div>
      ) : (
        <>
          {/* Revenue Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
            {[
              { label: "Gross Revenue",         value: rev.gross,                color: "bg-emerald-50 text-emerald-700" },
              { label: "Commission Expense",     value: rev.commissionExpense,    color: "bg-amber-50 text-amber-700" },
              { label: "Payout Expense",         value: rev.payoutExpense,        color: "bg-orange-50 text-orange-700" },
              { label: "Net Revenue",            value: rev.net,                  color: "bg-primary-50 text-primary-700" },
              { label: "Avg Transaction",        value: rev.averageTransaction,   color: "bg-blue-50 text-blue-700" },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
                <p className="text-xl font-bold">₹{(s.value ?? 0).toLocaleString()}</p>
                <p className="text-sm font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* By Payment Type */}
            <Card padding={false}>
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Revenue by Type</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {Object.entries(byType).length === 0 ? (
                  <p className="text-sm text-gray-400 px-6 py-8 text-center">No data</p>
                ) : (
                  Object.entries(byType).map(([key, val]) => (
                    <div
                      key={key}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 capitalize">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </p>
                        <p className="text-xs text-gray-400">{val.count ?? 0} transactions</p>
                      </div>
                      <p className="text-sm font-semibold text-emerald-600">
                        ₹{(val.amount ?? 0).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Monthly Trend */}
            <Card padding={false}>
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Monthly Trend</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {trend.length === 0 ? (
                  <p className="text-sm text-gray-400 px-6 py-8 text-center">No data</p>
                ) : (
                  trend.map((m) => (
                    <div
                      key={m._id}
                      className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50/50"
                    >
                      <div className="h-8 w-8 rounded-lg bg-primary-50 flex items-center justify-center shrink-0">
                        <RiArrowUpLine className="text-primary-500 text-sm" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{m._id}</p>
                        <p className="text-xs text-gray-400">{m.count} transactions</p>
                      </div>
                      <p className="text-sm font-semibold text-emerald-600">
                        ₹{(m.revenue ?? 0).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
