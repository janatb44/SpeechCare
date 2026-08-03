const {
  createNotification,
  deleteNotification,
  getNotificationById,
  getNotificationsByUserId,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} = require("../models/notificationModel");

function cleanRequiredText(
  value
) {
  return String(
    value || ""
  ).trim();
}

async function listNotifications(
  request,
  response
) {
  const unreadOnly =
    request.query.unreadOnly ===
    "true";

  const notifications =
    await getNotificationsByUserId(
      request.user.id,
      {
        unreadOnly,
      }
    );

  return response.json({
    notifications,
    count:
      notifications.length,
    unreadCount:
      notifications.filter(
        (notification) =>
          !notification.isRead
      ).length,
  });
}

async function getNotification(
  request,
  response
) {
  const notification =
    await getNotificationById(
      request.params.notificationId,
      request.user.id
    );

  if (!notification) {
    return response.status(404).json({
      message:
        "Notification was not found.",
    });
  }

  return response.json({
    notification,
  });
}

async function addNotification(
  request,
  response
) {
  const {
    type,
    title,
    message,
    relatedEntityType = null,
    relatedEntityId = null,
  } = request.body;

  const cleanType =
    cleanRequiredText(type);

  const cleanTitle =
    cleanRequiredText(title);

  const cleanMessage =
    cleanRequiredText(message);

  if (!cleanType) {
    return response.status(400).json({
      message:
        "Notification type is required.",
    });
  }

  if (!cleanTitle) {
    return response.status(400).json({
      message:
        "Notification title is required.",
    });
  }

  if (!cleanMessage) {
    return response.status(400).json({
      message:
        "Notification message is required.",
    });
  }

  const notification =
    await createNotification({
      userId:
        request.user.id,
      type: cleanType,
      title: cleanTitle,
      message: cleanMessage,
      relatedEntityType:
        relatedEntityType
          ? String(
              relatedEntityType
            ).trim()
          : null,
      relatedEntityId:
        relatedEntityId || null,
    });

  return response.status(201).json({
    message:
      "Notification created successfully.",
    notification,
  });
}

async function readNotification(
  request,
  response
) {
  const notification =
    await markNotificationAsRead(
      request.params.notificationId,
      request.user.id
    );

  if (!notification) {
    return response.status(404).json({
      message:
        "Notification was not found.",
    });
  }

  return response.json({
    message:
      "Notification marked as read.",
    notification,
  });
}

async function readAllNotifications(
  request,
  response
) {
  const updatedCount =
    await markAllNotificationsAsRead(
      request.user.id
    );

  return response.json({
    message:
      "All notifications were marked as read.",
    updatedCount,
  });
}

async function removeNotification(
  request,
  response
) {
  const deletedNotification =
    await deleteNotification(
      request.params.notificationId,
      request.user.id
    );

  if (!deletedNotification) {
    return response.status(404).json({
      message:
        "Notification was not found.",
    });
  }

  return response.json({
    message:
      "Notification deleted successfully.",
  });
}

module.exports = {
  addNotification,
  getNotification,
  listNotifications,
  readAllNotifications,
  readNotification,
  removeNotification,
};
