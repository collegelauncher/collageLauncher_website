"use client";

import React, { useState } from "react";

import { useCollegeNotifications } from "../../hooks/useCollegeNotifications";
import { useMarkNotificationAsRead, useMarkAllNotificationsAsRead } from "../../hooks/useCollegeNotifications";
import NotificationsList from "./NotificationsList";
import NotificationFilters from "./NotificationFilters";
import MarkAllReadButton from "./MarkAllReadButton";
import { UnreadNotificationBadge } from "./UnreadNotificationBadge";
import { SearchInput } from "../shared/SearchInput";

const CollegeNotificationsPage = () => {
  const [selectedNotification, setSelectedNotification] = useState(null);
  const { data: notifications = [], isLoading, isError } = useCollegeNotifications();
  const markNotificationAsRead = useMarkNotificationAsRead();
  const markAllNotificationsAsRead = useMarkAllNotificationsAsRead();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
          <MarkAllReadButton onClick={markAllNotificationsAsRead} />
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load notifications. Please try again later.</p>
      </div>
    );
  }

  // Ensure notifications is an array
  const notificationsArray = Array.isArray(notifications) ? notifications : [];
  const unreadCount = notificationsArray.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
          <p className="text-sm text-gray-500">
            You have {unreadCount} {unreadCount === 1 ? "unread notification" : "unread notifications"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <UnreadNotificationBadge count={unreadCount} />
          <MarkAllReadButton 
            onClick={markAllNotificationsAsRead} 
            disabled={unreadCount === 0}
          />
        </div>
      </div>

      <div className="space-y-4">
        <NotificationFilters />
        <SearchInput 
          placeholder="Search notifications..." 
          className="w-full"
        />
        <NotificationsList 
          notifications={notifications} 
          onMarkAsRead={markNotificationAsRead}
          onView={setSelectedNotification}
        />
      </div>

      {/* Notification Details Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-lg p-0 overflow-hidden border-none shadow-2xl">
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
                <span className={`px-2 py-0.5 rounded-md font-semibold ${selectedNotification.isRead ? "bg-gray-100 text-gray-600" : "bg-blue-100 text-blue-700"}`}>
                  {selectedNotification.isRead ? "Read" : "Unread"}
                </span>
              </div>

              {/* Close Button */}
              <div className="pt-2">
                <button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-2xl transition-colors"
                  onClick={() => setSelectedNotification(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollegeNotificationsPage;