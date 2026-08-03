import { apiFetch } from "./api";

export function getSettings() {
  return apiFetch("/settings");
}

export function saveSettings(settings) {
  return apiFetch("/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export function resetSettings() {
  return apiFetch("/settings", {
    method: "DELETE",
  });
}