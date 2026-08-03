const APPOINTMENT_STATUSES =
  require("../constants/appointmentStatuses");

const {
  createAppointment,
  deleteAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
} = require("../models/appointmentModel");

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

async function listAppointments(
  request,
  response
) {
  const {
    patientId = null,
    status = null,
  } = request.query;

  if (
    status &&
    !APPOINTMENT_STATUSES.includes(
      status
    )
  ) {
    return response.status(400).json({
      message:
        "Invalid appointment status.",
    });
  }

  const appointments =
    await getAllAppointments({
      patientId,
      status,
    });

  return response.json({
    appointments,
    count: appointments.length,
  });
}

async function getAppointment(
  request,
  response
) {
  const appointment =
    await getAppointmentById(
      request.params.appointmentId
    );

  if (!appointment) {
    return response.status(404).json({
      message:
        "Appointment was not found.",
    });
  }

  return response.json({
    appointment,
  });
}

async function addAppointment(
  request,
  response
) {
  const {
    patientId,
    appointmentDate,
    appointmentTime,
    therapyType,
    status = "Scheduled",
    note = null,
  } = request.body;

  if (!patientId) {
    return response.status(400).json({
      message:
        "Patient is required.",
    });
  }

  if (!appointmentDate) {
    return response.status(400).json({
      message:
        "Appointment date is required.",
    });
  }

  if (!appointmentTime) {
    return response.status(400).json({
      message:
        "Appointment time is required.",
    });
  }

  if (!therapyType?.trim()) {
    return response.status(400).json({
      message:
        "Therapy type is required.",
    });
  }

  if (
    !APPOINTMENT_STATUSES.includes(
      status
    )
  ) {
    return response.status(400).json({
      message:
        "Invalid appointment status.",
    });
  }

  try {
    const appointment =
      await createAppointment({
        patientId,
        therapistId:
          request.user.id,
        appointmentDate,
        appointmentTime,
        therapyType:
          therapyType.trim(),
        status,
        note:
          cleanOptionalText(note),
      });

    return response
      .status(201)
      .json({
        message:
          "Appointment created successfully.",
        appointment,
      });
  } catch (error) {
    if (error.code === "23505") {
      return response.status(409).json({
        message:
          "This date and time are already booked.",
      });
    }

    if (error.code === "23503") {
      return response.status(400).json({
        message:
          "The selected patient does not exist.",
      });
    }

    throw error;
  }
}

async function editAppointment(
  request,
  response
) {
  const existing =
    await getAppointmentById(
      request.params.appointmentId
    );

  if (!existing) {
    return response.status(404).json({
      message:
        "Appointment was not found.",
    });
  }

  const {
    patientId =
      existing.patientId,
    appointmentDate =
      existing.appointmentDate,
    appointmentTime =
      existing.appointmentTime,
    therapyType =
      existing.therapyType,
    status =
      existing.status,
    note =
      existing.note,
  } = request.body;

  if (!patientId) {
    return response.status(400).json({
      message:
        "Patient is required.",
    });
  }

  if (!appointmentDate) {
    return response.status(400).json({
      message:
        "Appointment date is required.",
    });
  }

  if (!appointmentTime) {
    return response.status(400).json({
      message:
        "Appointment time is required.",
    });
  }

  if (!therapyType?.trim()) {
    return response.status(400).json({
      message:
        "Therapy type is required.",
    });
  }

  if (
    !APPOINTMENT_STATUSES.includes(
      status
    )
  ) {
    return response.status(400).json({
      message:
        "Invalid appointment status.",
    });
  }

  try {
    const appointment =
      await updateAppointment(
        request.params.appointmentId,
        {
          patientId,
          appointmentDate,
          appointmentTime,
          therapyType:
            therapyType.trim(),
          status,
          note:
            cleanOptionalText(note),
        }
      );

    return response.json({
      message:
        "Appointment updated successfully.",
      appointment,
    });
  } catch (error) {
    if (error.code === "23505") {
      return response.status(409).json({
        message:
          "This date and time are already booked.",
      });
    }

    if (error.code === "23503") {
      return response.status(400).json({
        message:
          "The selected patient does not exist.",
      });
    }

    throw error;
  }
}

async function removeAppointment(
  request,
  response
) {
  const deleted =
    await deleteAppointment(
      request.params.appointmentId
    );

  if (!deleted) {
    return response.status(404).json({
      message:
        "Appointment was not found.",
    });
  }

  return response.json({
    message:
      "Appointment deleted successfully.",
  });
}

module.exports = {
  addAppointment,
  editAppointment,
  getAppointment,
  listAppointments,
  removeAppointment,
};
