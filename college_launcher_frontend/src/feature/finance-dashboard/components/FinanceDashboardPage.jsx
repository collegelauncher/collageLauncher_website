"use client";

import { useFinanceDashboard } from "../hooks/useFinance";
import { formatDate } from "@/utils/helpers";
import {
  RiMoneyRupeeCircleLine,
  RiFileListLine,
  RiRefund2Line,
  RiLoader4Line,
  RiCashLine,
  RiBankCardLine,
  RiArrowUpLine,
  RiArrowDownLine,
} from "react-icons/ri";
import Card from "@/shared/components/ui/Card";
import StatusBadge from "@/shared/components/ui/StatusBadge";

const StatCard = ({ icon: Icon, label, value, sub, color = "primary" }) => {
  const colors = {
    primary: "bg-primary-50 text-primary-600",
    green:   "bg-emerald-50 text-emerald-600",
    amber:   "bg-amber-50 text-amber-600",
    blue:    "bg-blue-50 text-blue-600",
    red:     "bg-red-50 text-red-600",
    purple:  "bg-purple-50 text-purple-600",
  };
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${colors[color]}`}>
        <Icon className="text-xl" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? "—"}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
};

export default function FinanceDashboardPage() {
  const { data, isLoading } = useFinanceDashboard();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const { stats, monthlyRevenue = [], recentPayments = [] } = data?.data || {};
  const payments     = stats?.payments     || {};
  const commissions  = stats?.commissions  || {};
  const payouts      = stats?.payouts      || {};
  const invoices     = stats?.invoices     || {};
  const refunds      = stats?.refunds      || {};

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Finance Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of payments, invoices, commissions and payouts.</p>
      </div>

      {/* Revenue Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Revenue This Month",
            value: `₹${(payments.revenueThisMonth ?? 0).toLocaleString()}`,
            color: "bg-primary-50 border-primary-100",
          },
          {
            label: "Revenue This Year",
            value: `₹${(payments.revenueThisYear ?? 0).toLocaleString()}`,
            color: "bg-emerald-50 border-emerald-100",
          },
          {
            label: "Pending Payouts",
            value: `₹${(payouts.pendingAmount ?? 0).toLocaleString()}`,
            color: "bg-amber-50 border-amber-100",
          },
        ].map((item) => (
          <div key={item.label} className={`rounded-2xl border p-5 ${item.color}`}>
            <p className="text-2xl font-bold text-gray-900">{item.value}</p>
            <p className="text-sm text-gray-500 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          icon={RiMoneyRupeeCircleLine}
          label="Successful Payments"
          value={payments.success}
          sub={`${payments.pending ?? 0} pending, ${payments.failed ?? 0} failed`}
          color="green"
        />
        <StatCard
          icon={RiFileListLine}
          label="Unpaid Invoices"
          value={invoices.unpaidCount}
          sub={`₹${(invoices.unpaidAmount ?? 0).toLocaleString()} outstanding`}
          color="amber"
        />
        <StatCard
          icon={RiCashLine}
          label="Pending Commissions"
          value={commissions.pendingCount}
          sub={`₹${(commissions.pendingAmount ?? 0).toLocaleString()} to approve`}
          color="blue"
        />
        <StatCard
          icon={RiBankCardLine}
          label="Pending Payouts"
          value={payouts.pendingCount}
          sub={`₹${(payouts.pendingAmount ?? 0).toLocaleString()} requested`}
          color="purple"
        />
        <StatCard
          icon={RiRefund2Line}
          label="Pending Refunds"
          value={refunds.pendingCount}
          sub="Awaiting processing"
          color="red"
        />
        <StatCard
          icon={RiArrowUpLine}
          label="Approved Commissions"
          value={commissions.approvedCount}
          sub={`₹${(commissions.approvedAmount ?? 0).toLocaleString()} approved`}
          color="green"
        />
      </div>

      {/* Monthly Revenue Trend + Recent Payments */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Revenue */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Monthly Revenue Trend</h2>
            <p className="text-xs text-gray-400 mt-0.5">Last 6 months</p>
          </div>
          <div className="divide-y divide-gray-50">
            {monthlyRevenue.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-8 text-center">No revenue data</p>
            ) : (
              monthlyRevenue.map((m) => (
                <div key={m._id} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50/50 transition-colors">
                  <div className="h-8 w-8 rounded-lg bg-primary-50 flex items-center justify-center shrink-0">
                    <RiArrowUpLine className="text-primary-500 text-sm" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{m._id}</p>
                    <p className="text-xs text-gray-400">{m.count} transactions</p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-600">
                    ₹{(m.amount ?? 0).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Payments */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Payments</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {recentPayments.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-8 text-center">No recent payments</p>
            ) : (
              recentPayments.map((p) => (
                <div key={p._id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                  <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <RiMoneyRupeeCircleLine className="text-emerald-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {p.userId?.name || "Unknown"}
                    </p>
                    <p className="text-xs text-gray-400 truncate capitalize">
                      {p.paymentType?.replace(/_/g, " ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      ₹{(p.amount ?? 0).toLocaleString()}
                    </p>
                    <StatusBadge status={p.status} size="sm" />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
