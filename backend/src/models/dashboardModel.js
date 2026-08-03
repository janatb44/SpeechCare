const pool = require("../config/database");

async function getDashboardSummary(
  userId
) {
  const result = await pool.query(
    `
      SELECT
        (
          SELECT COUNT(*)
          FROM patients
          WHERE status = 'Active'
        ) AS active_patients,

        (
          SELECT COUNT(*)
          FROM appointments
          WHERE appointment_date =
            CURRENT_DATE
        ) AS today_appointments,

        (
          SELECT COUNT(*)
          FROM appointments
          WHERE appointment_date >
            CURRENT_DATE
            AND status = 'Scheduled'
        ) AS upcoming_appointments,

        (
          SELECT COUNT(*)
          FROM therapy_sessions
          WHERE status = 'Final'
        ) AS completed_sessions,

        (
          SELECT COUNT(*)
          FROM therapy_goals
          WHERE status = 'Active'
        ) AS active_goals,

        (
          SELECT COALESCE(
            SUM(
              total_amount -
              paid_amount
            ),
            0
          )
          FROM payments
        ) AS outstanding_balance,

        (
          SELECT COUNT(*)
          FROM notifications
          WHERE user_id = $1
            AND is_read = FALSE
        ) AS unread_notifications
    `,
    [userId]
  );

  const row =
    result.rows[0];

  return {
    activePatients:
      Number(
        row.active_patients
      ),
    todayAppointments:
      Number(
        row.today_appointments
      ),
    upcomingAppointments:
      Number(
        row.upcoming_appointments
      ),
    completedSessions:
      Number(
        row.completed_sessions
      ),
    activeGoals:
      Number(
        row.active_goals
      ),
    outstandingBalance:
      Number(
        row.outstanding_balance
      ),
    unreadNotifications:
      Number(
        row.unread_notifications
      ),
  };
}

async function getTodayAppointments() {
  const result = await pool.query(
    `
      SELECT
        a.id,
        a.patient_id,
        p.full_name AS patient_name,
        a.therapist_id,
        a.appointment_date,
        a.appointment_time,
        a.therapy_type,
        a.status,
        a.note
      FROM appointments a
      INNER JOIN patients p
        ON p.id = a.patient_id
      WHERE a.appointment_date =
        CURRENT_DATE
      ORDER BY
        a.appointment_time ASC
    `
  );

  return result.rows.map(
    (row) => ({
      id: row.id,
      patientId:
        row.patient_id,
      patientName:
        row.patient_name,
      therapistId:
        row.therapist_id,
      appointmentDate:
        row.appointment_date,
      appointmentTime:
        row.appointment_time,
      therapyType:
        row.therapy_type,
      status: row.status,
      note: row.note,
    })
  );
}

async function getWeeklyAppointmentCounts() {
  const result = await pool.query(
    `
      SELECT
        day::date AS appointment_day,
        COUNT(a.id) AS appointment_count
      FROM generate_series(
        date_trunc(
          'week',
          CURRENT_DATE
        )::date,
        (
          date_trunc(
            'week',
            CURRENT_DATE
          ) +
          INTERVAL '6 days'
        )::date,
        INTERVAL '1 day'
      ) AS day
      LEFT JOIN appointments a
        ON a.appointment_date =
          day::date
      GROUP BY day
      ORDER BY day
    `
  );

  return result.rows.map(
    (row) => ({
      date:
        row.appointment_day,
      count:
        Number(
          row.appointment_count
        ),
    })
  );
}

async function getRecentPatients() {
  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        therapy_concern,
        status,
        created_at
      FROM patients
      ORDER BY created_at DESC
      LIMIT 5
    `
  );

  return result.rows.map(
    (row) => ({
      id: row.id,
      fullName:
        row.full_name,
      therapyConcern:
        row.therapy_concern,
      status: row.status,
      createdAt:
        row.created_at,
    })
  );
}

async function getRecentActivity(
  userId
) {
  const result = await pool.query(
    `
      SELECT
        id,
        user_id,
        action,
        entity_type,
        entity_id,
        details,
        created_at
      FROM activity_logs
      WHERE user_id = $1
         OR user_id IS NULL
      ORDER BY created_at DESC
      LIMIT 10
    `,
    [userId]
  );

  return result.rows.map(
    (row) => ({
      id: row.id,
      userId: row.user_id,
      action: row.action,
      entityType:
        row.entity_type,
      entityId:
        row.entity_id,
      details: row.details,
      createdAt:
        row.created_at,
    })
  );
}

module.exports = {
  getDashboardSummary,
  getRecentActivity,
  getRecentPatients,
  getTodayAppointments,
  getWeeklyAppointmentCounts,
};
