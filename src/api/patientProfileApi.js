import { apiFetch } from "./api";

export function getPatientById(patientId) {
  return apiFetch(`/patients/${patientId}`);
}

export function getPatientAppointments(patientId) {
  return apiFetch(
    `/appointments?patientId=${patientId}`
  );
}