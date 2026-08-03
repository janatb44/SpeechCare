const pool = require("../config/database");

function mapPatient(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    fullName: row.full_name,
    dateOfBirth: row.date_of_birth,
    caregiverName: row.caregiver_name,
    phone: row.phone,
    therapyConcern: row.therapy_concern,
    status: row.status,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAllPatients({
  search = "",
  status = "All",
}) {
  const values = [];
  const conditions = [];

  if (search.trim()) {
    values.push(`%${search.trim()}%`);

    conditions.push(
      `(
        full_name ILIKE $${values.length}
        OR phone ILIKE $${values.length}
        OR caregiver_name ILIKE $${values.length}
        OR therapy_concern ILIKE $${values.length}
      )`
    );
  }

  if (status !== "All") {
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
        full_name,
        date_of_birth,
        caregiver_name,
        phone,
        therapy_concern,
        status,
        created_by,
        created_at,
        updated_at
      FROM patients
      ${whereClause}
      ORDER BY created_at DESC
    `,
    values
  );

  return result.rows.map(mapPatient);
}

async function getPatientById(
  patientId
) {
  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        date_of_birth,
        caregiver_name,
        phone,
        therapy_concern,
        status,
        created_by,
        created_at,
        updated_at
      FROM patients
      WHERE id = $1
      LIMIT 1
    `,
    [patientId]
  );

  return mapPatient(
    result.rows[0]
  );
}

async function createPatient({
  fullName,
  dateOfBirth = null,
  caregiverName = null,
  phone = null,
  therapyConcern = null,
  status = "Active",
  createdBy = null,
}) {
  const result = await pool.query(
    `
      INSERT INTO patients (
        full_name,
        date_of_birth,
        caregiver_name,
        phone,
        therapy_concern,
        status,
        created_by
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
      RETURNING
        id,
        full_name,
        date_of_birth,
        caregiver_name,
        phone,
        therapy_concern,
        status,
        created_by,
        created_at,
        updated_at
    `,
    [
      fullName,
      dateOfBirth,
      caregiverName,
      phone,
      therapyConcern,
      status,
      createdBy,
    ]
  );

  return mapPatient(
    result.rows[0]
  );
}

async function updatePatient(
  patientId,
  {
    fullName,
    dateOfBirth = null,
    caregiverName = null,
    phone = null,
    therapyConcern = null,
    status,
  }
) {
  const result = await pool.query(
    `
      UPDATE patients
      SET
        full_name = $1,
        date_of_birth = $2,
        caregiver_name = $3,
        phone = $4,
        therapy_concern = $5,
        status = $6,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING
        id,
        full_name,
        date_of_birth,
        caregiver_name,
        phone,
        therapy_concern,
        status,
        created_by,
        created_at,
        updated_at
    `,
    [
      fullName,
      dateOfBirth,
      caregiverName,
      phone,
      therapyConcern,
      status,
      patientId,
    ]
  );

  return mapPatient(
    result.rows[0]
  );
}

async function deletePatient(
  patientId
) {
  const result = await pool.query(
    `
      DELETE FROM patients
      WHERE id = $1
      RETURNING id
    `,
    [patientId]
  );

  return result.rows[0] || null;
}

module.exports = {
  createPatient,
  deletePatient,
  getAllPatients,
  getPatientById,
  updatePatient,
};
