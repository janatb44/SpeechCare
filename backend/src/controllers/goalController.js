const GOAL_STATUSES =
  require("../constants/goalStatuses");

const {
  createGoal,
  deleteGoal,
  getAllGoals,
  getGoalById,
  updateGoal,
} = require("../models/goalModel");

function cleanOptionalText(value) {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  const cleaned =
    String(value).trim();

  return cleaned || null;
}

function cleanOptionalNumber(value) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
}

function normalizeStatus(status) {
  if (status === "Discontinued") {
    return "Cancelled";
  }

  return status;
}

async function listGoals(
  request,
  response
) {
  const status =
    request.query.status
      ? normalizeStatus(
          request.query.status
        )
      : null;

  if (
    status &&
    !GOAL_STATUSES.includes(status)
  ) {
    return response.status(400).json({
      message:
        "Invalid goal status.",
    });
  }

  const goals =
    await getAllGoals({
      patientId:
        request.query.patientId ||
        null,
      status,
    });

  return response.json({
    goals,
    count: goals.length,
  });
}

async function getGoal(
  request,
  response
) {
  const goal =
    await getGoalById(
      request.params.goalId
    );

  if (!goal) {
    return response.status(404).json({
      message:
        "Goal was not found.",
    });
  }

  return response.json({
    goal,
  });
}

function buildGoalData(
  body,
  existing = {}
) {
  return {
    area:
      body.area ??
      existing.area ??
      "Other",
    goalType:
      body.goalType ??
      existing.goalType ??
      "Short-Term",
    title:
      body.title ??
      existing.title,
    description:
      cleanOptionalText(
        body.description ??
        existing.description
      ),
    baselineValue:
      cleanOptionalNumber(
        body.baselineValue ??
        existing.baselineValue
      ),
    currentValue:
      cleanOptionalNumber(
        body.currentValue ??
        existing.currentValue
      ),
    targetValue:
      cleanOptionalNumber(
        body.targetValue ??
        existing.targetValue
      ),
    measurementUnit:
      body.measurementUnit ??
      existing.measurementUnit ??
      "Percent",
    cueLevel:
      body.cueLevel ??
      existing.cueLevel ??
      "Independent",
    targetContext:
      cleanOptionalText(
        body.targetContext ??
        existing.targetContext
      ),
    measurementMethod:
      cleanOptionalText(
        body.measurementMethod ??
        existing.measurementMethod
      ),
    reviewDate:
      body.reviewDate ??
      existing.reviewDate ??
      null,
    status:
      normalizeStatus(
        body.status ??
        existing.status ??
        "Active"
      ),
    notes:
      cleanOptionalText(
        body.notes ??
        existing.notes
      ),
    targetDate:
      body.targetDate ??
      existing.targetDate ??
      null,
  };
}

async function addGoal(
  request,
  response
) {
  if (!request.body.patientId) {
    return response.status(400).json({
      message:
        "Patient is required.",
    });
  }

  const data =
    buildGoalData(
      request.body
    );

  if (!data.title?.trim()) {
    return response.status(400).json({
      message:
        "Goal title is required.",
    });
  }

  if (
    !GOAL_STATUSES.includes(
      data.status
    )
  ) {
    return response.status(400).json({
      message:
        "Invalid goal status.",
    });
  }

  const goal =
    await createGoal({
      ...data,
      patientId:
        request.body.patientId,
      therapistId:
        request.user.id,
      title:
        data.title.trim(),
    });

  return response.status(201).json({
    message:
      "Goal created successfully.",
    goal,
  });
}

async function editGoal(
  request,
  response
) {
  const existing =
    await getGoalById(
      request.params.goalId
    );

  if (!existing) {
    return response.status(404).json({
      message:
        "Goal was not found.",
    });
  }

  const data =
    buildGoalData(
      request.body,
      existing
    );

  if (!data.title?.trim()) {
    return response.status(400).json({
      message:
        "Goal title is required.",
    });
  }

  if (
    !GOAL_STATUSES.includes(
      data.status
    )
  ) {
    return response.status(400).json({
      message:
        "Invalid goal status.",
    });
  }

  const goal =
    await updateGoal(
      request.params.goalId,
      {
        ...data,
        title:
          data.title.trim(),
      }
    );

  return response.json({
    message:
      "Goal updated successfully.",
    goal,
  });
}

async function removeGoal(
  request,
  response
) {
  const deleted =
    await deleteGoal(
      request.params.goalId
    );

  if (!deleted) {
    return response.status(404).json({
      message:
        "Goal was not found.",
    });
  }

  return response.json({
    message:
      "Goal deleted successfully.",
  });
}

module.exports = {
  addGoal,
  editGoal,
  getGoal,
  listGoals,
  removeGoal,
};
