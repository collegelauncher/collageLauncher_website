"use client";

import { useCounselorDashboard } from "../hooks/useCounselor";
import { formatDate } from "@/utils/helpers";
import {
  RiUserLine,
  RiFileListLine,
  RiPhoneLine,
  RiNotificationLine,
  RiArrowUpLine,
  RiLoader4Line,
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

export default function CounselorDashboardPage() {
  const { data: response, isLoading } = useCounselorDashboard();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  const { stats, recentStudents = [], todayCalls = [] } = response?.data || {};

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back! Here's your overview.</p>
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
          icon={RiFileListLine}
          label="Applications"
          value={stats?.applications?.total}
          sub={`${stats?.applications?.pending ?? 0} pending`}
          color="blue"
        />
        <StatCard
          icon={RiPhoneLine}
          label="Scheduled Calls"
          value={stats?.calls?.scheduled}
          color="green"
        />
      </div>

      {/* Recent Students & Today's Calls */}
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

        {/* Today's Calls */}
        <Card padding={false}>
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Today's Calls</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {todayCalls.length === 0 ? (
              <p className="text-sm text-gray-400 px-6 py-8 text-center">No calls scheduled today</p>
            ) : (
              todayCalls.map((c) => (
                <div key={c._id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                  <div className="h-9 w-9 rounded-full bg-primary-50 flex items-center justify-center shrink-0 overflow-hidden">
                    {c.student?.avatar ? (
                      <img src={c.student.avatar} alt={c.student.name} className="h-full w-full object-cover" />
                    ) : (
                      <RiPhoneLine className="text-primary-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{c.subject}</p>
                    <p className="text-xs text-gray-400">{c.student?.name}</p>
                  </div>
                  <span className="inline-flex items-center px-2 py-1 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium">
                    Scheduled
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
