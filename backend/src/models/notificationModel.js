const pool = require("../config/database");

function mapNotification(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    message: row.message,
    isRead: row.is_read,
    relatedEntityType:
      row.related_entity_type,
    relatedEntityId:
      row.related_entity_id,
    createdAt: row.created_at,
  };
}

async function getNotificationsByUserId(
  userId,
  {
    unreadOnly = false,
  } = {}
) {
  const values = [userId];

  const unreadCondition =
    unreadOnly
      ? "AND is_read = FALSE"
      : "";

  const result = await pool.query(
    `
      SELECT
        id,
        user_id,
        type,
        title,
        message,
        is_read,
        related_entity_type,
        related_entity_id,
        created_at
      FROM notifications
      WHERE user_id = $1
      ${unreadCondition}
      ORDER BY created_at DESC
    `,
    values
  );

  return result.rows.map(
    mapNotification
  );
}

async function getNotificationById(
  notificationId,
  userId
) {
  const result = await pool.query(
    `
      SELECT
        id,
        user_id,
        type,
        title,
        message,
        is_read,
        related_entity_type,
        related_entity_id,
        created_at
      FROM notifications
      WHERE id = $1
        AND user_id = $2
      LIMIT 1
    `,
    [
      notificationId,
      userId,
    ]
  );

  return mapNotification(
    result.rows[0]
  );
}

async function createNotification({
  userId,
  type,
  title,
  message,
  relatedEntityType = null,
  relatedEntityId = null,
}) {
  const result = await pool.query(
    `
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        related_entity_type,
        related_entity_id
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6
      )
      RETURNING
        id,
        user_id,
        type,
        title,
        message,
        is_read,
        related_entity_type,
        related_entity_id,
        created_at
    `,
    [
      userId,
      type,
      title,
      message,
      relatedEntityType,
      relatedEntityId,
    ]
  );

  return mapNotification(
    result.rows[0]
  );
}

async function markNotificationAsRead(
  notificationId,
  userId
) {
  const result = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = $1
        AND user_id = $2
      RETURNING
        id,
        user_id,
        type,
        title,
        message,
        is_read,
        related_entity_type,
        related_entity_id,
        created_at
    `,
    [
      notificationId,
      userId,
    ]
  );

  return mapNotification(
    result.rows[0]
  );
}

async function markAllNotificationsAsRead(
  userId
) {
  const result = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE user_id = $1
        AND is_read = FALSE
      RETURNING id
    `,
    [userId]
  );

  return result.rowCount;
}

async function deleteNotification(
  notificationId,
  userId
) {
  const result = await pool.query(
    `
      DELETE FROM notifications
      WHERE id = $1
        AND user_id = $2
      RETURNING id
    `,
    [
      notificationId,
      userId,
    ]
  );

  return result.rows[0] || null;
}

module.exports = {
  createNotification,
  deleteNotification,
  getNotificationById,
  getNotificationsByUserId,
  markAllNotificationsAsRead,
  markNotificationAsRead,
};
