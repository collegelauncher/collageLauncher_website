"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTableParams } from "@/shared/hooks/useTableParams";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import PromptModal from "@/shared/components/ui/PromptModal";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import api from "@/services/axios";
import toast from "react-hot-toast";

import {
  RiCheckLine,
  RiCloseLine,
  RiBuildingLine,
  RiVerifiedBadgeLine,
  RiWalletLine,
  RiPercentLine,
  RiRefund2Line,
  RiFileList3Line
} from "react-icons/ri";

const ApprovalsPage = () => {
  const [activeTab, setActiveTab] = useState("colleges");
  const queryClient = useQueryClient();

  const { params, queryParams, handleSearch, handleFilter, handlePageChange } = useTableParams({
    limit: 10,
    status: "pending",
    sortOrder: "desc"
  });

  // Rejection modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  // -------------------- API Fetchers --------------------
  
  const fetchColleges = async (qParams) => {
    const res = await api.get("/super-admin/college-approvals", { params: qParams });
    return res.data.data || res.data;
  };

  const fetchKyc = async (qParams) => {
    const res = await api.get("/super-admin/verification/kyc", { params: qParams });
    return res.data.data || res.data;
  };

  const fetchPayouts = async (qParams) => {
    const res = await api.get("/super-admin/payouts", { params: qParams });
    return res.data.data || res.data;
  };

  const fetchCommissions = async (qParams) => {
    const res = await api.get("/super-admin/commissions", { params: qParams });
    return res.data.data || res.data;
  };

  const fetchRefunds = async (qParams) => {
    const res = await api.get("/super-admin/refunds", { params: qParams });
    return res.data.data || res.data;
  };

  // -------------------- Queries --------------------

  const { data: collegesData, isLoading: collegesLoading, isError: collegesError } = useQuery({
    queryKey: ["approvals-colleges", queryParams],
    queryFn: () => fetchColleges(queryParams),
    enabled: activeTab === "colleges",
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const { data: kycData, isLoading: kycLoading, isError: kycError } = useQuery({
    queryKey: ["approvals-kyc", queryParams],
    queryFn: () => fetchKyc(queryParams),
    enabled: activeTab === "kyc",
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const { data: payoutsData, isLoading: payoutsLoading, isError: payoutsError } = useQuery({
    queryKey: ["approvals-payouts", queryParams],
    queryFn: () => fetchPayouts(queryParams),
    enabled: activeTab === "payouts",
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const { data: commissionsData, isLoading: commissionsLoading, isError: commissionsError } = useQuery({
    queryKey: ["approvals-commissions", queryParams],
    queryFn: () => fetchCommissions(queryParams),
    enabled: activeTab === "commissions",
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const { data: refundsData, isLoading: refundsLoading, isError: refundsError } = useQuery({
    queryKey: ["approvals-refunds", queryParams],
    queryFn: () => fetchRefunds(queryParams),
    enabled: activeTab === "refunds",
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // -------------------- Mutations --------------------

  const approvalMutation = useMutation({
    mutationFn: async ({ tab, id, action, reason }) => {
      let endpoint = "";
      let payload = {};

      if (tab === "colleges") {
        endpoint = `/super-admin/college-approvals/${id}/${action}`;
        if (action === "reject") payload = { reason };
      } else if (tab === "kyc") {
        endpoint = `/super-admin/verification/kyc/${id}/status`;
        payload = { status: action === "approve" ? "approved" : "rejected", reason };
      } else if (tab === "payouts") {
        endpoint = `/super-admin/payouts/${id}/${action}`;
        if (action === "reject") payload = { reason };
      } else if (tab === "commissions") {
        endpoint = `/super-admin/commissions/${id}/${action}`;
        if (action === "reject") payload = { reason };
      } else if (tab === "refunds") {
        endpoint = `/super-admin/refunds/${id}/status`;
        payload = { status: action === "approve" ? "approved" : "rejected" };
      }

      if (action === "approve" && tab !== "kyc" && tab !== "refunds") {
        return api.patch(endpoint);
      } else if (action === "process" && tab === "payouts") {
        return api.patch(`/super-admin/payouts/${id}/process`);
      } else {
        return api.patch(endpoint, payload);
      }
    },
    onSuccess: (_, variables) => {
      toast.success(`Request successfully ${variables.action}d!`);
      queryClient.invalidateQueries({ queryKey: [`approvals-${variables.tab}`] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to process request.");
    }
  });

  // -------------------- Helpers --------------------

  const handleApprove = (id) => {
    if (!window.confirm("Are you sure you want to approve this request?")) return;
    approvalMutation.mutate({ tab: activeTab, id, action: "approve" });
  };

  const handleRejectClick = (item) => {
    setSelectedItem(item);
    setRejectModalOpen(true);
  };

  const handleRejectConfirm = () => {
    if (!selectedItem) return;
    approvalMutation.mutate({
      tab: activeTab,
      id: selectedItem._id || selectedItem.id,
      action: "reject",
      reason: rejectReason
    });
    setRejectModalOpen(false);
    setRejectReason("");
    setSelectedItem(null);
  };

  const handleProcessPayout = (id) => {
    if (!window.confirm("Process this withdrawal payout?")) return;
    approvalMutation.mutate({ tab: "payouts", id, action: "process" });
  };

  // -------------------- Table Structures --------------------

  const collegeColumns = [
    {
      key: "name",
      label: "College Details",
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <RiBuildingLine className="text-blue-600 text-lg" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
            <p className="text-xs text-gray-500">{item.location?.city}, {item.location?.state}</p>
          </div>
        </div>
      )
    },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    {
      key: "status",
      label: "Status",
      render: (item) => <StatusBadge status={item.status} />
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => (
        <ActionButtons
          primaryAction={item.status === "pending" ? {
            label: "Approve",
            onClick: () => handleApprove(item._id)
          } : null}
          secondaryActions={item.status === "pending" ? [
            {
              label: "Reject",
              icon: <RiCloseLine className="text-red-500" />,
              onClick: () => handleRejectClick(item)
            }
          ] : []}
        />
      )
    }
  ];

  const kycColumns = [
    {
      key: "user",
      label: "User Details",
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
            <RiVerifiedBadgeLine className="text-indigo-600 text-lg" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{item.user?.name || "N/A"}</p>
            <p className="text-xs text-gray-500">{item.user?.email || "N/A"}</p>
          </div>
        </div>
      )
    },
    {
      key: "documents",
      label: "Documents Submitted",
      render: (item) => {
        if (!item.documents || item.documents.length === 0) return "—";
        return (
          <div className="flex flex-wrap gap-1.5">
            {item.documents.map((doc, idx) => (
              <a
                key={idx}
                href={doc.documentUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs transition-all font-semibold"
                title={`Number: ${doc.documentNumber || 'N/A'}`}
              >
                <RiFileList3Line className="text-gray-500" />
                <span className="capitalize">{doc.type?.replace('_', ' ')}</span>
              </a>
            ))}
          </div>
        );
      }
    },
    {
      key: "status",
      label: "Status",
      render: (item) => <StatusBadge status={item.status} />
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => (
        <ActionButtons
          primaryAction={item.status === "pending" ? {
            label: "Approve KYC",
            onClick: () => handleApprove(item._id)
          } : null}
          secondaryActions={item.status === "pending" ? [
            {
              label: "Reject KYC",
              icon: <RiCloseLine className="text-red-500" />,
              onClick: () => handleRejectClick(item)
            }
          ] : []}
        />
      )
    }
  ];

  const payoutColumns = [
    {
      key: "agent",
      label: "Agent Account",
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
            <RiWalletLine className="text-emerald-600 text-lg" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{item.userId?.name || "N/A"}</p>
            <p className="text-xs text-gray-500">{item.userId?.email || "N/A"}</p>
          </div>
        </div>
      )
    },
    {
      key: "amount",
      label: "Payout Amount",
      render: (item) => <span className="font-semibold text-gray-900">₹{item.amount?.toLocaleString("en-IN")}</span>
    },
    {
      key: "status",
      label: "Status",
      render: (item) => <StatusBadge status={item.status} />
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => (
        <ActionButtons
          primaryAction={item.status === "pending" ? {
            label: "Approve Request",
            onClick: () => handleApprove(item._id)
          } : item.status === "approved" ? {
            label: "Process Transfer",
            onClick: () => handleProcessPayout(item._id)
          } : null}
          secondaryActions={item.status === "pending" ? [
            {
              label: "Reject Request",
              icon: <RiCloseLine className="text-red-500" />,
              onClick: () => handleRejectClick(item)
            }
          ] : []}
        />
      )
    }
  ];

  const commissionColumns = [
    {
      key: "source",
      label: "Commission Info",
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
            <RiPercentLine className="text-purple-600 text-lg" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">Source: {item.source || "Referral"}</p>
            <p className="text-xs text-gray-500">Agent: {item.agentId?.name || "N/A"}</p>
          </div>
        </div>
      )
    },
    {
      key: "amount",
      label: "Earned (₹)",
      render: (item) => <span className="font-semibold text-gray-900">₹{item.amount?.toLocaleString("en-IN")}</span>
    },
    {
      key: "status",
      label: "Status",
      render: (item) => <StatusBadge status={item.status} />
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => (
        <ActionButtons
          primaryAction={item.status === "pending" ? {
            label: "Approve",
            onClick: () => handleApprove(item._id)
          } : null}
          secondaryActions={item.status === "pending" ? [
            {
              label: "Reject",
              icon: <RiCloseLine className="text-red-500" />,
              onClick: () => handleRejectClick(item)
            }
          ] : []}
        />
      )
    }
  ];

  const refundColumns = [
    {
      key: "invoice",
      label: "Refund Details",
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-rose-50 flex items-center justify-center shrink-0">
            <RiRefund2Line className="text-rose-600 text-lg" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">Invoice: {item.invoiceNumber || "—"}</p>
            <p className="text-xs text-gray-400">User: {item.userId?.name || "—"}</p>
          </div>
        </div>
      )
    },
    {
      key: "amount",
      label: "Refund Total",
      render: (item) => <span className="font-semibold text-gray-900">₹{item.total?.toLocaleString("en-IN") || item.amount?.toLocaleString("en-IN")}</span>
    },
    {
      key: "status",
      label: "Status",
      render: (item) => <StatusBadge status={item.status} />
    },
    {
      key: "actions",
      label: "Actions",
      render: (item) => (
        <ActionButtons
          primaryAction={item.status === "pending" ? {
            label: "Approve Refund",
            onClick: () => handleApprove(item._id)
          } : null}
          secondaryActions={item.status === "pending" ? [
            {
              label: "Reject Refund",
              icon: <RiCloseLine className="text-red-500" />,
              onClick: () => handleRejectClick(item)
            }
          ] : []}
        />
      )
    }
  ];

  // -------------------- Tab Configuration --------------------

  const hasError = collegesError || kycError || payoutsError || commissionsError || refundsError;
  
  if (hasError) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-red-600 font-medium">Failed to load approvals data.</p>
          <button
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ["approvals-colleges"] });
              queryClient.invalidateQueries({ queryKey: ["approvals-kyc"] });
              queryClient.invalidateQueries({ queryKey: ["approvals-payouts"] });
              queryClient.invalidateQueries({ queryKey: ["approvals-commissions"] });
              queryClient.invalidateQueries({ queryKey: ["approvals-refunds"] });
            }}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "colleges", label: "Colleges", icon: RiBuildingLine, columns: collegeColumns, loading: collegesLoading, data: collegesData },
    { id: "kyc", label: "KYC Verification", icon: RiVerifiedBadgeLine, columns: kycColumns, loading: kycLoading, data: kycData },
    { id: "payouts", label: "Payout Requests", icon: RiWalletLine, columns: payoutColumns, loading: payoutsLoading, data: payoutsData },
    { id: "commissions", label: "Commissions", icon: RiPercentLine, columns: commissionColumns, loading: commissionsLoading, data: commissionsData },
    { id: "refunds", label: "Refund Requests", icon: RiRefund2Line, columns: refundColumns, loading: refundsLoading, data: refundsData }
  ];

  const currentTab = tabs.find((t) => t.id === activeTab);
  const rawList = currentTab?.data?.data || currentTab?.data?.payouts || currentTab?.data?.refunds || currentTab?.data || [];
  const pagination = currentTab?.data?.pagination || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Approvals Dashboard</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Unified queue for review, authorization, and processing of pending system approvals.
          </p>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="border-b border-gray-200">
        <nav className="flex items-center gap-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                handleFilter("status", tab.id === "payouts" ? "pending" : "pending"); // reset filters
              }}
              className={`flex items-center gap-2 py-4 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <tab.icon className="text-lg" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Filtering Options */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={params.status || ""}
          onChange={(e) => handleFilter("status", e.target.value)}
          className="bg-white border border-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
        >
          <option value="pending">Pending Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          {activeTab === "payouts" && <option value="processed">Processed</option>}
        </select>
      </div>

      {/* Dynamic Data Table */}
      <div className="bg-white rounded-xl border border-gray-100 p-1">
        <DataTable
          tableId={`${activeTab}-approvals`}
          columns={currentTab?.columns || []}
          data={rawList}
          isLoading={currentTab?.loading}
          totalItems={pagination.total || 0}
          totalPages={pagination.totalPages || pagination.pages || 1}
          currentPage={params.page}
          itemsPerPage={params.limit}
          onPageChange={handlePageChange}
          searchValue={params.search}
          onSearch={handleSearch}
          searchPlaceholder="Search entries..."
          emptyMessage={`No pending approvals found in ${currentTab?.label}.`}
        />
      </div>

      {/* Rejection Prompt Modal */}
      <PromptModal
        isOpen={rejectModalOpen}
        title={`Reject ${currentTab?.label} Request`}
        message="Please provide a clear reason or remarks for rejection:"
        value={rejectReason}
        onValueChange={setRejectReason}
        placeholder="Remarks/rejection reason..."
        confirmLabel="Confirm Rejection"
        confirmVariant="danger"
        isLoading={approvalMutation.isPending}
        onConfirm={handleRejectConfirm}
        onCancel={() => {
          setRejectModalOpen(false);
          setRejectReason("");
          setSelectedItem(null);
        }}
      />
    </div>
  );
};

export default ApprovalsPage;
