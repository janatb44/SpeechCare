import { apiFetch } from "./api";

export function getNotifications() {
  return apiFetch("/notifications");
}

export function markNotificationRead(
  notificationId
) {
  return apiFetch(
    `/notifications/${notificationId}/read`,
    {
      method: "PUT",
    }
  );
}

export function markAllNotificationsRead() {
  return apiFetch(
    "/notifications/read-all",
    {
      method: "PUT",
    }
  );
}

export function deleteNotification(
  notificationId
) {
  return apiFetch(
    `/notifications/${notificationId}`,
    {
      method: "DELETE",
    }
  );
}