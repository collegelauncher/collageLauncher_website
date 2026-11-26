"use client";

import React, { useState } from "react";
import {
  useAgents,
  useDeleteAgent,
  useUpdateAgentStatus,
  useVerifyAgent,
  useExportAgents,
  useGenerateReferralLink,
} from "../hooks/useAgent";

import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import { formatDate } from "@/utils/helpers";
import toast from "react-hot-toast";

import {
  RiUserLine,
  RiToggleLine,
  RiCalendarLine,
  RiDeleteBinLine,
  RiCheckboxCircleLine,
  RiLink,
} from "react-icons/ri";

const AgentList = ({ onEdit, onRowClick }) => {
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange,
  } = useTableParams({ limit: 10 });

  const [isExporting, setIsExporting] = useState(false);
  const [confirmState, setConfirmState] = useState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });
  
  const openConfirm = ({ title, message, onConfirm, variant = "danger" }) => setConfirmState({ open: true, title, message, onConfirm, variant });
  const handleConfirmAction = () => { if (confirmState.onConfirm) confirmState.onConfirm(); setConfirmState({ ...confirmState, open: false }); };
  const handleCancelConfirm = () => setConfirmState({ ...confirmState, open: false });

  const { data, isLoading } = useAgents(queryParams);

  const deleteMutation = useDeleteAgent();
  const statusMutation = useUpdateAgentStatus();
  const verifyMutation = useVerifyAgent();
  const exportMutation = useExportAgents();
  const generateReferralLinkMutation = useGenerateReferralLink();
  
  const [referralLinks, setReferralLinks] = useState({}); // agentId => { link, isCopied }
  const [generatingReferralLink, setGeneratingReferralLink] = useState(new Set()); // Set of agentIds currently generating

  const agents = data?.data || [];
  const pagination = data?.pagination || {};

  const statusOptions = [
    {
      value: "active",
      label: "Active",
    },
    {
      value: "inactive",
      label: "Inactive",
    },
  ];

  const columns = [
    {
      key: "name",
      label: "Agent",
      render: (agent) => (
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-11 w-11 items-center
              justify-center rounded-xl
              bg-gradient-to-br
              from-orange-50 to-orange-100
              text-orange-600
            "
          >
            <RiUserLine className="text-xl" />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900">
              {agent.name}
            </p>
            <p className="text-xs text-gray-500">
              {agent.email}
            </p>
            {agent.phone && (
              <p className="text-xs text-gray-400">
                {agent.phone}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "region",
      label: "Region",
      render: (agent) => (
        <span className="text-sm text-gray-600">
          {agent.region || "N/A"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (agent) => {
        const isActive = agent.isActive;
        return (
          <span
            className={`
              inline-flex items-center
              rounded-xl px-3 py-1
              text-xs font-semibold
              ${isActive
                ? "bg-emerald-50 text-emerald-600"
                : "bg-gray-100 text-gray-500"
              }
            `}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    {
      key: "isVerified",
      label: "KYC",
      render: (agent) => {
        const isVerified = agent.isVerified;
        return (
          <span
            className={`
              inline-flex items-center
              rounded-xl px-3 py-1
              text-xs font-semibold
              ${isVerified
                ? "bg-blue-50 text-blue-600"
                : "bg-amber-50 text-amber-600"
              }
            `}
          >
            {isVerified ? "Verified" : "Pending"}
          </span>
        );
      },
    },
    {
      key: "earnings",
      label: "Earnings",
      render: (agent) => (
        <span className="text-sm font-semibold text-gray-900">
          ₹{(agent.totalEarnings || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (agent) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine className="text-base text-gray-400" />
          {formatDate(agent.createdAt)}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (agent) => (
        <ActionButtons
          primaryAction={{
            label: "Edit",
            onClick: () => onEdit(agent),
            props: {
              size: "sm",
              className: "min-w-[95px] px-5 py-2.5 rounded-xl font-semibold",
            },
          }}
          secondaryActions={[
            {
              label: agent.isActive ? "Deactivate" : "Activate",
              icon: <RiToggleLine className="h-5 w-5" />,
              onClick: () => {
                const newStatus = agent.isActive ? "inactive" : "active";
                statusMutation.mutate({
                  id: agent._id,
                  status: newStatus,
                });
              },
            },
            !agent.isVerified && {
              label: "Approve KYC",
              icon: <RiCheckboxCircleLine className="h-5 w-5" />,
              onClick: () => {
                verifyMutation.mutate({
                  id: agent._id,
                  isVerified: true,
                });
              },
            },
            !referralLinks[agent._id] && {
              label: "Generate Referral Link",
              icon: <RiLink className="h-5 w-5" />,
              onClick: () => {
                handleGenerateReferralLink(agent._id);
              },
              disabled: generatingReferralLink.has(agent._id),
            },
            referralLinks[agent._id] && {
              label: referralLinks[agent._id].isCopied ? "Copied!" : "Link Generated",
              icon: <RiLink className="h-5 w-5" />,
              onClick: () => {
                handleCopyReferralLink(agent._id);
              },
              disabled: referralLinks[agent._id].isCopied,
            },
            {
              type: "separator",
            },
            {
              label: "Delete Agent",
              icon: <RiDeleteBinLine className="h-5 w-5" />,
              onClick: () => {
                openConfirm({
                  title: "Delete Agent",
                  message: `Are you sure you want to delete agent "${agent.name}"? This action cannot be undone.`,
                  onConfirm: () => deleteMutation.mutate(agent._id),
                  variant: "danger"
                });
              },
            },
          ].filter(Boolean)}
        />
      ),
    },
  ];

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await exportMutation.mutateAsync({
        status: params.status,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `agents_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export failed", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleGenerateReferralLink = async (agentId) => {
    try {
      setGeneratingReferralLink(prev => new Set(prev).add(agentId));
      const response = await generateReferralLinkMutation.mutateAsync(agentId);
      const referralLink = response?.link;
      if (!referralLink) {
        throw new Error('Invalid response format');
      }
      setReferralLinks(prev => ({
        ...prev,
        [agentId]: {
          link: referralLink,
          isCopied: false
        }
      }));
      toast.success("Referral link generated successfully");
    } catch (error) {
      console.error("Generate referral link failed", error);
      toast.error("Failed to generate referral link");
    } finally {
      setGeneratingReferralLink(prev => {
        const newSet = new Set(prev);
        newSet.delete(agentId);
        return newSet;
      });
    }
  };

  const handleCopyReferralLink = async (agentId) => {
    const linkData = referralLinks[agentId];
    if (!linkData || !linkData.link) return;
    
    try {
      await navigator.clipboard.writeText(linkData.link);
      setReferralLinks(prev => ({
        ...prev,
        [agentId]: {
          ...prev[agentId],
          isCopied: true
        }
      }));
      toast.success("Referral link copied to clipboard");
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setReferralLinks(prev => ({
          ...prev,
          [agentId]: {
            ...prev[agentId],
            isCopied: false
          }
        }));
      }, 2000);
    } catch (error) {
      console.error("Failed to copy link", error);
      toast.error("Failed to copy referral link");
    }
  };

  return (
    <>
      <DataTable
        data={agents}
        columns={columns}
        isLoading={isLoading}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        onPageChange={handlePageChange}
        searchValue={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search by name, email or phone..."
        filters={[
          {
            key: "status",
            label: "All Status",
            options: statusOptions,
          },
        ]}
        filterValues={{
          status: params.status,
        }}
        onFilter={handleFilter}
        onExport={handleExport}
        isExporting={isExporting}
        emptyMessage="No agents found"
        tableId="agents"
        onEdit={onEdit}
        onRowClick={onRowClick}
      />

      <ConfirmModal
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmVariant={confirmState.variant}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelConfirm}
      />
    </>
  );
};

export default AgentList;
