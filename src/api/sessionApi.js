import { apiFetch } from "./api";

export function getSessions(
  patientId = ""
) {
  const query = patientId
    ? `?patientId=${patientId}`
    : "";

  return apiFetch(
    `/sessions${query}`
  );
}

export function getSessionByAppointmentId(
  appointmentId
) {
  return apiFetch(
    `/sessions/appointment/${appointmentId}`
  );
}

export function createSession(
  sessionData
) {
  return apiFetch("/sessions", {
    method: "POST",
    body: JSON.stringify(
      sessionData
    ),
  });
}

export function updateSession(
  sessionId,
  sessionData
) {
  return apiFetch(
    `/sessions/${sessionId}`,
    {
      method: "PUT",
      body: JSON.stringify(
        sessionData
      ),
    }
  );
}

export function deleteSession(
  sessionId
) {
  return apiFetch(
    `/sessions/${sessionId}`,
    {
      method: "DELETE",
    }
  );
}
