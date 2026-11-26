"use client";

import React, { useState } from "react";
import AgentList from "@/feature/agent/components/AgentList";
import AgentStats from "@/feature/agent/components/AgentStats";
import AgentFormModal from "@/feature/agent/components/AgentFormModal";
import Button from "@/shared/components/ui/Button";
import { useRouter } from "next/navigation";
import { RiUserAddLine } from "react-icons/ri";
import { useExportAgents } from "@/feature/agent/hooks/useAgent";
import toast from "react-hot-toast";

const AgentsPage = () => {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const { mutateAsync: exportAgentsAsync, isPending: isExporting } = useExportAgents();

  const handleEdit = (agent) => {
    setSelectedAgent(agent);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedAgent(null);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedAgent(null);
  };

  const handleExportCSV = async () => {
    try {
      toast.loading("Exporting agents...", { id: "export-agents" });
      const blob = await exportAgentsAsync({});
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `agents_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Agents exported successfully", { id: "export-agents" });
    } catch (error) {
      console.error("Export failed", error);
      toast.error("Failed to export agents", { id: "export-agents" });
    }
  };

  const handleRowClick = (agent) => {
    const agentId = agent?._id || agent?.id;
    if (agentId) {
      router.push(`/dashboard/agents/${agentId}/payouts`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Agent Management</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage agents and commissions.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            className="w-auto flex items-center gap-2 shadow-lg shadow-blue-100"
            onClick={handleAdd}
          >
            <RiUserAddLine /> Add Agent
          </Button>
          <Button
            className="w-auto flex items-center gap-2 shadow-lg shadow-blue-100"
            loading={isExporting}
            onClick={handleExportCSV}
          >
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>
      </div>

      <AgentStats />

      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <AgentList onEdit={handleEdit} onRowClick={handleRowClick} />
      </div>

      <AgentFormModal
        isOpen={isModalOpen}
        onClose={handleClose}
        initialData={selectedAgent}
      />
    </div>
  );
};

export default AgentsPage;