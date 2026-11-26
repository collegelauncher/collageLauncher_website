"use client";

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }) + " " + date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const NotificationCard = ({ notification, onMarkAsRead, onView }) => {
  const handleMarkAsRead = async (e) => {
    if (e) e.stopPropagation();
    if (onMarkAsRead && (notification.id || notification._id)) {
      await onMarkAsRead(notification.id || notification._id);
    }
  };

  const handleView = () => {
    if (onView) {
      onView(notification);
    }
    if (!notification.isRead && onMarkAsRead && (notification.id || notification._id)) {
      onMarkAsRead(notification.id || notification._id);
    }
  };

  return (
    <div 
      onClick={handleView}
      className={`border border-gray-200 rounded-lg p-4 mb-3 cursor-pointer hover:shadow-md transition-all ${
        !notification.isRead ? "bg-blue-50 border-blue-200" : "bg-gray-50"
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{notification.title}</h3>
          <p className="text-sm text-gray-600">{notification.message}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">
            {formatDate(notification.createdAt)}
          </p>
          {!notification.isRead && (
            <button
              onClick={handleMarkAsRead}
              className="mt-2 px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Mark as Read
            </button>
          )}
        </div>
      </div>
      
      {/* Optional: Show notification type/badge */}
      {notification.type && (
        <span 
          className="mt-2 inline-block px-2 py-0.5 text-xs font-medium rounded-full 
          bg-gray-100 text-gray-800"
        >
          {notification.type}
        </span>
      )}
    </div>
  );
};

export default NotificationCard;