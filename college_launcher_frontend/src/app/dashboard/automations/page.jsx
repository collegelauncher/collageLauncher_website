"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/services/axios";

import DataTable from "@/shared/components/ui/DataTable";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import Button from "@/shared/components/ui/Button";

import { RiRobotLine, RiPlayLine, RiPauseLine, RiDeleteBinLine, RiAddLine } from "react-icons/ri";

const fetchAutomations = async (params) => {
  const { data } = await api.get("/super-admin/automations", { params });
  return data;
};

const deleteAutomation = async (id) => {
  const { data } = await api.delete(`/super-admin/automations/${id}`);
  return data;
};

const toggleAutomation = async (id) => {
  const { data } = await api.post(`/super-admin/automations/${id}/toggle`);
  return data;
};

export default function AutomationList() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmState, setConfirmState] = useState({ open: false, id: null });

  const { data, isLoading } = useQuery({
    queryKey: ["automations"],
    queryFn: () => fetchAutomations({ limit: 100 }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteAutomation,
    onSuccess: () => queryClient.invalidateQueries(["automations"]),
  });

  const toggleMut = useMutation({
    mutationFn: toggleAutomation,
    onSuccess: () => queryClient.invalidateQueries(["automations"]),
  });

  const automations = data?.data || [];

  const columns = [
    {
      key: "name",
      label: "Automation Rule",
      render: (auto) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 shrink-0">
            <RiRobotLine className="text-xl" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{auto.name}</p>
            <p className="text-xs text-gray-500 truncate max-w-[200px]">{auto.description}</p>
          </div>
        </div>
      ),
    },
    {
      key: "trigger",
      label: "Trigger Event",
      render: (auto) => (
        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 border border-blue-100">
          {auto.triggerEvent}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (auto) => (
        <StatusBadge status={auto.isActive ? "active" : "inactive"} />
      ),
    },
    {
      key: "executions",
      label: "Executions",
      render: (auto) => (
        <div className="text-sm font-semibold text-gray-700">
          {auto.executionCount || 0}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (auto) => (
        <ActionButtons
          primaryAction={{
            label: "Edit",
            onClick: () => router.push(`/dashboard/automations/${auto._id}`),
          }}
          secondaryActions={[
            {
              label: auto.isActive ? "Pause" : "Activate",
              icon: auto.isActive ? <RiPauseLine /> : <RiPlayLine />,
              onClick: () => toggleMut.mutate(auto._id),
            },
            { type: "separator" },
            {
              label: "Delete",
              icon: <RiDeleteBinLine />,
              onClick: () => setConfirmState({ open: true, id: auto._id }),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Automation Rules</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage event-driven CRM workflows and drip campaigns.</p>
        </div>
        <Button onClick={() => router.push("/dashboard/automations/create")} className="gap-2">
          <RiAddLine className="text-lg" />
          Create Rule
        </Button>
      </div>

      <DataTable
        data={automations}
        columns={columns}
        isLoading={isLoading}
        totalItems={automations.length}
        totalPages={1}
        currentPage={1}
        tableId="automations"
        emptyMessage="No automations found. Create your first rule!"
      />

      <ConfirmModal
        isOpen={confirmState.open}
        title="Delete Automation"
        message="Are you sure you want to delete this automation rule? This cannot be undone."
        confirmVariant="danger"
        onConfirm={() => {
          deleteMut.mutate(confirmState.id);
          setConfirmState({ open: false, id: null });
        }}
        onCancel={() => setConfirmState({ open: false, id: null })}
      />
    </div>
  );
}
