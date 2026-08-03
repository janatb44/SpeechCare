const PAYMENT_METHODS =
  require("../constants/paymentMethods");

const {
  createPayment,
  deletePayment,
  getAllPayments,
  getPaymentById,
  updatePayment,
} = require("../models/paymentModel");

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

function toAmount(value) {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? amount
    : NaN;
}

async function listPayments(
  request,
  response
) {
  const {
    patientId = null,
  } = request.query;

  const payments =
    await getAllPayments({
      patientId,
    });

  return response.json({
    payments,
    count: payments.length,
  });
}

async function getPayment(
  request,
  response
) {
  const payment =
    await getPaymentById(
      request.params.paymentId
    );

  if (!payment) {
    return response.status(404).json({
      message:
        "Payment was not found.",
    });
  }

  return response.json({
    payment,
  });
}

async function addPayment(
  request,
  response
) {
  const {
    patientId,
    appointmentId = null,
    invoiceNumber = null,
    service,
    serviceDate,
    totalAmount,
    paidAmount = 0,
    paymentMethod = null,
    paymentDate = null,
    note = null,
  } = request.body;

  if (!patientId) {
    return response.status(400).json({
      message:
        "Patient is required.",
    });
  }

  if (!service?.trim()) {
    return response.status(400).json({
      message:
        "Service is required.",
    });
  }

  if (!serviceDate) {
    return response.status(400).json({
      message:
        "Service date is required.",
    });
  }

  const total =
    toAmount(totalAmount);

  const paid =
    toAmount(paidAmount);

  if (
    !Number.isFinite(total) ||
    total <= 0
  ) {
    return response.status(400).json({
      message:
        "Total amount must be greater than zero.",
    });
  }

  if (
    !Number.isFinite(paid) ||
    paid < 0 ||
    paid > total
  ) {
    return response.status(400).json({
      message:
        "Paid amount must be between zero and the total amount.",
    });
  }

  if (
    paymentMethod &&
    !PAYMENT_METHODS.includes(
      paymentMethod
    )
  ) {
    return response.status(400).json({
      message:
        "Invalid payment method.",
    });
  }

  const payment =
    await createPayment({
      patientId,
      appointmentId,
      createdBy:
        request.user.id,
      invoiceNumber:
        cleanOptionalText(
          invoiceNumber
        ),
      service:
        service.trim(),
      serviceDate,
      totalAmount: total,
      paidAmount: paid,
      paymentMethod:
        paymentMethod || null,
      paymentDate:
        paymentDate ||
        (paid > 0
          ? new Date()
              .toISOString()
              .slice(0, 10)
          : null),
      note:
        cleanOptionalText(note),
    });

  return response.status(201).json({
    message:
      "Invoice created successfully.",
    payment,
  });
}

async function editPayment(
  request,
  response
) {
  const existingPayment =
    await getPaymentById(
      request.params.paymentId
    );

  if (!existingPayment) {
    return response.status(404).json({
      message:
        "Payment was not found.",
    });
  }

  const {
    appointmentId =
      existingPayment.appointmentId,
    invoiceNumber =
      existingPayment.invoiceNumber,
    service =
      existingPayment.service,
    serviceDate =
      existingPayment.serviceDate,
    totalAmount =
      existingPayment.totalAmount,
    paidAmount =
      existingPayment.paidAmount,
    paymentMethod =
      existingPayment.paymentMethod,
    paymentDate =
      existingPayment.paymentDate,
    note =
      existingPayment.note,
  } = request.body;

  if (!service?.trim()) {
    return response.status(400).json({
      message:
        "Service is required.",
    });
  }

  if (!serviceDate) {
    return response.status(400).json({
      message:
        "Service date is required.",
    });
  }

  const total =
    toAmount(totalAmount);

  const paid =
    toAmount(paidAmount);

  if (
    !Number.isFinite(total) ||
    total <= 0
  ) {
    return response.status(400).json({
      message:
        "Total amount must be greater than zero.",
    });
  }

  if (
    !Number.isFinite(paid) ||
    paid < 0 ||
    paid > total
  ) {
    return response.status(400).json({
      message:
        "Paid amount must be between zero and the total amount.",
    });
  }

  if (
    paymentMethod &&
    !PAYMENT_METHODS.includes(
      paymentMethod
    )
  ) {
    return response.status(400).json({
      message:
        "Invalid payment method.",
    });
  }

  const payment =
    await updatePayment(
      request.params.paymentId,
      {
        appointmentId,
        invoiceNumber:
          cleanOptionalText(
            invoiceNumber
          ),
        service:
          service.trim(),
        serviceDate,
        totalAmount: total,
        paidAmount: paid,
        paymentMethod:
          paymentMethod || null,
        paymentDate:
          paymentDate ||
          (paid > 0
            ? new Date()
                .toISOString()
                .slice(0, 10)
            : null),
        note:
          cleanOptionalText(note),
      }
    );

  return response.json({
    message:
      "Payment updated successfully.",
    payment,
  });
}

async function removePayment(
  request,
  response
) {
  const deletedPayment =
    await deletePayment(
      request.params.paymentId
    );

  if (!deletedPayment) {
    return response.status(404).json({
      message:
        "Payment was not found.",
    });
  }

  return response.json({
    message:
      "Payment deleted successfully.",
  });
}

module.exports = {
  addPayment,
  editPayment,
  getPayment,
  listPayments,
  removePayment,
};
