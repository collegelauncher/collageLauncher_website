"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";
import Input from "@/shared/components/ui/Input";
import Select from "@/shared/components/ui/Select";

import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

import { getQueries, addQueryReply } from "@/feature/support/api/support.service";

import {
  RiQuestionAnswerLine,
  RiAddLine,
  RiDownloadLine,
  RiReplyLine,
  RiCheckLine,
  RiTimeLine,
  RiCloseCircleLine,
  RiArrowLeftSLine
} from "react-icons/ri";

export default function QueriesPage() {
  const router = useRouter();
  const invalidate = useInvalidateQueries();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");

  const { data: queriesData, isLoading } = useQuery({
    queryKey: ["support-queries"],
    queryFn: () => getQueries({ page: 1, limit: 50 })
  });

  const queries = queriesData?.data || [];

  const addReplyMutation = useMutation({
    mutationFn: ({ id, data }) => addQueryReply(id, data),
    onSuccess: () => {
      invalidate(["support-queries"]);
      setReplyMessage("");
      setSelectedQuery(null);
      setIsReplyModalOpen(false);
    }
  });

  const filteredQueries = useMemo(() => {
    return queries.filter((query) => {
      const matchesSearch =
        query.subject?.toLowerCase().includes(search.toLowerCase()) ||
        query.message?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter ? query.status === statusFilter : true;
      const matchesCategory = categoryFilter ? query.category === categoryFilter : true;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [queries, search, statusFilter, categoryFilter]);

  const handleReply = () => {
    if (!selectedQuery || !replyMessage) return;
    addReplyMutation.mutate({
      id: selectedQuery.queryId || selectedQuery._id || selectedQuery.id,
      data: { message: replyMessage, internal: false }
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
      label: "Query",
      render: (query) => (
        <div
          className="space-y-1 cursor-pointer"
          onClick={() => router.push(`/dashboard/support/queries/${query.queryId || query._id || query.id}`)}
        >
          <p className="font-semibold text-gray-900 line-clamp-1 hover:text-primary-600">
            {query.subject}
          </p>
          <p className="text-xs text-gray-500 capitalize">{query.category}</p>
        </div>
      )
    },
    {
      key: "priority",
      label: "Priority",
      render: (query) => (
        <span className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wide ${priorityColors[query.priority]}`}>
          {query.priority}
        </span>
      )
    },
    {
      key: "status",
      label: "Status",
      render: (query) => (
        <span className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wide ${statusColors[query.status]}`}>
          {query.status?.replace("_", " ")}
        </span>
      )
    },
    {
      key: "createdAt",
      label: "Created",
      render: (query) => (
        <p className="text-sm font-medium text-gray-600">
          {query.createdAt ? new Date(query.createdAt).toLocaleDateString() : "-"}
        </p>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (query) => {
        const queryId = query.queryId || query._id || query.id;
        return (
          <ActionButtons
            primaryAction={{
              label: "Reply",
              props: { size: "sm", variant: "outline", className: "min-w-[90px] !px-4 !py-2 text-xs font-semibold" },
              onClick: () => { setSelectedQuery(query); setIsReplyModalOpen(true); }
            }}
            secondaryActions={[
              {
                label: "View Detail",
                icon: <RiQuestionAnswerLine />,
                onClick: () => router.push(`/dashboard/support/queries/${queryId}`)
              },
              ...(query.status === "open"
                ? [{
                  label: "Mark In Progress",
                  icon: <RiTimeLine />,
                  onClick: () => addReplyMutation.mutate({ id: queryId, data: { message: "Marking as in progress", internal: true } })
                }]
                : []),
              ...(query.status === "in_progress"
                ? [{
                  label: "Resolve",
                  icon: <RiCheckLine />,
                  onClick: () => addReplyMutation.mutate({ id: queryId, data: { message: "Resolving query", internal: true } })
                }]
                : [])
            ]}
          />
        );
      }
    }
  ];

  const stats = [
    { title: "Open", value: queries.filter((q) => q.status === "open").length },
    { title: "In Progress", value: queries.filter((q) => q.status === "in_progress").length },
    { title: "Resolved", value: queries.filter((q) => q.status === "resolved").length },
    { title: "Total", value: queries.length }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-gray-900">Support Queries</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage customer support queries and inquiries.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item, index) => (
          <Card key={index} className="p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">{item.title}</p>
                <p className="text-3xl font-black text-gray-900 mt-2">{isLoading ? "..." : item.value}</p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-primary-50 flex items-center justify-center">
                <RiQuestionAnswerLine className="text-primary-600 text-2xl" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <DataTable
        tableId="support-queries"
        data={filteredQueries}
        columns={columns}
        isLoading={isLoading}
        searchValue={search}
        onSearch={(e) => setSearch(e.target.value)}
        searchPlaceholder="Search queries..."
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
            key: "category",
            label: "Category",
            options: [
              { label: "General", value: "general" },
              { label: "Technical", value: "technical" },
              { label: "Payment", value: "payment" },
              { label: "Account", value: "account" }
            ]
          }
        ]}
        filterValues={{ status: statusFilter, category: categoryFilter }}
        onFilter={(key, value) => {
          if (key === "status") setStatusFilter(value);
          if (key === "category") setCategoryFilter(value);
        }}
        emptyMessage="No support queries found"
      />

      {isReplyModalOpen && selectedQuery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
          <Card className="w-full max-w-2xl p-0 overflow-hidden border-none shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-2xl font-black text-gray-900">Reply to Query</h2>
                <p className="text-sm text-gray-500 mt-1">{selectedQuery.subject}</p>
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
                <label className="text-sm font-semibold text-gray-700">Reply Message</label>
                <textarea
                  rows={5}
                  placeholder="Write your reply..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsReplyModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleReply} loading={addReplyMutation.isPending}>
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
}
