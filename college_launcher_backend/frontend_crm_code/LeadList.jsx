"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

import {
  useLeads,
  useDeleteLead,
  useUpdateLeadStatus,
} from "../hooks/useLead";

import { useTableParams } from "@/shared/hooks/useTableParams";

import DataTable from "@/shared/components/ui/DataTable";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import LeadTemperatureBadge from "./LeadTemperatureBadge";

import {
  RiUserLine,
  RiCalendarLine,
  RiDeleteBinLine,
  RiCheckLine,
} from "react-icons/ri";

const LeadList = ({ onEdit }) => {
  const router = useRouter();
  const {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange,
  } = useTableParams({ limit: 10 });

  const { data, isLoading } =
    useLeads(queryParams);

  const deleteMutation = useDeleteLead();

  const statusMutation =
    useUpdateLeadStatus();

  const [confirmState, setConfirmState] = useState({ open: false, title: "", message: "", onConfirm: null, variant: "danger" });
  const openConfirm = ({ title, message, onConfirm, variant = "danger" }) => setConfirmState({ open: true, title, message, onConfirm, variant });
  const handleConfirmAction = () => { if (confirmState.onConfirm) confirmState.onConfirm(); setConfirmState({ ...confirmState, open: false }); };
  const handleCancelConfirm = () => setConfirmState({ ...confirmState, open: false });

  const leads = data?.data || [];

  const pagination =
    data?.pagination || {};

  const statusOptions = [
    { value: "new", label: "New" },
    { value: "contacted", label: "Contacted" },
    { value: "qualified", label: "Qualified" },
    { value: "counselling", label: "Counselling" },
    { value: "interested", label: "Interested" },
    { value: "application_started", label: "Application Started" },
    { value: "application_submitted", label: "Application Submitted" },
    { value: "converted", label: "Converted" },
    { value: "lost", label: "Lost" },
  ];

  const columns = [
    {
      key: "name",

      label: "Lead",

      render: (lead) => {
        const handleClick = () => {
          router.push(`/dashboard/leads/${lead._id}`);
        };
        return (
          <div
            onClick={handleClick}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div
              className="
                flex h-11 w-11 items-center
                justify-center rounded-xl
                bg-gradient-to-br
                from-indigo-50 to-indigo-100
                text-indigo-600
                shrink-0
              "
            >
              <RiUserLine className="text-xl" />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 group-hover:underline transition-colors">
                {lead.name}
              </p>

              <p className="text-xs text-gray-500">
                {lead.email}
              </p>
            </div>
          </div>
        );
      },
    },

    {
      key: "source",

      label: "Source",

      render: (lead) => (
        <span
          className="
            rounded-xl bg-blue-50
            px-3 py-1 text-xs
            font-semibold text-blue-600
          "
        >
          {lead.source}
        </span>
      ),
    },

    {
      key: "interest",
      label: "Interest",
      render: (lead) => {
        const college = lead.collegeName || "N/A";
        const course = lead.courseInterest || lead.courseName || "N/A";
        return (
          <div>
            <p className="text-sm font-semibold text-gray-900">{college}</p>
            <p className="text-xs text-gray-500">{course}</p>
          </div>
        );
      },
    },

    {
      key: "status",
      label: "Status",
      render: (lead) => (
        <StatusBadge status={lead.status} />
      ),
    },
    {
      key: "score",
      label: "Score",
      render: (lead) => (
        <LeadTemperatureBadge score={lead.leadScore || 0} />
      ),
    },
    {
      key: "counselor",
      label: "Counselor",
      render: (lead) => (
        <span className="text-sm font-medium text-gray-700">
          {lead.assignedTo?.name || "Unassigned"}
        </span>
      ),
    },

    {
      key: "createdAt",

      label: "Created",

      render: (lead) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine className="text-base text-gray-400" />

          {new Date(
            lead.createdAt
          ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}
        </div>
      ),
    },

    {
      key: "actions",

      label: "Actions",

      render: (lead) => (
        <ActionButtons
          primaryAction={{
            label: "Edit",

            onClick: () => onEdit(lead),

            props: {
              size: "sm",

              className:
                "min-w-[95px] px-5 py-2.5 rounded-xl font-semibold",
            },
          }}
          secondaryActions={[
            {
              label: "Mark Converted",

              icon: (
                <RiCheckLine className="h-5 w-5" />
              ),

              onClick: () => {
                statusMutation.mutate({
                  id: lead._id,
                  status: "converted",
                });
              },
            },

            {
              type: "separator",
            },

            {
              label: "Delete Lead",

              icon: (
                <RiDeleteBinLine className="h-5 w-5" />
              ),

              onClick: () => {
                openConfirm({
                  title: "Delete Lead",
                  message: `Delete lead ${lead.name}?`,
                  onConfirm: () => deleteMutation.mutate(lead._id),
                  variant: "danger"
                });
              },
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        data={leads}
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
          {
            key: "source",
            label: "All Sources",
            options: [
              {
                value: "website",
                label: "Website",
              },
              {
                value: "referral",
                label: "Referral",
              },
              {
                value: "campaign",
                label: "Campaign",
              },
              {
                value: "manual",
                label: "Manual",
              },
              {
                value: "social",
                label: "Social",
              },
              {
                value: "google",
                label: "Google",
              },
              {
                value: "organic",
                label: "Organic",
              },
            ],
          },
        ]}
        filterValues={{
          status: params.status,
          source: params.source,
        }}
        onFilter={handleFilter}
        emptyMessage="No leads found"
        tableId="leads"
        showDetailPanel={false}
        onEdit={onEdit}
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

export default LeadList;