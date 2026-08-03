const pool = require("../config/database");

function mapSettings(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    clinicName: row.clinic_name,
    clinicPhone: row.clinic_phone,
    clinicAddress: row.clinic_address,
    therapistName: row.therapist_name,
    therapistJobTitle:
      row.therapist_job_title,
    defaultTherapyType:
      row.default_therapy_type,
    preventDoubleBooking:
      row.prevent_double_booking,
    allowPastAppointments:
      row.allow_past_appointments,
    appointmentReminders:
      row.appointment_reminders,
    paymentReminders:
      row.payment_reminders,
    sessionNoteReminders:
      row.session_note_reminders,
    theme: row.theme,
    compactMode: row.compact_mode,
    reduceMotion: row.reduce_motion,
    autoLogoutMinutes:
      row.auto_logout_minutes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getSettingsByUserId(
  userId
) {
  const result = await pool.query(
    `
      SELECT
        id,
        user_id,
        clinic_name,
        clinic_phone,
        clinic_address,
        therapist_name,
        therapist_job_title,
        default_therapy_type,
        prevent_double_booking,
        allow_past_appointments,
        appointment_reminders,
        payment_reminders,
        session_note_reminders,
        theme,
        compact_mode,
        reduce_motion,
        auto_logout_minutes,
        created_at,
        updated_at
      FROM settings
      WHERE user_id = $1
      LIMIT 1
    `,
    [userId]
  );

  return mapSettings(
    result.rows[0]
  );
}

async function createDefaultSettings(
  userId
) {
  const result = await pool.query(
    `
      INSERT INTO settings (
        user_id
      )
      VALUES ($1)
      ON CONFLICT (user_id)
      DO UPDATE SET
        updated_at = CURRENT_TIMESTAMP
      RETURNING
        id,
        user_id,
        clinic_name,
        clinic_phone,
        clinic_address,
        therapist_name,
        therapist_job_title,
        default_therapy_type,
        prevent_double_booking,
        allow_past_appointments,
        appointment_reminders,
        payment_reminders,
        session_note_reminders,
        theme,
        compact_mode,
        reduce_motion,
        auto_logout_minutes,
        created_at,
        updated_at
    `,
    [userId]
  );

  return mapSettings(
    result.rows[0]
  );
}

async function updateSettings(
  userId,
  {
    clinicName,
    clinicPhone = null,
    clinicAddress = null,
    therapistName = null,
    therapistJobTitle = null,
    defaultTherapyType,
    preventDoubleBooking,
    allowPastAppointments,
    appointmentReminders,
    paymentReminders,
    sessionNoteReminders,
    theme,
    compactMode,
    reduceMotion,
    autoLogoutMinutes,
  }
) {
  const result = await pool.query(
    `
      INSERT INTO settings (
        user_id,
        clinic_name,
        clinic_phone,
        clinic_address,
        therapist_name,
        therapist_job_title,
        default_therapy_type,
        prevent_double_booking,
        allow_past_appointments,
        appointment_reminders,
        payment_reminders,
        session_note_reminders,
        theme,
        compact_mode,
        reduce_motion,
        auto_logout_minutes
      )
      VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14, $15, $16
      )
      ON CONFLICT (user_id)
      DO UPDATE SET
        clinic_name = EXCLUDED.clinic_name,
        clinic_phone = EXCLUDED.clinic_phone,
        clinic_address = EXCLUDED.clinic_address,
        therapist_name = EXCLUDED.therapist_name,
        therapist_job_title =
          EXCLUDED.therapist_job_title,
        default_therapy_type =
          EXCLUDED.default_therapy_type,
        prevent_double_booking =
          EXCLUDED.prevent_double_booking,
        allow_past_appointments =
          EXCLUDED.allow_past_appointments,
        appointment_reminders =
          EXCLUDED.appointment_reminders,
        payment_reminders =
          EXCLUDED.payment_reminders,
        session_note_reminders =
          EXCLUDED.session_note_reminders,
        theme = EXCLUDED.theme,
        compact_mode =
          EXCLUDED.compact_mode,
        reduce_motion =
          EXCLUDED.reduce_motion,
        auto_logout_minutes =
          EXCLUDED.auto_logout_minutes,
        updated_at = CURRENT_TIMESTAMP
      RETURNING
        id,
        user_id,
        clinic_name,
        clinic_phone,
        clinic_address,
        therapist_name,
        therapist_job_title,
        default_therapy_type,
        prevent_double_booking,
        allow_past_appointments,
        appointment_reminders,
        payment_reminders,
        session_note_reminders,
        theme,
        compact_mode,
        reduce_motion,
        auto_logout_minutes,
        created_at,
        updated_at
    `,
    [
      userId,
      clinicName,
      clinicPhone,
      clinicAddress,
      therapistName,
      therapistJobTitle,
      defaultTherapyType,
      preventDoubleBooking,
      allowPastAppointments,
      appointmentReminders,
      paymentReminders,
      sessionNoteReminders,
      theme,
      compactMode,
      reduceMotion,
      autoLogoutMinutes,
    ]
  );

  return mapSettings(
    result.rows[0]
  );
}

async function deleteSettingsByUserId(
  userId
) {
  const result = await pool.query(
    `
      DELETE FROM settings
      WHERE user_id = $1
      RETURNING id
    `,
    [userId]
  );

  return result.rows[0] || null;
}

module.exports = {
  createDefaultSettings,
  deleteSettingsByUserId,
  getSettingsByUserId,
  updateSettings,
};
