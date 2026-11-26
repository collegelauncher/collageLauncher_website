"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";

import {
  RiTicketLine,
  RiAddLine,
  RiDownloadLine,
  RiReplyLine,
  RiSaveLine,
  RiMore2Fill,
  RiEditLine,
  RiDeleteBinLine,
  RiCheckLine,
  RiTimeLine,
  RiCloseCircleLine
} from "react-icons/ri";

import {
  getTickets,
  createTicket,
  updateTicketStatus,
  addTicketReply,
  deleteTicket,
  exportTickets
} from "@/feature/support/api/support.service";

const SupportPage = () => {
  const invalidate = useInvalidateQueries();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const [newTicket, setNewTicket] = useState({
    subject: "",
    description: "",
    category: "general",
    priority: "medium"
  });

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ["support-tickets"],
    queryFn: () => getTickets({ page: 1, limit: 50 })
  });

  const tickets = ticketsData?.data || [];

  const createTicketMutation = useMutation({
    mutationFn: createTicket,
     onSuccess: () => {
       invalidate(["support-tickets"]);

       setIsModalOpen(false);

       setNewTicket({
         subject: "",
         description: "",
         category: "general",
         priority: "medium"
       });
     }
  });

  const updateStatusMutation = useMutation({
     mutationFn: ({ id, status }) => updateTicketStatus(id, status),
     onSuccess: () => {
       invalidate(["support-tickets"]);
     }
  });

  const addReplyMutation = useMutation({
    mutationFn: ({ id, data }) => addTicketReply(id, data),
     onSuccess: () => {
       invalidate(["support-tickets"]);

       setReplyMessage("");
       setSelectedTicket(null);
       setIsReplyModalOpen(false);
     }
  });

  const deleteTicketMutation = useMutation({
    mutationFn: deleteTicket,
    onSuccess: () => {
      invalidate(["support-tickets"]);
    }
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const blob = await exportTickets({});

      const url = window.URL.createObjectURL(new Blob([blob]));

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        `tickets_${new Date().getTime()}.csv`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();
    }
  });

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        ticket.subject?.toLowerCase().includes(search.toLowerCase()) ||
        ticket.category?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter
        ? ticket.status === statusFilter
        : true;

      const matchesPriority = priorityFilter
        ? ticket.priority === priorityFilter
        : true;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  const handleCreateTicket = () => {
    createTicketMutation.mutate(newTicket);
  };

  const handleReply = () => {
    if (!selectedTicket || !replyMessage) return;

    addReplyMutation.mutate({
      id: selectedTicket.ticketId || selectedTicket._id || selectedTicket.id,
      data: {
        message: replyMessage,
        internal: false
      }
    });
  };

  const statusColors = {
    open: "bg-blue-50 text-blue-600 border border-blue-100",
    in_progress: "bg-amber-50 text-amber-600 border border-amber-100",
    resolved: "bg-emerald-50 text-emerald-600 border border-emerald-100",
    closed: "bg-gray-100 text-gray-600 border border-gray-200"
  };

  const priorityColors = {
    low: "bg-gray-100 text-gray-600 border border-gray-200",
    medium: "bg-amber-50 text-amber-600 border border-amber-100",
    high: "bg-rose-50 text-rose-600 border border-rose-100"
  };

  const columns = [
    {
      key: "subject",
      label: "Ticket",
      render: (ticket) => {
        const ticketId = ticket.ticketId || ticket._id || ticket.id;
        return (
          <Link
            href={`/dashboard/support/tickets/${ticketId}`}
            className="block space-y-1 hover:opacity-75 transition-opacity"
          >
            <p className="font-semibold text-primary-600 line-clamp-1 hover:underline">
              {ticket.subject}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {ticket.category}
            </p>
          </Link>
        );
      }
    },

    {
      key: "priority",
      label: "Priority",
      render: (ticket) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wide ${priorityColors[ticket.priority]}`}
        >
          {ticket.priority}
        </span>
      )
    },

    {
      key: "status",
      label: "Status",
      render: (ticket) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wide ${statusColors[ticket.status]}`}
        >
          {ticket.status?.replace("_", " ")}
        </span>
      )
    },

    {
      key: "createdAt",
      label: "Created",
      render: (ticket) => (
        <p className="text-sm font-medium text-gray-600">
          {ticket.createdAt
            ? new Date(ticket.createdAt).toLocaleDateString()
            : "-"}
        </p>
      )
    },

    {
      key: "actions",
      label: "Actions",
      render: (ticket) => {
        const ticketId = ticket.ticketId || ticket._id || ticket.id;

        return (
          <ActionButtons
            buttonClassName="!p-2"
            items={[
              {
                label: "Reply",
                icon: <RiReplyLine />,
                onClick: () => {
                  setSelectedTicket(ticket);
                  setIsReplyModalOpen(true);
                }
              },

              {
                label: "Mark In Progress",
                icon: <RiTimeLine />,
                onClick: () =>
                  updateStatusMutation.mutate({
                    id: ticketId,
                    status: "in_progress"
                  })
              },

              {
                label: "Mark Resolved",
                icon: <RiCheckLine />,
                onClick: () =>
                  updateStatusMutation.mutate({
                    id: ticketId,
                    status: "resolved"
                  })
              },

              {
                label: "Close Ticket",
                icon: <RiCloseCircleLine />,
                onClick: () =>
                  updateStatusMutation.mutate({
                    id: ticketId,
                    status: "closed"
                  })
              },

              {
                label: "Delete",
                icon: <RiDeleteBinLine />,
                variant: "danger",
                onClick: () => deleteTicketMutation.mutate(ticketId)
              }
            ]}
          >
            <RiMore2Fill className="text-lg" />
          </ActionButtons>
        );
      }
    }
  ];

  const stats = [
    {
      title: "Open",
      value: tickets.filter((t) => t.status === "open").length
    },
    {
      title: "In Progress",
      value: tickets.filter((t) => t.status === "in_progress").length
    },
    {
      title: "Resolved",
      value: tickets.filter((t) => t.status === "resolved").length
    },
    {
      title: "Total",
      value: tickets.length
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-gray-900">
            Support Center
          </h1>

          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage support tickets and customer inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => exportMutation.mutate()}
            loading={exportMutation.isPending}
          >
            <RiDownloadLine />
            Export CSV
          </Button>

          <Button onClick={() => setIsModalOpen(true)}>
            <RiAddLine />
            Create Ticket
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item, index) => (
          <Card
            key={index}
            className="p-6 border border-gray-100 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                  {item.title}
                </p>

                <p className="text-3xl font-black text-gray-900 mt-2">
                  {isLoading ? "..." : item.value}
                </p>
              </div>

              <div className="h-12 w-12 rounded-2xl bg-primary-50 flex items-center justify-center">
                <RiTicketLine className="text-primary-600 text-2xl" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* DataTable */}
      <DataTable
        tableId="support-tickets"
        data={filteredTickets}
        columns={columns}
        isLoading={isLoading}
        searchValue={search}
        onSearch={(e) => setSearch(e.target.value)}
        searchPlaceholder="Search tickets..."
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { label: "Open", value: "open" },
              { label: "In Progress", value: "in_progress" },
              { label: "Resolved", value: "resolved" },
              { label: "Closed", value: "closed" }
            ]
          },

          {
            key: "priority",
            label: "Priority",
            options: [
              { label: "Low", value: "low" },
              { label: "Medium", value: "medium" },
              { label: "High", value: "high" }
            ]
          }
        ]}
        filterValues={{
          status: statusFilter,
          priority: priorityFilter
        }}
        onFilter={(key, value) => {
          if (key === "status") setStatusFilter(value);

          if (key === "priority") setPriorityFilter(value);
        }}
        emptyMessage="No support tickets found"
      />

      {/* Create Ticket Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
          <Card className="w-full max-w-2xl p-0 overflow-hidden border-none shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-2xl font-black text-gray-900">
                  Create Ticket
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Submit a new support request.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="h-10 w-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              <Input
                label="Subject"
                placeholder="Enter ticket subject"
                value={newTicket.subject}
                onChange={(e) =>
                  setNewTicket({
                    ...newTicket,
                    subject: e.target.value
                  })
                }
              />

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  rows={5}
                  placeholder="Write ticket description..."
                  value={newTicket.description}
                  onChange={(e) =>
                    setNewTicket({
                      ...newTicket,
                      description: e.target.value
                    })
                  }
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Category
                  </label>

                  <select
                    value={newTicket.category}
                    onChange={(e) =>
                      setNewTicket({
                        ...newTicket,
                        category: e.target.value
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500"
                  >
                    <option value="general">General</option>
                    <option value="technical">Technical</option>
                    <option value="payment">Payment</option>
                    <option value="account">Account</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Priority
                  </label>

                  <select
                    value={newTicket.priority}
                    onChange={(e) =>
                      setNewTicket({
                        ...newTicket,
                        priority: e.target.value
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>

                <Button
                  onClick={handleCreateTicket}
                  loading={createTicketMutation.isPending}
                >
                  <RiSaveLine />
                  Create Ticket
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Reply Modal */}
      {isReplyModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
          <Card className="w-full max-w-2xl p-0 overflow-hidden border-none shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-2xl font-black text-gray-900">
                  Reply Ticket
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {selectedTicket.subject}
                </p>
              </div>

              <button
                onClick={() => setIsReplyModalOpen(false)}
                className="h-10 w-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Reply Message
                </label>

                <textarea
                  rows={5}
                  placeholder="Write your reply..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsReplyModalOpen(false)}
                >
                  Cancel
                </Button>

                <Button
                  onClick={handleReply}
                  loading={addReplyMutation.isPending}
                >
                  <RiReplyLine />
                  Send Reply
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SupportPage;