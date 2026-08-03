const pool = require("../config/database");

function mapGoal(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    patientId: row.patient_id,
    therapistId: row.therapist_id,
    area: row.area,
    goalType: row.goal_type,
    title: row.title,
    description: row.description,
    baselineValue:
      row.baseline_value === null
        ? null
        : Number(row.baseline_value),
    currentValue:
      row.current_value === null
        ? null
        : Number(row.current_value),
    targetValue:
      row.target_value === null
        ? null
        : Number(row.target_value),
    measurementUnit:
      row.measurement_unit,
    cueLevel: row.cue_level,
    targetContext:
      row.target_context,
    measurementMethod:
      row.measurement_method,
    reviewDate:
      row.review_date,
    status: row.status,
    notes: row.notes,
    targetDate:
      row.target_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAllGoals({
  patientId = null,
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
        therapist_id,
        area,
        goal_type,
        title,
        description,
        baseline_value,
        current_value,
        target_value,
        measurement_unit,
        cue_level,
        target_context,
        measurement_method,
        review_date,
        status,
        notes,
        target_date,
        created_at,
        updated_at
      FROM therapy_goals
      ${whereClause}
      ORDER BY created_at DESC
    `,
    values
  );

  return result.rows.map(mapGoal);
}

async function getGoalById(goalId) {
  const result = await pool.query(
    `
      SELECT
        id,
        patient_id,
        therapist_id,
        area,
        goal_type,
        title,
        description,
        baseline_value,
        current_value,
        target_value,
        measurement_unit,
        cue_level,
        target_context,
        measurement_method,
        review_date,
        status,
        notes,
        target_date,
        created_at,
        updated_at
      FROM therapy_goals
      WHERE id = $1
      LIMIT 1
    `,
    [goalId]
  );

  return mapGoal(result.rows[0]);
}

async function createGoal(data) {
  const result = await pool.query(
    `
      INSERT INTO therapy_goals (
        patient_id,
        therapist_id,
        area,
        goal_type,
        title,
        description,
        baseline_value,
        current_value,
        target_value,
        measurement_unit,
        cue_level,
        target_context,
        measurement_method,
        review_date,
        status,
        notes,
        target_date
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14,
        $15, $16, $17
      )
      RETURNING id
    `,
    [
      data.patientId,
      data.therapistId,
      data.area,
      data.goalType,
      data.title,
      data.description,
      data.baselineValue,
      data.currentValue,
      data.targetValue,
      data.measurementUnit,
      data.cueLevel,
      data.targetContext,
      data.measurementMethod,
      data.reviewDate,
      data.status,
      data.notes,
      data.targetDate,
    ]
  );

  return getGoalById(result.rows[0].id);
}

async function updateGoal(goalId, data) {
  const result = await pool.query(
    `
      UPDATE therapy_goals
      SET
        area = $1,
        goal_type = $2,
        title = $3,
        description = $4,
        baseline_value = $5,
        current_value = $6,
        target_value = $7,
        measurement_unit = $8,
        cue_level = $9,
        target_context = $10,
        measurement_method = $11,
        review_date = $12,
        status = $13,
        notes = $14,
        target_date = $15,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $16
      RETURNING id
    `,
    [
      data.area,
      data.goalType,
      data.title,
      data.description,
      data.baselineValue,
      data.currentValue,
      data.targetValue,
      data.measurementUnit,
      data.cueLevel,
      data.targetContext,
      data.measurementMethod,
      data.reviewDate,
      data.status,
      data.notes,
      data.targetDate,
      goalId,
    ]
  );

  if (!result.rows[0]) {
    return null;
  }

  return getGoalById(result.rows[0].id);
}

async function deleteGoal(goalId) {
  const result = await pool.query(
    `
      DELETE FROM therapy_goals
      WHERE id = $1
      RETURNING id
    `,
    [goalId]
  );

  return result.rows[0] || null;
}

module.exports = {
  createGoal,
  deleteGoal,
  getAllGoals,
  getGoalById,
  updateGoal,
};
