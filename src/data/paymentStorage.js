const PAYMENTS_KEY =
  "speechcare-payments";

export function getPayments() {
  try {
    const savedPayments =
      localStorage.getItem(
        PAYMENTS_KEY
      );

    return savedPayments
      ? JSON.parse(savedPayments)
      : [];
  } catch (error) {
    console.error(
      "Could not load payments:",
      error
    );

    return [];
  }
}

function savePayments(payments) {
  localStorage.setItem(
    PAYMENTS_KEY,
    JSON.stringify(payments)
  );
}

export function addPayment(
  paymentData
) {
  const payments =
    getPayments();

  const totalAmount =
    Number(
      paymentData.totalAmount
    ) || 0;

  const paidAmount =
    Number(
      paymentData.paidAmount
    ) || 0;

  const remainingAmount =
    Math.max(
      totalAmount - paidAmount,
      0
    );

  let status = "Unpaid";

  if (
    paidAmount > 0 &&
    paidAmount < totalAmount
  ) {
    status = "Partial";
  }

  if (
    totalAmount > 0 &&
    paidAmount >= totalAmount
  ) {
    status = "Paid";
  }

  const newPayment = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `payment-${Date.now()}`,

    ...paymentData,

    totalAmount,
    paidAmount,
    remainingAmount,
    status,

    createdAt:
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),
  };

  const updatedPayments = [
    ...payments,
    newPayment,
  ];

  savePayments(
    updatedPayments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-payments-updated"
    )
  );

  return newPayment;
}

export function updatePayment(
  paymentId,
  updates
) {
  const payments =
    getPayments();

  const updatedPayments =
    payments.map((payment) => {
      if (
        String(payment.id) !==
        String(paymentId)
      ) {
        return payment;
      }

      const totalAmount =
        Number(
          updates.totalAmount ??
          payment.totalAmount
        ) || 0;

      const paidAmount =
        Number(
          updates.paidAmount ??
          payment.paidAmount
        ) || 0;

      const remainingAmount =
        Math.max(
          totalAmount - paidAmount,
          0
        );

      let status = "Unpaid";

      if (
        paidAmount > 0 &&
        paidAmount < totalAmount
      ) {
        status = "Partial";
      }

      if (
        totalAmount > 0 &&
        paidAmount >= totalAmount
      ) {
        status = "Paid";
      }

      return {
        ...payment,
        ...updates,
        totalAmount,
        paidAmount,
        remainingAmount,
        status,
        updatedAt:
          new Date().toISOString(),
      };
    });

  savePayments(
    updatedPayments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-payments-updated"
    )
  );

  return updatedPayments.find(
    (payment) =>
      String(payment.id) ===
      String(paymentId)
  );
}

export function deletePayment(
  paymentId
) {
  const payments =
    getPayments();

  const updatedPayments =
    payments.filter(
      (payment) =>
        String(payment.id) !==
        String(paymentId)
    );

  savePayments(
    updatedPayments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-payments-updated"
    )
  );
}

export function getPaymentsByPatientId(
  patientId
) {
  return getPayments().filter(
    (payment) =>
      String(payment.patientId) ===
      String(patientId)
  );
}