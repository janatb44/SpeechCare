import { apiFetch } from "./api";

export function getPayments(patientId = "") {
  const query = patientId
    ? `?patientId=${patientId}`
    : "";

  return apiFetch(`/payments${query}`);
}

export function createPayment(paymentData) {
  return apiFetch("/payments", {
    method: "POST",
    body: JSON.stringify(paymentData),
  });
}

export function updatePayment(
  paymentId,
  paymentData
) {
  return apiFetch(
    `/payments/${paymentId}`,
    {
      method: "PUT",
      body: JSON.stringify(
        paymentData
      ),
    }
  );
}

export function deletePayment(paymentId) {
  return apiFetch(
    `/payments/${paymentId}`,
    {
      method: "DELETE",
    }
  );
}