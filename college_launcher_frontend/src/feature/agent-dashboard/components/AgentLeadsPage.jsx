"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useAgentLeads,
  useCreateAgentLead,
  useUpdateAgentLeadStatus,
} from "../hooks/useAgent";
import { LEAD_STATUS_OPTIONS, LEAD_SOURCE_OPTIONS } from "../constants/agentDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import Modal from "@/shared/components/common/Model";
import { formatDate } from "@/utils/helpers";
import { RiAddLine, RiLoader4Line } from "react-icons/ri";

function LeadStatusBadge({ status }) {
  const cfg = LEAD_STATUS_OPTIONS.find((s) => s.value === status) || LEAD_STATUS_OPTIONS[0];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase tracking-wider ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

export default function AgentLeadsPage() {
  const { params, queryParams, handleSearch, handleFilter, handlePageChange } = useTableParams();
  const { data, isLoading } = useAgentLeads(queryParams);
  const createLead = useCreateAgentLead();
  const updateStatus = useUpdateAgentLeadStatus();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onCreateLead = (values) => {
    createLead.mutate(values, {
      onSuccess: () => {
        reset();
        setShowCreateModal(false);
      },
    });
  };

  const onUpdateStatus = () => {
    if (!selectedStatus || !selectedLead) return;
    updateStatus.mutate(
      { id: selectedLead._id, status: selectedStatus, note: statusNote },
      {
        onSuccess: () => {
          setShowStatusModal(false);
          setSelectedLead(null);
          setSelectedStatus("");
          setStatusNote("");
        },
      }
    );
  };

  const columns = [
    {
      key: "name",
      label: "Lead",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{row.name}</p>
          <p className="text-xs text-gray-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      render: (row) => <span className="text-sm text-gray-600">{row.phone || "—"}</span>,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <LeadStatusBadge status={row.status} />,
    },
    {
      key: "source",
      label: "Source",
      render: (row) => <span className="text-sm text-gray-600 capitalize">{row.source || "—"}</span>,
    },
    {
      key: "courseInterest",
      label: "Course Interest",
      render: (row) => <span className="text-sm text-gray-600">{row.courseInterest || "—"}</span>,
    },
    {
      key: "createdAt",
      label: "Created",
      render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) =>
        row.status !== "converted" && row.status !== "lost" ? (
          <Button
            variant="soft"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedLead(row);
              setSelectedStatus(row.status);
              setShowStatusModal(true);
            }}
          >
            Update Status
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Leads</h1>
          <p className="text-sm text-gray-500 mt-1">Track and manage your leads pipeline</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <RiAddLine /> Add Lead
        </Button>
      </div>

      {/* Summary */}
      {data?.summary && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            { label: "Total", value: data.summary.total, color: "bg-gray-50 text-gray-700" },
            { label: "New", value: data.summary.new, color: "bg-blue-50 text-blue-700" },
            { label: "Contacted", value: data.summary.contacted, color: "bg-amber-50 text-amber-700" },
            { label: "Qualified", value: data.summary.qualified, color: "bg-purple-50 text-purple-700" },
            { label: "Converted", value: data.summary.converted, color: "bg-emerald-50 text-emerald-700" },
            { label: "Lost", value: data.summary.lost, color: "bg-red-50 text-red-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-3 ${s.color}`}>
              <p className="text-xl font-bold">{s.value ?? 0}</p>
              <p className="text-xs font-medium">{s.label}</p>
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
        searchPlaceholder="Search leads..."
        searchValue={params.search}
        onSearch={handleSearch}
        filters={[
          {
            key: "status",
            label: "Status",
            options: LEAD_STATUS_OPTIONS,
          },
          {
            key: "source",
            label: "Source",
            options: LEAD_SOURCE_OPTIONS,
          },
        ]}
        filterValues={{ status: params.status, source: params.source }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        emptyMessage="No leads found"
        tableId="agent-leads"
      />

      {/* Create Lead Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Add New Lead">
        <form onSubmit={handleSubmit(onCreateLead)} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Enter lead's name"
            error={errors.name?.message}
            {...register("name", { required: "Name is required" })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              placeholder="Enter phone number"
              error={errors.phone?.message}
              {...register("phone")}
            />
            <Input
              label="Email"
              type="email"
              placeholder="Enter email"
              error={errors.email?.message}
              {...register("email")}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Source</label>
            <select
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
              {...register("source")}
            >
              {LEAD_SOURCE_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Course Interest (optional)"
            placeholder="e.g. B.Tech, MBA"
            {...register("courseInterest")}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createLead.isPending}>
              Create Lead
            </Button>
          </div>
        </form>
      </Modal>

      {/* Update Status Modal */}
      <Modal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        title={`Update Status — ${selectedLead?.name || ""}`}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {LEAD_STATUS_OPTIONS.map((s) => (
              <button
                key={s.value}
                onClick={() => setSelectedStatus(s.value)}
                className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                  selectedStatus === s.value
                    ? `${s.color} border-2`
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="w-full space-y-1.5">
            <label className="text-sm font-medium text-gray-700 block">Note (optional)</label>
            <textarea
              rows={3}
              placeholder="Add a note about this status change..."
              className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 resize-none"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowStatusModal(false)}>
              Cancel
            </Button>
            <Button
              loading={updateStatus.isPending}
              disabled={!selectedStatus}
              onClick={onUpdateStatus}
            >
              Update
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
