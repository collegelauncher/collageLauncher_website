"use client";

import { useAgentDashboard } from "../hooks/useAgent";
import { formatDate } from "@/utils/helpers";
import {
  RiUserLine,
  RiFileListLine,
  RiWalletLine,
  RiNotificationLine,
  RiLoader4Line,
  RiMoneyDollarCircleLine,
  RiArrowUpLine,
} from "react-icons/ri";
import Card from "@/shared/components/ui/Card";
import StatusBadge from "@/shared/components/ui/StatusBadge";

const StatCard = ({ icon: Icon, label, value, sub, color = "primary" }) => {
  const colors = {
    primary: "bg-primary-50 text-primary-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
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

export default function AgentDashboardPage() {
  const { data, isLoading } = useAgentDashboard();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const { wallet, stats, recentStudents = [], recentCommissions = [] } = data || {};

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back! Here&apos;s your overview.</p>
      </div>

      {/* Wallet Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Wallet Balance", value: `₹${(wallet?.balance ?? 0).toLocaleString()}`, color: "bg-primary-50 border-primary-100" },
          { label: "Total Earned", value: `₹${(wallet?.totalEarned ?? 0).toLocaleString()}`, color: "bg-emerald-50 border-emerald-100" },
          { label: "Total Withdrawn", value: `₹${(wallet?.totalWithdrawn ?? 0).toLocaleString()}`, color: "bg-amber-50 border-amber-100" },
        ].map((item) => (
          <div key={item.label} className={`rounded-2xl border p-5 ${item.color}`}>
            <p className="text-2xl font-bold text-gray-900">{item.value}</p>
            <p className="text-sm text-gray-500 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={RiUserLine}
          label="Total Students"
          value={stats?.students?.total}
          sub={`+${stats?.students?.newThisMonth ?? 0} this month`}
          color="primary"
        />
        <StatCard
          icon={RiArrowUpLine}
          label="Total Leads"
          value={stats?.leads?.total}
          sub={`${stats?.leads?.conversionRate ?? 0}% conversion`}
          color="amber"
        />
        <StatCard
          icon={RiMoneyDollarCircleLine}
          label="Commissions"
          value={stats?.commissions?.total}
          sub={`₹${(stats?.commissions?.earnedThisMonth ?? 0).toLocaleString()} this month`}
          color="green"
        />
        <StatCard
          icon={RiNotificationLine}
          label="Unread Notifications"
          value={stats?.notifications?.unread}
          color="blue"
        />
      </div>

      {/* Recent Students & Recent Commissions */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Students */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Students</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {recentStudents.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-8 text-center">No recent students</p>
            ) : (
              recentStudents.map((s) => (
                <div key={s._id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                  <div className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                    {s.avatar ? (
                      <img src={s.avatar} alt={s.name} className="h-full w-full object-cover" />
                    ) : (
                      <RiUserLine className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{s.name}</p>
                    <p className="text-xs text-gray-400 truncate">{s.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={s.kycStatus} size="sm" />
                    <span className="text-xs text-gray-400">{formatDate(s.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Commissions */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Commissions</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {recentCommissions.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-8 text-center">No recent commissions</p>
            ) : (
              recentCommissions.map((c) => (
                <div key={c._id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                  <div className="h-9 w-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <RiMoneyDollarCircleLine className="text-emerald-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{c.college}</p>
                    <p className="text-xs text-gray-400 truncate">{c.course}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-600">₹{c.amount?.toLocaleString()}</p>
                    <StatusBadge status={c.status} size="sm" />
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
