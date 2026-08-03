import { apiFetch } from "./api";

export function getGoals(
  patientId = ""
) {
  const query = patientId
    ? `?patientId=${patientId}`
    : "";

  return apiFetch(
    `/goals${query}`
  );
}

export function createGoal(
  goalData
) {
  return apiFetch("/goals", {
    method: "POST",
    body: JSON.stringify(
      goalData
    ),
  });
}

export function updateGoal(
  goalId,
  goalData
) {
  return apiFetch(
    `/goals/${goalId}`,
    {
      method: "PUT",
      body: JSON.stringify(
        goalData
      ),
    }
  );
}

export function deleteGoal(
  goalId
) {
  return apiFetch(
    `/goals/${goalId}`,
    {
      method: "DELETE",
    }
  );
}
