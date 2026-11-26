"use client";

import { useAgentCommissions } from "../hooks/useAgent";
import { COMMISSION_STATUS_OPTIONS } from "../constants/agentDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import { formatDate } from "@/utils/helpers";
import { RiBuilding2Line } from "react-icons/ri";

function CommissionStatusBadge({ status }) {
  const cfg = COMMISSION_STATUS_OPTIONS.find((s) => s.value === status) || COMMISSION_STATUS_OPTIONS[0];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

export default function AgentCommissionsPage() {
  const { params, queryParams, handleFilter, handlePageChange } = useTableParams();
  const { data, isLoading } = useAgentCommissions(queryParams);

  const summary = data?.summary;

  const columns = [
    {
      key: "student",
      label: "Student",
      render: (row) => (
        <span className="text-sm font-medium text-gray-900">{row.studentName || "—"}</span>
      ),
    },
    {
      key: "college",
      label: "College / Course",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
            {row.applicationId?.collegeId?.logo ? (
              <img
                src={row.applicationId.collegeId.logo}
                alt=""
                className="h-full w-full object-contain"
              />
            ) : (
              <RiBuilding2Line className="text-gray-400 text-xs" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {row.applicationId?.collegeId?.name || "—"}
            </p>
            <p className="text-xs text-gray-400">{row.applicationId?.course}</p>
          </div>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-900">
          ₹{(row.amount ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <CommissionStatusBadge status={row.status} />,
    },
    {
      key: "createdAt",
      label: "Date",
      render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Commissions</h1>
        <p className="text-sm text-gray-500 mt-1">Track your commission earnings from referred students</p>
      </div>

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Pending",
              value: `₹${(summary.pending?.amount ?? 0).toLocaleString()}`,
              sub: `${summary.pending?.count ?? 0} records`,
              color: "bg-amber-50 text-amber-700",
            },
            {
              label: "Approved",
              value: `₹${(summary.approved?.amount ?? 0).toLocaleString()}`,
              sub: `${summary.approved?.count ?? 0} records`,
              color: "bg-blue-50 text-blue-700",
            },
            {
              label: "Paid",
              value: `₹${(summary.paid?.amount ?? 0).toLocaleString()}`,
              sub: `${summary.paid?.count ?? 0} records`,
              color: "bg-emerald-50 text-emerald-700",
            },
            {
              label: "Total Earned",
              value: `₹${(summary.totalEarned ?? 0).toLocaleString()}`,
              sub: "All time",
              color: "bg-primary-50 text-primary-700",
            },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-sm font-medium mt-0.5">{s.label}</p>
              {s.sub && <p className="text-xs opacity-70 mt-0.5">{s.sub}</p>}
            </div>
          ))}
        </div>
      )}

      <DataTable
        data={data?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={data?.pagination?.total || 0}
        totalPages={data?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        filters={[
          {
            key: "status",
            label: "Status",
            options: COMMISSION_STATUS_OPTIONS,
          },
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No commissions found"
        tableId="agent-commissions"
      />
    </div>
  );
}
