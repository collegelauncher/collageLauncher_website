"use client";

import NotificationCard from "./NotificationCard";
import { EmptyState } from "../shared/EmptyState";

const NotificationsList = ({ notifications, onMarkAsRead, onView }) => {
  if (notifications.length === 0) {
    return (
      <EmptyState>
        <p className="text-gray-500">No notifications found.</p>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id || notification._id}
          notification={notification}
          onMarkAsRead={onMarkAsRead}
          onView={onView}
        />
      ))}
    </div>
  );
};

export default NotificationsList;