const PATIENTS_KEY = "speechcare-patients";

export function getPatients() {
  try {
    const savedPatients =
      localStorage.getItem(PATIENTS_KEY);

    return savedPatients
      ? JSON.parse(savedPatients)
      : [];
  } catch (error) {
    console.error(
      "Could not load patients:",
      error
    );

    return [];
  }
}

function savePatients(patients) {
  localStorage.setItem(
    PATIENTS_KEY,
    JSON.stringify(patients)
  );
}

export function addPatient(patientData) {
  const patients = getPatients();

  const newPatient = {
    id:
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `patient-${Date.now()}`,

    ...patientData,

    status: "Active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const updatedPatients = [
    ...patients,
    newPatient,
  ];

  savePatients(updatedPatients);

  window.dispatchEvent(
    new Event(
      "speechcare-patients-updated"
    )
  );

  return newPatient;
}

export function getPatientById(
  patientId
) {
  return getPatients().find(
    (patient) =>
      String(patient.id) ===
      String(patientId)
  );
}

export function updatePatient(
  patientId,
  updates
) {
  const patients = getPatients();

  const updatedPatients =
    patients.map((patient) =>
      String(patient.id) ===
      String(patientId)
        ? {
            ...patient,
            ...updates,
            updatedAt:
              new Date().toISOString(),
          }
        : patient
    );

  savePatients(updatedPatients);

  window.dispatchEvent(
    new Event(
      "speechcare-patients-updated"
    )
  );

  return updatedPatients.find(
    (patient) =>
      String(patient.id) ===
      String(patientId)
  );
}

export function deletePatient(
  patientId
) {
  const patients = getPatients();

  const updatedPatients =
    patients.filter(
      (patient) =>
        String(patient.id) !==
        String(patientId)
    );

  savePatients(updatedPatients);

  window.dispatchEvent(
    new Event(
      "speechcare-patients-updated"
    )
  );
}