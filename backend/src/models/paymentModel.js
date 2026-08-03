const pool = require("../config/database");

function mapPayment(row) {
  if (!row) {
    return null;
  }

  const totalAmount =
    Number(row.total_amount || 0);

  const paidAmount =
    Number(row.paid_amount || 0);

  const remainingAmount =
    Math.max(
      totalAmount - paidAmount,
      0
    );

  let status = "Unpaid";

  if (
    totalAmount > 0 &&
    paidAmount >= totalAmount
  ) {
    status = "Paid";
  } else if (paidAmount > 0) {
    status = "Partial";
  }

  return {
    id: row.id,
    patientId: row.patient_id,
    patientName:
      row.patient_name || null,
    appointmentId:
      row.appointment_id,
    createdBy: row.created_by,
    invoiceNumber:
      row.invoice_number,
    service:
      row.service,
    serviceDate:
      row.service_date,
    totalAmount,
    paidAmount,
    remainingAmount,
    status,
    paymentMethod:
      row.payment_method,
    paymentDate:
      row.payment_date,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAllPayments({
  patientId = null,
} = {}) {
  const values = [];
  const conditions = [];

  if (patientId) {
    values.push(patientId);

    conditions.push(
      `pay.patient_id = $${values.length}`
    );
  }

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

  const result = await pool.query(
    `
      SELECT
        pay.id,
        pay.patient_id,
        pat.full_name AS patient_name,
        pay.appointment_id,
        pay.created_by,
        pay.invoice_number,
        pay.service,
        pay.service_date,
        pay.total_amount,
        pay.paid_amount,
        pay.payment_method,
        pay.payment_date,
        pay.note,
        pay.created_at,
        pay.updated_at
      FROM payments pay
      INNER JOIN patients pat
        ON pat.id = pay.patient_id
      ${whereClause}
      ORDER BY pay.created_at DESC
    `,
    values
  );

  return result.rows.map(mapPayment);
}

async function getPaymentById(
  paymentId
) {
  const result = await pool.query(
    `
      SELECT
        pay.id,
        pay.patient_id,
        pat.full_name AS patient_name,
        pay.appointment_id,
        pay.created_by,
        pay.invoice_number,
        pay.service,
        pay.service_date,
        pay.total_amount,
        pay.paid_amount,
        pay.payment_method,
        pay.payment_date,
        pay.note,
        pay.created_at,
        pay.updated_at
      FROM payments pay
      INNER JOIN patients pat
        ON pat.id = pay.patient_id
      WHERE pay.id = $1
      LIMIT 1
    `,
    [paymentId]
  );

  return mapPayment(
    result.rows[0]
  );
}

async function createPayment({
  patientId,
  appointmentId = null,
  createdBy = null,
  invoiceNumber = null,
  service,
  serviceDate,
  totalAmount,
  paidAmount = 0,
  paymentMethod = null,
  paymentDate = null,
  note = null,
}) {
  const result = await pool.query(
    `
      INSERT INTO payments (
        patient_id,
        appointment_id,
        created_by,
        invoice_number,
        service,
        service_date,
        total_amount,
        paid_amount,
        payment_method,
        payment_date,
        note
      )
      VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11
      )
      RETURNING id
    `,
    [
      patientId,
      appointmentId,
      createdBy,
      invoiceNumber,
      service,
      serviceDate,
      totalAmount,
      paidAmount,
      paymentMethod,
      paymentDate,
      note,
    ]
  );

  return getPaymentById(
    result.rows[0].id
  );
}

async function updatePayment(
  paymentId,
  {
    appointmentId = null,
    invoiceNumber = null,
    service,
    serviceDate,
    totalAmount,
    paidAmount,
    paymentMethod = null,
    paymentDate = null,
    note = null,
  }
) {
  const result = await pool.query(
    `
      UPDATE payments
      SET
        appointment_id = $1,
        invoice_number = $2,
        service = $3,
        service_date = $4,
        total_amount = $5,
        paid_amount = $6,
        payment_method = $7,
        payment_date = $8,
        note = $9,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $10
      RETURNING id
    `,
    [
      appointmentId,
      invoiceNumber,
      service,
      serviceDate,
      totalAmount,
      paidAmount,
      paymentMethod,
      paymentDate,
      note,
      paymentId,
    ]
  );

  if (!result.rows[0]) {
    return null;
  }

  return getPaymentById(
    result.rows[0].id
  );
}

async function deletePayment(
  paymentId
) {
  const result = await pool.query(
    `
      DELETE FROM payments
      WHERE id = $1
      RETURNING id
    `,
    [paymentId]
  );

  return result.rows[0] || null;
}

module.exports = {
  createPayment,
  deletePayment,
  getAllPayments,
  getPaymentById,
  updatePayment,
};
