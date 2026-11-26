"use client";

import React from "react";
import {
  useFinanceNotifications,
  useMarkFinanceNotificationRead,
  useMarkAllFinanceNotificationsRead,
} from "../hooks/useFinance";
import { NOTIFICATION_TYPE_OPTIONS } from "../constants/financeDashboard";
import { useTableParams } from "@/shared/hooks/useTableParams";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import { formatDate } from "@/utils/helpers";
import {
  RiNotificationLine,
  RiCheckLine,
  RiCheckDoubleLine,
} from "react-icons/ri";

export default function FinanceNotificationsPage() {
  const [selectedNotification, setSelectedNotification] = React.useState(null);
  const { params, queryParams, handleFilter, handlePageChange } =
    useTableParams({ limit: 20 });
  const { data, isLoading } = useFinanceNotifications(queryParams);
  const markRead = useMarkFinanceNotificationRead();
  const markAll  = useMarkAllFinanceNotificationsRead();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">
            Stay updated with finance activity
          </p>
        </div>
        {(data?.data?.unreadCount ?? 0) > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAll.mutate()}
            loading={markAll.isPending}
          >
            <RiCheckDoubleLine /> Mark All Read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value: "",       label: "All" },
          { value: "unread", label: "Unread" },
          { value: "read",   label: "Read" },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => handleFilter("status", opt.value || undefined)}
            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
              (params.status || "") === opt.value
                ? "bg-primary-50 border-primary-300 text-primary-700"
                : "border-gray-200 text-gray-600 hover:border-gray-300"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin text-4xl text-primary-600">⏳</div>
        </div>
      ) : (
        <Card padding={false}>
          {!data?.data?.data?.length ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <RiNotificationLine className="text-5xl text-gray-200" />
              <p className="text-gray-500">No notifications</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {data.data.data.map((n) => (
                <div
                  key={n._id}
                  className={`flex items-start gap-4 px-6 py-4 transition-colors cursor-pointer ${
                    !n.isRead ? "bg-primary-50/30" : "hover:bg-gray-50/50"
                  }`}
                  onClick={() => {
                    setSelectedNotification(n);
                    if (!n.isRead) {
                      markRead.mutate(n._id);
                    }
                  }}
                >
                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      !n.isRead
                        ? "bg-primary-100 text-primary-600"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <RiNotificationLine className="text-sm" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm ${
                        !n.isRead
                          ? "font-medium text-gray-900"
                          : "text-gray-600"
                      }`}
                    >
                      {n.title && (
                        <span className="font-semibold">{n.title}: </span>
                      )}
                      {n.message}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-gray-400">
                        {formatDate(n.createdAt)}
                      </p>
                      {n.type && (
                        <span className="text-xs text-gray-400 capitalize bg-gray-100 px-2 py-0.5 rounded-md">
                          {n.type}
                        </span>
                      )}
                    </div>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => markRead.mutate(n._id)}
                      className="shrink-0 p-1.5 rounded-lg hover:bg-primary-100 text-primary-500 transition-colors"
                      title="Mark as read"
                    >
                      <RiCheckLine className="text-sm" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {data?.data?.pagination?.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100 flex justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={params.page === 1}
                onClick={() => handlePageChange(params.page - 1)}
              >
                Previous
              </Button>
              <span className="px-3 py-1 text-sm text-gray-500 self-center">
                {params.page} / {data.data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={params.page >= data.data.pagination.totalPages}
                onClick={() => handlePageChange(params.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Notification Details Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
          <Card className="w-full max-w-lg p-0 overflow-hidden border-none shadow-2xl bg-white rounded-3xl">
            {/* Header */}
            <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100 bg-gray-50/50">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Notification Details
                </h2>
                <p className="text-xs text-gray-400 mt-0.5 capitalize">
                  Type: {selectedNotification.type || "system"}
                </p>
              </div>
              <button
                onClick={() => setSelectedNotification(null)}
                className="h-10 w-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-all font-bold"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-7 space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Title</p>
                <h3 className="text-base font-bold text-gray-900 mt-1">
                  {selectedNotification.title || "Notification"}
                </h3>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Message</p>
                <div className="text-sm text-gray-600 mt-1 bg-gray-50 p-4 rounded-2xl border border-gray-100 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {selectedNotification.message || "No message available"}
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-gray-400 pt-2 border-t border-gray-100">
                <p>Sent: {selectedNotification.createdAt ? new Date(selectedNotification.createdAt).toLocaleString("en-IN") : "Recently"}</p>
                <span className={`px-2 py-0.5 rounded-md font-semibold ${selectedNotification.isRead ? "bg-gray-100 text-gray-600" : "bg-primary-100 text-primary-700"}`}>
                  {selectedNotification.isRead ? "Read" : "Unread"}
                </span>
              </div>

              {/* Close Button */}
              <div className="pt-2">
                <Button
                  className="w-full"
                  onClick={() => setSelectedNotification(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
