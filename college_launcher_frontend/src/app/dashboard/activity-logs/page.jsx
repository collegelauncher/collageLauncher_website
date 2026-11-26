"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { RiHistoryLine, RiDownloadLine, RiLoader4Line, RiUser3Line, RiTimeLine } from "react-icons/ri";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import DataTable from "@/shared/components/ui/DataTable";
import { useTableParams } from "@/shared/hooks/useTableParams";
import {
  getActivityLogs,
  exportActivityLogs,
} from "@/feature/notifications/api/notification.service";

const ACTION_COLORS = {
  create: "bg-emerald-50 text-emerald-700 border-emerald-200",
  update: "bg-blue-50 text-blue-700 border-blue-200",
  delete: "bg-red-50 text-red-700 border-red-200",
  login: "bg-purple-50 text-purple-700 border-purple-200",
  logout: "bg-gray-100 text-gray-600 border-gray-200",
  approve: "bg-emerald-50 text-emerald-700 border-emerald-200",
  reject: "bg-red-50 text-red-700 border-red-200",
  export: "bg-amber-50 text-amber-700 border-amber-200",
};

function ActionBadge({ action }) {
  const actStr = typeof action === "string" ? action : (action?.action || "system");
  const key = actStr.toLowerCase().split(" ")[0];
  const cls = ACTION_COLORS[key] || "bg-gray-100 text-gray-600 border-gray-200";
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-md border text-xs font-semibold ${cls}`}>
      {actStr}
    </span>
  );
}

const columns = [
  {
    key: "user",
    label: "User",
    render: (row) => {
      const u = typeof row.user === "object" ? row.user : {};
      const name = u?.name || (typeof row.user === "string" ? row.user : "System");
      const email = u?.email || "";
      return (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center">
            <RiUser3Line className="text-primary-600 text-sm" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{name}</p>
            {email && <p className="text-xs text-gray-400">{email}</p>}
          </div>
        </div>
      );
    },
  },
  {
    key: "action",
    label: "Action",
    render: (row) => <ActionBadge action={row.action} />,
  },
  {
    key: "module",
    label: "Module",
    render: (row) => (
      <span className="text-sm text-gray-700 font-medium">
        {typeof row.module === "string" ? row.module : (row.module ? JSON.stringify(row.module) : "—")}
      </span>
    ),
  },
  {
    key: "description",
    label: "Description",
    render: (row) => (
      <span className="text-sm text-gray-600 line-clamp-2">
        {typeof row.description === "string" ? row.description : (row.description ? JSON.stringify(row.description) : "—")}
      </span>
    ),
  },
  {
    key: "ipAddress",
    label: "IP",
    render: (row) => (
      <span className="text-xs text-gray-400 font-mono">
        {typeof row.ipAddress === "string" ? row.ipAddress : "—"}
      </span>
    ),
  },
  {
    key: "createdAt",
    label: "Time",
    render: (row) => (
      <div className="flex items-center gap-1 text-xs text-gray-500">
        <RiTimeLine />
        {row.createdAt
          ? new Date(row.createdAt).toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "—"}
      </div>
    ),
  },
];

export default function ActivityLogsPage() {
  const [isExporting, setIsExporting] = useState(false);

  const { params, queryParams, handleSearch, handlePageChange } =
    useTableParams({
      sortOrder: "desc",
    });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["activity-logs", queryParams],
    queryFn: () => getActivityLogs(queryParams),
    keepPreviousData: true,
  });

  const logs = data?.data || [];
  const pagination = data?.pagination || {};

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportActivityLogs({ search: params.search });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `activity_logs_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Activity logs exported successfully!");
    } catch {
      toast.error("Failed to export. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
            <RiHistoryLine className="text-primary-600 text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Activity Logs</h1>
            <p className="text-sm text-gray-500">
              Full audit trail of all admin actions
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={handleExport}
          loading={isExporting}
          className="w-auto px-4 gap-2"
        >
          <RiDownloadLine />
          Export CSV
        </Button>
      </div>

      {/* Search */}
      <Card className="p-4">
        <Input
          placeholder="Search by action, user, module..."
          value={params.search || ""}
          onChange={(e) => handleSearch(e.target.value)}
          className="max-w-sm"
        />
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <RiLoader4Line className="text-3xl animate-spin text-primary-500" />
          </div>
        ) : isError ? (
          <div className="text-center py-16 text-red-500">
            <p className="font-medium">Failed to load activity logs.</p>
            <p className="text-sm text-gray-400 mt-1">
              Please refresh the page.
            </p>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <RiHistoryLine className="text-4xl mx-auto mb-3 opacity-30" />
            <p className="font-medium">No activity logs found</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={logs}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}
      </Card>
    </div>
  );
}
