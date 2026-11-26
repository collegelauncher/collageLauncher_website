"use client";

import { useCollegeNotifications } from "../../hooks/useCollegeNotifications";

const RecentNotifications = () => {
  const { data: notifications = [], isLoading, isError } = useCollegeNotifications();

  if (isLoading) {
    return <div className="space-y-3"><div className="h-4 bg-gray-200 rounded w-32" /><div className="h-4 bg-gray-200 rounded w-48" /><div className="h-4 bg-gray-200 rounded w-40" /></div>;
  }

  if (isError) {
    return <div className="text-center py-4"><p className="text-gray-500">Failed to load notifications</p></div>;
  }

  // Handle case where notifications might not be an array
  const notificationsArray = Array.isArray(notifications) ? notifications : [];

  if (notificationsArray.length === 0) {
    return <div className="space-y-4"><p className="text-gray-500 text-center">No notifications</p></div>;
  }

  const recentNotifications = notificationsArray.slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Recent Notifications</h3>
        <div className="text-sm text-blue-600 hover:text-blue-800 font-medium">
          View All ({notificationsArray.length})
        </div>
      </div>

      <div className="space-y-3">
        {recentNotifications.map((notification) => (
          <div 
            key={notification.id || Math.random()} 
            className={`border-l-2 border-blue-500 pl-3 ${!notification.isRead ? "bg-blue-50" : "bg-gray-50"} p-3`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{notification.title || "Notification"}</h4>
                <p className="text-sm text-gray-600 truncate">{notification.message || ""}</p>
              </div>
              <div className="text-right text-xs">
                <p className="text-gray-400">
                  {notification.createdAt ? new Date(notification.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ""}
                </p>
                {!notification.isRead && (
                  <span className="mt-1 inline-block px-2 py-0.5 text-xs bg-blue-600 text-white rounded">
                    New
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentNotifications;