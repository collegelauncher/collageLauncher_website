import { useQuery } from "@tanstack/react-query";
import * as s from "../api/college-dashboard.service";

export const useCollegeNotifications = () =>
  useQuery({
    queryKey: ["college-notifications"],
    queryFn: s.getNotifications,
    staleTime: 1000 * 60 * 2, // 2 minutes cache for notifications
  });

export const useMarkNotificationAsRead = () => {
  // This would typically use useMutation for PATCH requests
  // For now, we'll just return the function to call directly
  return s.markNotificationAsRead;
};

export const useMarkAllNotificationsAsRead = () => {
  // This would typically use useMutation for POST requests
  // For now, we'll just return the function to call directly
  return s.markAllNotificationsAsRead;
};