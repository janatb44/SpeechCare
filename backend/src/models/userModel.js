const pool = require("../config/database");

async function findUserByEmail(email) {
  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        email,
        password_hash,
        role,
        job_title,
        phone,
        is_active,
        created_at,
        updated_at
      FROM users
      WHERE LOWER(email) = LOWER($1)
      LIMIT 1
    `,
    [email]
  );

  return result.rows[0] || null;
}

async function findUserById(userId) {
  const result = await pool.query(
    `
      SELECT
        id,
        full_name,
        email,
        role,
        job_title,
        phone,
        is_active,
        created_at,
        updated_at
      FROM users
      WHERE id = $1
      LIMIT 1
    `,
    [userId]
  );

  return result.rows[0] || null;
}

async function createUser({
  fullName,
  email,
  passwordHash,
  role = "therapist",
  jobTitle = "Speech Therapist",
  phone = null,
}) {
  const result = await pool.query(
    `
      INSERT INTO users (
        full_name,
        email,
        password_hash,
        role,
        job_title,
        phone
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        full_name,
        email,
        role,
        job_title,
        phone,
        is_active,
        created_at,
        updated_at
    `,
    [
      fullName,
      email.toLowerCase(),
      passwordHash,
      role,
      jobTitle,
      phone,
    ]
  );

  return result.rows[0];
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};
