"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";

import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

import { getQueryById, addQueryReply } from "@/feature/support/api/support.service";

import {
  RiArrowLeftSLine,
  RiUserLine,
  RiTimeLine,
  RiQuestionAnswerLine,
  RiAppsLine,
  RiFlagLine,
  RiMailSendLine
} from "react-icons/ri";

export default function QueryDetailPage() {
  const { queryId } = useParams();
  const router = useRouter();
  const invalidate = useInvalidateQueries();
  const [query, setQuery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyMessage, setReplyMessage] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getQueryById(queryId);
        setQuery(data.data || data);
      } catch {
        // handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    if (queryId) fetch();
  }, [queryId]);

  const replyMutation = useMutation({
    mutationFn: ({ id, data }) => addQueryReply(id, data),
    onSuccess: (_, variables) => {
      invalidate(["support-queries"]);
      setReplyMessage("");
    }
  });

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  const priorityColors = {
    low: "bg-gray-100 text-gray-600",
    medium: "bg-amber-50 text-amber-600",
    high: "bg-rose-50 text-rose-600"
  };

  const statusColors = {
    open: "bg-blue-50 text-blue-600",
    in_progress: "bg-amber-50 text-amber-600",
    resolved: "bg-emerald-50 text-emerald-600",
    closed: "bg-gray-100 text-gray-600"
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        <RiArrowLeftSLine className="text-lg" />
        Back to Queries
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{query?.subject}</h2>
            <p className="text-sm text-gray-500 mt-1">Query #{query?._id || query?.id}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusColors[query?.status]}`}>
            {query?.status?.replace("_", " ")}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-3">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <RiUserLine className="text-sm" />
              <span className="text-xs font-medium">User</span>
            </div>
            <p className="text-sm font-semibold text-gray-900">{query?.userId?.name || query?.name || "N/A"}</p>
            <p className="text-xs text-gray-500">{query?.userId?.email || query?.email || "-"}</p>
            {query?.phone && <p className="text-xs text-gray-500 mt-1">📞 {query.phone}</p>}
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <RiAppsLine className="text-sm" />
              <span className="text-xs font-medium">Category</span>
            </div>
            <p className="text-sm font-semibold text-gray-900 capitalize">{query?.category || "-"}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <RiFlagLine className="text-sm" />
              <span className="text-xs font-medium">Priority</span>
            </div>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${priorityColors[query?.priority]}`}>
              {query?.priority}
            </span>
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <RiTimeLine className="text-sm" />
              <span className="text-xs font-medium">Created</span>
            </div>
            <p className="text-sm font-semibold text-gray-900">
              {query?.createdAt ? new Date(query.createdAt).toLocaleDateString() : "-"}
            </p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Message</h3>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{query?.message || "No message provided."}</p>
        </div>

        {/* Replies Section */}
        {query?.replies && query?.replies.length > 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <RiQuestionAnswerLine className="text-primary-600" />
              Replies
            </h3>
            <div className="space-y-4">
              {query.replies.map((reply, index) => (
                <div key={index} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <RiUserLine className="text-sm" />
                      <span className="font-semibold text-gray-900">{reply.sender?.name || 'Admin'}</span>
                    </div>
                    <span className={`text-xs font-medium ${reply.internal ? 'bg-amber-50 text-amber-600' : 'text-gray-500'} px-2 py-0.5 rounded`}>
                      {reply.internal ? 'Internal' : 'External'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {reply.createdAt ? new Date(reply.createdAt).toLocaleString() : '-'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap mt-2">{reply.message}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <p className="text-sm text-gray-500 text-center">No replies yet</p>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <RiQuestionAnswerLine className="text-primary-600" />
            Send Reply
          </h3>
          <textarea
            rows={4}
            placeholder="Write your reply..."
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-500 mb-4"
          />
          <div className="flex justify-end">
          <Button
            onClick={() => replyMutation.mutate({ id: queryId, data: { message: replyMessage, internal: false } })}
            loading={replyMutation.isPending}
            disabled={!replyMessage.trim()}
          >
            <RiMailSendLine />
            Send Reply
          </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
