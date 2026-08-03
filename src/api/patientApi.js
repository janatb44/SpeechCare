import { apiFetch } from "./api";

export function getPatients() {
  return apiFetch("/patients");
}

export function createPatient(patient) {
  return apiFetch("/patients", {
    method: "POST",
    body: JSON.stringify(patient),
  });
}

export function deletePatient(patientId) {
  return apiFetch(`/patients/${patientId}`, {
    method: "DELETE",
  });
}

export function updatePatient(patientId, patient) {
  return apiFetch(`/patients/${patientId}`, {
    method: "PUT",
    body: JSON.stringify(patient),
  });
}