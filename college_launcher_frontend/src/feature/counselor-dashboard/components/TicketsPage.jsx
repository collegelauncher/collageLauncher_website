"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCounselorTickets,
  useCounselorTicket,
  useReplyToTicket,
} from "../hooks/useCounselor";
import { useTableParams } from "@/shared/hooks/useTableParams";
import DataTable from "@/shared/components/ui/DataTable";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Modal from "@/shared/components/common/Model";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import { formatDate } from "@/utils/helpers";
import { RiCustomerServiceLine, RiLoader4Line, RiArrowLeftLine, RiSendPlane2Line } from "react-icons/ri";

// ─── Ticket Detail ────────────────────────────────────────────────────────────
function TicketDetail({ ticketId, onBack }) {
  const { data: ticketData, isLoading, isError } = useCounselorTicket(ticketId);
  const ticket = ticketData?.data;
  const replyMutation = useReplyToTicket(ticketId);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onReply = (values) => {
    replyMutation.mutate(values, { onSuccess: () => reset() });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RiLoader4Line className="animate-spin text-4xl text-primary-600" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-red-500 font-medium">Failed to load ticket details.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors">
          Back to Tickets
        </button>
      </div>
    );
  }

  if (!ticket) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
      >
        <RiArrowLeftLine />
        Back to Tickets
      </button>

      {/* Ticket Header */}
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{ticket.subject}</h2>
            <p className="text-sm text-gray-500 mt-1">{ticket.description}</p>
            <p className="text-xs text-gray-400 mt-2">
              From: {ticket.createdBy?.name} · {ticket.createdBy?.email}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <StatusBadge status={ticket.status} size="sm" />
            <span className="text-xs text-gray-400 capitalize">{ticket.priority} priority</span>
          </div>
        </div>
      </Card>

      {/* Replies */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Conversation</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {!ticket.replies?.length ? (
            <p className="text-sm text-gray-400 px-6 py-6 text-center">No replies yet</p>
          ) : (
            ticket.replies.map((reply, i) => (
              <div key={i} className="px-6 py-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900">{reply.repliedBy?.name}</span>
                  <span className="text-xs text-gray-400 capitalize">({reply.repliedBy?.role})</span>
                  <span className="text-xs text-gray-400 ml-auto">{formatDate(reply.repliedAt)}</span>
                </div>
                <p className="text-sm text-gray-700">{reply.message}</p>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Reply Form */}
      {ticket.status !== "closed" && (
        <Card>
          <h3 className="font-medium text-gray-900 mb-4">Reply</h3>
          <form onSubmit={handleSubmit(onReply)} className="space-y-3">
            <textarea
              rows={4}
              placeholder="Type your reply..."
              className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 resize-none"
              {...register("message", { required: "Message is required" })}
            />
            {errors.message && <p className="text-sm text-red-500">{errors.message.message}</p>}
            <div className="flex justify-end">
              <Button type="submit" loading={replyMutation.isPending}>
                <RiSendPlane2Line /> Send Reply
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}

// ─── Tickets List ─────────────────────────────────────────────────────────────
export default function TicketsPage() {
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const { params, queryParams, handleFilter, handlePageChange } = useTableParams();
  const { data: ticketListResponse, isLoading } = useCounselorTickets(queryParams);
  const ticketListData = ticketListResponse?.data || {};

  if (selectedTicketId) {
    return <TicketDetail ticketId={selectedTicketId} onBack={() => setSelectedTicketId(null)} />;
  }

  const columns = [
    {
      key: "subject",
      label: "Ticket",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
            <RiCustomerServiceLine className="text-orange-500 text-sm" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{row.subject}</p>
            <p className="text-xs text-gray-400">{row.createdBy?.name}</p>
          </div>
        </div>
      ),
    },
    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    {
      key: "priority",
      label: "Priority",
      render: (row) => (
        <span className={`text-xs font-semibold capitalize px-2 py-1 rounded-lg ${
          row.priority === "high" ? "bg-red-50 text-red-600" :
          row.priority === "medium" ? "bg-amber-50 text-amber-600" :
          "bg-gray-50 text-gray-600"
        }`}>
          {row.priority}
        </span>
      ),
    },
    { key: "createdAt", label: "Created", render: (row) => <span className="text-sm text-gray-500">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
        <p className="text-sm text-gray-500 mt-1">View and respond to student support tickets</p>
      </div>

      <DataTable
        data={ticketListData?.data || []}
        columns={columns}
        isLoading={isLoading}
        totalItems={ticketListData?.pagination?.total || 0}
        totalPages={ticketListData?.pagination?.totalPages || 1}
        currentPage={params.page}
        itemsPerPage={params.limit}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "open", label: "Open" },
              { value: "in_progress", label: "In Progress" },
              { value: "resolved", label: "Resolved" },
              { value: "closed", label: "Closed" },
            ],
          },
        ]}
        filterValues={{ status: params.status }}
        onFilter={handleFilter}
        onPageChange={handlePageChange}
        onRowClick={(row) => row && setSelectedTicketId(row._id)}
        emptyMessage="No tickets found"
        tableId="tickets"
      />
    </div>
  );
}
