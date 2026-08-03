const pool = require("../config/database");

function mapAppointment(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name || null,
    therapistId: row.therapist_id,
    appointmentDate: row.appointment_date,
    appointmentTime: row.appointment_time,
    therapyType: row.therapy_type,
    status: row.status,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAllAppointments({
  patientId = null,
  status = null,
} = {}) {
  const values = [];
  const conditions = [];

  if (patientId) {
    values.push(patientId);
    conditions.push(
      `a.patient_id = $${values.length}`
    );
  }

  if (status) {
    values.push(status);
    conditions.push(
      `a.status = $${values.length}`
    );
  }

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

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
        a.note,
        a.created_at,
        a.updated_at
      FROM appointments a
      INNER JOIN patients p
        ON p.id = a.patient_id
      ${whereClause}
      ORDER BY
        a.appointment_date ASC,
        a.appointment_time ASC
    `,
    values
  );

  return result.rows.map(
    mapAppointment
  );
}

async function getAppointmentById(
  appointmentId
) {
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
        a.note,
        a.created_at,
        a.updated_at
      FROM appointments a
      INNER JOIN patients p
        ON p.id = a.patient_id
      WHERE a.id = $1
      LIMIT 1
    `,
    [appointmentId]
  );

  return mapAppointment(
    result.rows[0]
  );
}

async function createAppointment({
  patientId,
  therapistId,
  appointmentDate,
  appointmentTime,
  therapyType,
  status = "Scheduled",
  note = null,
}) {
  const result = await pool.query(
    `
      INSERT INTO appointments (
        patient_id,
        therapist_id,
        appointment_date,
        appointment_time,
        therapy_type,
        status,
        note
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7
      )
      RETURNING id
    `,
    [
      patientId,
      therapistId,
      appointmentDate,
      appointmentTime,
      therapyType,
      status,
      note,
    ]
  );

  return getAppointmentById(
    result.rows[0].id
  );
}

async function updateAppointment(
  appointmentId,
  {
    patientId,
    appointmentDate,
    appointmentTime,
    therapyType,
    status,
    note = null,
  }
) {
  const result = await pool.query(
    `
      UPDATE appointments
      SET
        patient_id = $1,
        appointment_date = $2,
        appointment_time = $3,
        therapy_type = $4,
        status = $5,
        note = $6,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING id
    `,
    [
      patientId,
      appointmentDate,
      appointmentTime,
      therapyType,
      status,
      note,
      appointmentId,
    ]
  );

  if (!result.rows[0]) {
    return null;
  }

  return getAppointmentById(
    result.rows[0].id
  );
}

async function deleteAppointment(
  appointmentId
) {
  const result = await pool.query(
    `
      DELETE FROM appointments
      WHERE id = $1
      RETURNING id
    `,
    [appointmentId]
  );

  return result.rows[0] || null;
}

module.exports = {
  createAppointment,
  deleteAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
};
