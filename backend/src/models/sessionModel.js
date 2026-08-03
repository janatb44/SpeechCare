const pool = require("../config/database");

function mapSession(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    patientId: row.patient_id,
    appointmentId: row.appointment_id,
    therapistId: row.therapist_id,
    therapistName: row.therapist_name,
    sessionDate: row.session_date,
    sessionTime: row.session_time,
    status: row.status,
    subjective: row.subjective_notes,
    objective: row.objective_notes,
    assessment: row.assessment_notes,
    plan: row.plan_notes,
    activities: row.activities,
    homeProgram: row.homework,
    nextSessionPlan: row.next_session_plan,
    goalResults: Array.isArray(row.goal_results)
      ? row.goal_results
      : [],
    signedAt: row.signed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAllSessions({
  patientId = null,
  appointmentId = null,
  status = null,
} = {}) {
  const values = [];
  const conditions = [];

  if (patientId) {
    values.push(patientId);
    conditions.push(
      `patient_id = $${values.length}`
    );
  }

  if (appointmentId) {
    values.push(appointmentId);
    conditions.push(
      `appointment_id = $${values.length}`
    );
  }

  if (status) {
    values.push(status);
    conditions.push(
      `status = $${values.length}`
    );
  }

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

  const result = await pool.query(
    `
      SELECT
        id,
        patient_id,
        appointment_id,
        therapist_id,
        therapist_name,
        session_date,
        session_time,
        status,
        subjective_notes,
        objective_notes,
        assessment_notes,
        plan_notes,
        activities,
        homework,
        next_session_plan,
        goal_results,
        signed_at,
        created_at,
        updated_at
      FROM therapy_sessions
      ${whereClause}
      ORDER BY session_date DESC, created_at DESC
    `,
    values
  );

  return result.rows.map(mapSession);
}

async function getSessionById(sessionId) {
  const result = await pool.query(
    `
      SELECT
        id,
        patient_id,
        appointment_id,
        therapist_id,
        therapist_name,
        session_date,
        session_time,
        status,
        subjective_notes,
        objective_notes,
        assessment_notes,
        plan_notes,
        activities,
        homework,
        next_session_plan,
        goal_results,
        signed_at,
        created_at,
        updated_at
      FROM therapy_sessions
      WHERE id = $1
      LIMIT 1
    `,
    [sessionId]
  );

  return mapSession(result.rows[0]);
}

async function getSessionByAppointmentId(
  appointmentId
) {
  const result = await pool.query(
    `
      SELECT
        id,
        patient_id,
        appointment_id,
        therapist_id,
        therapist_name,
        session_date,
        session_time,
        status,
        subjective_notes,
        objective_notes,
        assessment_notes,
        plan_notes,
        activities,
        homework,
        next_session_plan,
        goal_results,
        signed_at,
        created_at,
        updated_at
      FROM therapy_sessions
      WHERE appointment_id = $1
      LIMIT 1
    `,
    [appointmentId]
  );

  return mapSession(result.rows[0]);
}

async function createSession(data) {
  const result = await pool.query(
    `
      INSERT INTO therapy_sessions (
        patient_id,
        appointment_id,
        therapist_id,
        therapist_name,
        session_date,
        session_time,
        status,
        subjective_notes,
        objective_notes,
        assessment_notes,
        plan_notes,
        activities,
        homework,
        next_session_plan,
        goal_results,
        signed_at
      )
      VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14, $15, $16
      )
      RETURNING id
    `,
    [
      data.patientId,
      data.appointmentId || null,
      data.therapistId || null,
      data.therapistName || null,
      data.sessionDate,
      data.sessionTime || null,
      data.status || "Draft",
      data.subjective || null,
      data.objective || null,
      data.assessment || null,
      data.plan || null,
      data.activities || null,
      data.homeProgram || null,
      data.nextSessionPlan || null,
      JSON.stringify(data.goalResults || []),
      data.signedAt || null,
    ]
  );

  return getSessionById(result.rows[0].id);
}

async function updateSession(sessionId, data) {
  const result = await pool.query(
    `
      UPDATE therapy_sessions
      SET
        appointment_id = $1,
        therapist_name = $2,
        session_date = $3,
        session_time = $4,
        status = $5,
        subjective_notes = $6,
        objective_notes = $7,
        assessment_notes = $8,
        plan_notes = $9,
        activities = $10,
        homework = $11,
        next_session_plan = $12,
        goal_results = $13,
        signed_at = $14,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $15
      RETURNING id
    `,
    [
      data.appointmentId || null,
      data.therapistName || null,
      data.sessionDate,
      data.sessionTime || null,
      data.status,
      data.subjective || null,
      data.objective || null,
      data.assessment || null,
      data.plan || null,
      data.activities || null,
      data.homeProgram || null,
      data.nextSessionPlan || null,
      JSON.stringify(data.goalResults || []),
      data.signedAt || null,
      sessionId,
    ]
  );

  if (!result.rows[0]) {
    return null;
  }

  return getSessionById(result.rows[0].id);
}

async function deleteSession(sessionId) {
  const result = await pool.query(
    `
      DELETE FROM therapy_sessions
      WHERE id = $1
      RETURNING id
    `,
    [sessionId]
  );

  return result.rows[0] || null;
}

module.exports = {
  createSession,
  deleteSession,
  getAllSessions,
  getSessionByAppointmentId,
  getSessionById,
  updateSession,
};
