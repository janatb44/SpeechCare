const APPOINTMENTS_KEY =
  "speechcare-appointments";

export function getAppointments() {
  try {
    const savedAppointments =
      localStorage.getItem(
        APPOINTMENTS_KEY
      );

    return savedAppointments
      ? JSON.parse(
          savedAppointments
        )
      : [];
  } catch (error) {
    console.error(
      "Could not load appointments:",
      error
    );

    return [];
  }
}

function saveAppointments(
  appointments
) {
  localStorage.setItem(
    APPOINTMENTS_KEY,
    JSON.stringify(appointments)
  );
}

export function addAppointment(
  appointmentData
) {
  const appointments =
    getAppointments();

  const newAppointment = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `appointment-${Date.now()}`,

    ...appointmentData,

    status: "Scheduled",

    createdAt:
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),
  };

  const updatedAppointments = [
    ...appointments,
    newAppointment,
  ];

  saveAppointments(
    updatedAppointments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-appointments-updated"
    )
  );

  return newAppointment;
}

export function getAppointmentById(
  appointmentId
) {
  return getAppointments().find(
    (appointment) =>
      String(appointment.id) ===
      String(appointmentId)
  );
}

export function updateAppointment(
  appointmentId,
  updates
) {
  const appointments =
    getAppointments();

  const updatedAppointments =
    appointments.map(
      (appointment) =>
        String(
          appointment.id
        ) ===
        String(appointmentId)
          ? {
              ...appointment,
              ...updates,
              updatedAt:
                new Date().toISOString(),
            }
          : appointment
    );

  saveAppointments(
    updatedAppointments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-appointments-updated"
    )
  );

  return updatedAppointments.find(
    (appointment) =>
      String(appointment.id) ===
      String(appointmentId)
  );
}

export function deleteAppointment(
  appointmentId
) {
  const appointments =
    getAppointments();

  const updatedAppointments =
    appointments.filter(
      (appointment) =>
        String(
          appointment.id
        ) !==
        String(appointmentId)
    );

  saveAppointments(
    updatedAppointments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-appointments-updated"
    )
  );
}

export function getAppointmentsByPatientId(
  patientId
) {
  return getAppointments().filter(
    (appointment) =>
      String(
        appointment.patientId
      ) ===
      String(patientId)
  );
}