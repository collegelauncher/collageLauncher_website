"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import DataTable from "@/shared/components/ui/DataTable";
import ActionButtons from "@/shared/components/ui/ActionButtons";

import {
  RiNotificationLine,
  RiHistoryLine,
  RiAddLine,
  RiDownloadLine,
  RiSendPlaneLine,
  RiDeleteBinLine,
  RiCheckLine,
  RiInformationLine,
  RiAlertLine,
  RiErrorWarningLine,
  RiCheckboxCircleLine
} from "react-icons/ri";

import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  deleteNotification,
  createNotification,
  exportNotifications,
  getActivityLogs,
  exportActivityLogs
} from "@/feature/notifications/api/notification.service";

const NotificationsPage = () => {
  const [activeTab, setActiveTab] = useState("notifications");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);

  const [newNotification, setNewNotification] = useState({
    title: "",
    message: "",
    type: "info",
    recipients: "all"
  });

  const invalidate = useInvalidateQueries();

  // ---------------- Queries ----------------

  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ["notifications-list"],
    queryFn: () => getNotifications({ page: 1, limit: 20 })
  });

  const { data: unreadCount } = useQuery({
    queryKey: ["unread-count"],
    queryFn: getUnreadCount
  });

  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ["activity-logs"],
    queryFn: () => getActivityLogs({ page: 1, limit: 20 })
  });

  // ---------------- Mutations ----------------

  const markAsReadMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => {
      invalidate(["notifications-list"]);
      invalidate(["unread-count"]);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNotification,
    onSuccess: () => {
      invalidate(["notifications-list"]);
      invalidate(["unread-count"]);
    }
  });

  const createNotificationMutation = useMutation({
    mutationFn: createNotification,
    onSuccess: () => {
      invalidate(["notifications-list"]);

      setIsModalOpen(false);

      setNewNotification({
        title: "",
        message: "",
        type: "info",
        recipients: "all"
      });
    }
  });

  const exportMutation = useMutation({
    mutationFn: async ({ exportFn, filename }) => {
      const blob = await exportFn({});

      const url = window.URL.createObjectURL(new Blob([blob]));

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        `${filename}_${new Date().getTime()}.csv`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();
    }
  });

  // ---------------- Handlers ----------------

  const handleSendNotification = () => {
    createNotificationMutation.mutate(newNotification);
  };

  // ---------------- UI Helpers ----------------

  const typeColors = {
    info: "bg-blue-100 text-blue-700",
    warning: "bg-amber-100 text-amber-700",
    alert: "bg-red-100 text-red-700",
    success: "bg-green-100 text-green-700",
    system: "bg-purple-100 text-purple-700",
    application: "bg-indigo-100 text-indigo-700",
    payment: "bg-emerald-100 text-emerald-700",
    commission: "bg-teal-100 text-teal-700",
    kyc: "bg-cyan-100 text-cyan-700",
    lead: "bg-orange-100 text-orange-700",
    bulk: "bg-blue-100 text-blue-700",
    scheduled: "bg-pink-100 text-pink-700"
  };

  const typeIcons = {
    info: RiInformationLine,
    warning: RiAlertLine,
    alert: RiErrorWarningLine,
    success: RiCheckboxCircleLine,
    system: RiNotificationLine,
    application: RiNotificationLine,
    payment: RiNotificationLine,
    commission: RiNotificationLine,
    kyc: RiNotificationLine,
    lead: RiNotificationLine,
    bulk: RiNotificationLine,
    scheduled: RiNotificationLine
  };

  const tabs = [
    {
      id: "notifications",
      label: "Notifications",
      icon: RiNotificationLine
    },
    {
      id: "logs",
      label: "Activity Logs",
      icon: RiHistoryLine
    }
  ];

  // ---------------- DataTable Columns ----------------

  const notificationColumns = [
    {
      key: "title",
      label: "Notification",
      render: (row) => {
        const Icon = typeIcons[row.type] || RiInformationLine;

        return (
          <div className="flex items-start gap-3">
            <div
              className={`h-10 w-10 rounded-xl flex items-center justify-center ${typeColors[row.type]}`}
            >
              <Icon className="text-lg" />
            </div>

            <div>
              <p className="font-semibold text-gray-900">
                {row.title}
              </p>

              <p className="text-xs text-gray-500 line-clamp-1">
                {row.message}
              </p>
            </div>
          </div>
        );
      }
    },

    {
      key: "type",
      label: "Type",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${typeColors[row.type]}`}
        >
          {row.type}
        </span>
      )
    },

    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${row.read
            ? "bg-gray-100 text-gray-700"
            : "bg-primary-100 text-primary-700"
            }`}
        >
          {row.read ? "Read" : "Unread"}
        </span>
      )
    },

    {
      key: "createdAt",
      label: "Created",
      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.createdAt
            ? new Date(row.createdAt).toLocaleDateString()
            : "-"}
        </span>
      )
    },

    {
      key: "actions",
      label: "Actions",
      width: "120px",
      render: (row) => (
        <ActionButtons
          actions={[
            {
              label: "View",
              icon: <RiInformationLine />,
              onClick: () => {
                setSelectedNotification(row);
                if (!row.read) {
                  markAsReadMutation.mutate(row.id);
                }
              }
            },
            ...(!row.read
              ? [
                {
                  label: "Mark as Read",
                  icon: <RiCheckLine />,
                  onClick: () =>
                    markAsReadMutation.mutate(row.id)
                }
              ]
              : []),

            {
              label: "Delete",
              icon: <RiDeleteBinLine />,
              variant: "danger",
              onClick: () => deleteMutation.mutate(row.id)
            }
          ]}
        />
      )
    }
  ];

  const logsColumns = [
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <div>
          <p className="font-semibold text-gray-900">
            {row.action}
          </p>
        </div>
      )
    },

    {
      key: "user",
      label: "User",
      render: (row) => (
        <div className="text-sm font-medium text-gray-700">
          {row.user?.name || "System"}
        </div>
      )
    },

    {
      key: "resource",
      label: "Resource",
      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.resource}
        </span>
      )
    },

    {
      key: "createdAt",
      label: "Created",
      render: (row) => (
        <span className="text-sm text-gray-600">
          {row.createdAt
            ? new Date(row.createdAt).toLocaleDateString()
            : "-"}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Notifications Center
          </h1>

          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage platform notifications and monitor activity
            logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() =>
              exportMutation.mutate({
                exportFn:
                  activeTab === "notifications"
                    ? exportNotifications
                    : exportActivityLogs,
                filename: activeTab
              })
            }
            loading={exportMutation.isPending}
          >
            <RiDownloadLine />
            Export
          </Button>

          <Button onClick={() => setIsModalOpen(true)}>
            <RiAddLine />
            Send Notification
          </Button>
        </div>
      </div>

      {/* Tabs */}

      <div className="border-b border-gray-200">
        <nav className="flex items-center gap-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${activeTab === tab.id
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

      {/* Stats */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-3xl font-black text-primary-600">
            {notificationsLoading
              ? "..."
              : notifications?.data?.length || 0}
          </p>

          <p className="text-sm text-gray-500 mt-1">
            Total Notifications
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-3xl font-black text-red-600">
            {unreadCount?.count || 0}
          </p>

          <p className="text-sm text-gray-500 mt-1">
            Unread
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-3xl font-black text-green-600">
            {notificationsLoading
              ? "..."
              : notifications?.data?.filter((n) => n.read)
                .length || 0}
          </p>

          <p className="text-sm text-gray-500 mt-1">
            Read
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-3xl font-black text-amber-600">
            {logsLoading ? "..." : logs?.data?.length || 0}
          </p>

          <p className="text-sm text-gray-500 mt-1">
            Activity Logs
          </p>
        </Card>
      </div>

      {/* Notifications Table */}

      {activeTab === "notifications" && (
        <DataTable
          tableId="notifications-table"
          data={notifications?.data || []}
          columns={notificationColumns}
          isLoading={notificationsLoading}
          emptyMessage="No notifications found"
        />
      )}

      {/* Logs Table */}

      {activeTab === "logs" && (
        <DataTable
          tableId="logs-table"
          data={logs?.data || []}
          columns={logsColumns}
          isLoading={logsLoading}
          emptyMessage="No activity logs found"
        />
      )}

      {/* Create Notification Modal */}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
          <Card className="w-full max-w-2xl p-0 overflow-hidden border-none shadow-2xl">
            {/* Header */}

            <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-black text-gray-900">
                  Send Notification
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Create and send platform notification
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="h-10 w-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-all"
              >
                ✕
              </button>
            </div>

            {/* Body */}

            <div className="p-7 space-y-5">
              <Input
                label="Title"
                placeholder="Enter notification title"
                value={newNotification.title}
                onChange={(e) =>
                  setNewNotification({
                    ...newNotification,
                    title: e.target.value
                  })
                }
              />

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Message
                </label>

                <textarea
                  rows={5}
                  placeholder="Enter notification message..."
                  value={newNotification.message}
                  onChange={(e) =>
                    setNewNotification({
                      ...newNotification,
                      message: e.target.value
                    })
                  }
                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Type
                  </label>

                  <select
                    value={newNotification.type}
                    onChange={(e) =>
                      setNewNotification({
                        ...newNotification,
                        type: e.target.value
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all"
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="alert">Alert</option>
                    <option value="success">Success</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Recipients
                  </label>

                  <select
                    value={newNotification.recipients}
                    onChange={(e) =>
                      setNewNotification({
                        ...newNotification,
                        recipients: e.target.value
                      })
                    }
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all"
                  >
                    <option value="all">All Users</option>
                    <option value="student">Students</option>
                    <option value="agent">Agents</option>
                    <option value="counselor">Counselors</option>
                    <option value="college">Colleges</option>
                    <option value="finance">Finance</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>

              {/* Footer */}

              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>

                <Button
                  className="flex-1"
                  loading={createNotificationMutation.isPending}
                  onClick={handleSendNotification}
                >
                  <RiSendPlaneLine />
                  Send Notification
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* View Notification Details Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
          <Card className="w-full max-w-lg p-0 overflow-hidden border-none shadow-2xl bg-white rounded-3xl">
            {/* Header */}
            <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${typeColors[selectedNotification.type] || "bg-blue-100 text-blue-700"}`}>
                  {React.createElement(typeIcons[selectedNotification.type] || RiInformationLine, { className: "text-lg" })}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Notification Details
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5 capitalize">
                    Type: {selectedNotification.type}
                  </p>
                </div>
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
                <h3 className="text-lg font-bold text-gray-900 mt-1">
                  {selectedNotification.title}
                </h3>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Message</p>
                <div className="text-sm text-gray-600 mt-1 bg-gray-50 p-4 rounded-2xl border border-gray-100 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {selectedNotification.message}
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-gray-400 pt-2 border-t border-gray-100">
                <p>Sent: {selectedNotification.createdAt ? new Date(selectedNotification.createdAt).toLocaleString() : "-"}</p>
                <span className={`px-2 py-0.5 rounded-md font-semibold ${selectedNotification.read ? "bg-gray-100 text-gray-600" : "bg-primary-100 text-primary-700"}`}>
                  {selectedNotification.read ? "Read" : "Unread"}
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
};

export default NotificationsPage;
