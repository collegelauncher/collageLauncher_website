import api from "@/services/axios";

// Notifications
export const getNotifications = async (params) => {
  const response = await api.get("/super-admin/notifications", { params });
  return response.data.data;
};

export const getUnreadCount = async () => {
  const response = await api.get("/super-admin/notifications/unread-count");
  return response.data.data;
};

export const markAsRead = async (id) => {
  const response = await api.patch(`/super-admin/notifications/${id}/read`);
  return response.data.data;
};

export const markAllAsRead = async () => {
  const response = await api.post("/super-admin/notifications/mark-all-read");
  return response.data.data;
};

export const deleteNotification = async (id) => {
  const response = await api.delete(`/super-admin/notifications/${id}`);
  return response.data.data;
};

export const createNotification = async (data) => {
  const response = await api.post("/super-admin/notifications", data);
  return response.data.data;
};

export const bulkSendNotifications = async (data) => {
  const response = await api.post("/super-admin/notifications/bulk-send", data);
  return response.data.data;
};

export const scheduleNotification = async (data) => {
  const response = await api.post("/super-admin/notifications/schedule", data);
  return response.data.data;
};

export const exportNotifications = async (params) => {
  const response = await api.get("/super-admin/notifications/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};

export const getNotificationSettings = async () => {
  const response = await api.get("/super-admin/notifications/settings");
  return response.data.data;
};

export const updateNotificationSettings = async (data) => {
  const response = await api.put("/super-admin/notifications/settings", data);
  return response.data.data;
};

// Activity Logs
export const getActivityLogs = async (params) => {
  const response = await api.get("/super-admin/activity-logs", { params });
  return response.data.data;
};

export const exportActivityLogs = async (params) => {
  const response = await api.get("/super-admin/activity-logs/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};