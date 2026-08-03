const GOALS_KEY =
  "speechcare-goals";

export function getGoals() {
  try {
    const savedGoals =
      localStorage.getItem(
        GOALS_KEY
      );

    return savedGoals
      ? JSON.parse(savedGoals)
      : [];
  } catch (error) {
    console.error(
      "Could not load goals:",
      error
    );

    return [];
  }
}

function saveGoals(goals) {
  localStorage.setItem(
    GOALS_KEY,
    JSON.stringify(goals)
  );
}

function notifyGoalUpdate() {
  window.dispatchEvent(
    new Event(
      "speechcare-goals-updated"
    )
  );
}

export function addGoal(goalData) {
  const goals =
    getGoals();

  const now =
    new Date().toISOString();

  const newGoal = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `goal-${Date.now()}`,

    patientId:
      goalData.patientId,

    treatmentPlanId:
      goalData.treatmentPlanId ||
      "",

    area:
      goalData.area ||
      "",

    goalType:
      goalData.goalType ||
      "Short-Term",

    title:
      goalData.title ||
      "",

    baselineValue:
      Number(
        goalData.baselineValue
      ) || 0,

    currentValue:
      Number(
        goalData.currentValue
      ) || 0,

    targetValue:
      Number(
        goalData.targetValue
      ) || 0,

    measurementUnit:
      goalData.measurementUnit ||
      "Percent",

    measurementMethod:
      goalData.measurementMethod ||
      "",

    cueLevel:
      goalData.cueLevel ||
      "Independent",

    targetContext:
      goalData.targetContext ||
      "",

    reviewDate:
      goalData.reviewDate ||
      "",

    status:
      goalData.status ||
      "Active",

    notes:
      goalData.notes ||
      "",

    achievedAt:
      goalData.status ===
      "Achieved"
        ? now
        : "",

    createdAt: now,

    updatedAt: now,
  };

  const updatedGoals = [
    ...goals,
    newGoal,
  ];

  saveGoals(updatedGoals);

  notifyGoalUpdate();

  return newGoal;
}
export function updateGoal(
  goalId,
  updates
) {
  const goals =
    getGoals();

  const updatedGoals =
    goals.map((goal) => {
      if (
        String(goal.id) !==
        String(goalId)
      ) {
        return goal;
      }

      const nextStatus =
        updates.status !==
        undefined
          ? updates.status
          : goal.status;

      return {
        ...goal,
        ...updates,

        baselineValue:
          updates.baselineValue !==
          undefined
            ? Number(
                updates.baselineValue
              ) || 0
            : Number(
                goal.baselineValue
              ) || 0,

        currentValue:
          updates.currentValue !==
          undefined
            ? Number(
                updates.currentValue
              ) || 0
            : Number(
                goal.currentValue
              ) || 0,

        targetValue:
          updates.targetValue !==
          undefined
            ? Number(
                updates.targetValue
              ) || 0
            : Number(
                goal.targetValue
              ) || 0,

        goalType:
          updates.goalType !==
          undefined
            ? updates.goalType
            : goal.goalType ||
              "Short-Term",

        measurementMethod:
          updates.measurementMethod !==
          undefined
            ? updates.measurementMethod
            : goal.measurementMethod ||
              "",

        treatmentPlanId:
          updates.treatmentPlanId !==
          undefined
            ? updates.treatmentPlanId
            : goal.treatmentPlanId ||
              "",

        achievedAt:
          nextStatus === "Achieved"
            ? goal.achievedAt ||
              new Date().toISOString()
            : "",

        updatedAt:
          new Date().toISOString(),
      };
    });

  saveGoals(updatedGoals);

  notifyGoalUpdate();

  return updatedGoals.find(
    (goal) =>
      String(goal.id) ===
      String(goalId)
  );
}
export function deleteGoal(
  goalId
) {
  const goals =
    getGoals();

  const updatedGoals =
    goals.filter(
      (goal) =>
        String(goal.id) !==
        String(goalId)
    );

  saveGoals(updatedGoals);

  notifyGoalUpdate();
}

export function getGoalsByPatientId(
  patientId
) {
  return getGoals().filter(
    (goal) =>
      String(goal.patientId) ===
      String(patientId)
  );
}

export function getActiveGoalsByPatientId(
  patientId
) {
  return getGoalsByPatientId(
    patientId
  ).filter(
    (goal) =>
      goal.status === "Active"
  );
}

export function getGoalsByTreatmentPlanId(
  treatmentPlanId
) {
  return getGoals().filter(
    (goal) =>
      String(
        goal.treatmentPlanId
      ) ===
      String(
        treatmentPlanId
      )
  );
}