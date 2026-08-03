import { apiFetch } from "./api";

export function getAppointments(
  patientId = ""
) {
  const query = patientId
    ? `?patientId=${patientId}`
    : "";

  return apiFetch(
    `/appointments${query}`
  );
}

export function createAppointment(data) {
  return apiFetch("/appointments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAppointment(id, data) {
  return apiFetch(
    `/appointments/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}

export function deleteAppointment(id) {
  return apiFetch(
    `/appointments/${id}`,
    {
      method: "DELETE",
    }
  );
}