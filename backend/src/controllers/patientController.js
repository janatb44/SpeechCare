const {
  createPatient,
  deletePatient,
  getAllPatients,
  getPatientById,
  updatePatient,
} = require("../models/patientModel");

const ALLOWED_STATUSES = [
  "Active",
  "Inactive",
  "Discharged",
];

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

function validateStatus(status) {
  return ALLOWED_STATUSES.includes(
    status
  );
}

async function listPatients(
  request,
  response
) {
  try {
    const {
      search = "",
      status = "All",
    } = request.query;

    if (
      status !== "All" &&
      !validateStatus(status)
    ) {
      return response.status(400).json({
        message:
          "Invalid patient status.",
      });
    }

    const patients =
      await getAllPatients({
        search,
        status,
      });

    return response.json({
      patients,
      count: patients.length,
    });
  } catch (error) {
    console.error(
      "List patients error:",
      error
    );

    return response.status(500).json({
      message:
        "Could not load patients.",
    });
  }
}

async function getPatient(
  request,
  response
) {
  try {
    const patient =
      await getPatientById(
        request.params.patientId
      );

    if (!patient) {
      return response.status(404).json({
        message:
          "Patient was not found.",
      });
    }

    return response.json({
      patient,
    });
  } catch (error) {
    console.error(
      "Get patient error:",
      error
    );

    return response.status(500).json({
      message:
        "Could not load the patient.",
    });
  }
}

async function addPatient(
  request,
  response
) {
  try {
    const {
      fullName,
      dateOfBirth = null,
      caregiverName = null,
      phone = null,
      therapyConcern = null,
      status = "Active",
    } = request.body;

    if (!fullName?.trim()) {
      return response.status(400).json({
        message:
          "Patient full name is required.",
      });
    }

    if (!validateStatus(status)) {
      return response.status(400).json({
        message:
          "Invalid patient status.",
      });
    }

    const patient =
      await createPatient({
        fullName:
          fullName.trim(),
        dateOfBirth:
          dateOfBirth || null,
        caregiverName:
          cleanOptionalText(
            caregiverName
          ),
        phone:
          cleanOptionalText(phone),
        therapyConcern:
          cleanOptionalText(
            therapyConcern
          ),
        status,
        createdBy:
          request.user.id,
      });

    return response.status(201).json({
      message:
        "Patient created successfully.",
      patient,
    });
  } catch (error) {
    console.error(
      "Create patient error:",
      error
    );

    return response.status(500).json({
      message:
        "Could not create the patient.",
    });
  }
}

async function editPatient(
  request,
  response
) {
  try {
    const existingPatient =
      await getPatientById(
        request.params.patientId
      );

    if (!existingPatient) {
      return response.status(404).json({
        message:
          "Patient was not found.",
      });
    }

    const {
      fullName =
        existingPatient.fullName,
      dateOfBirth =
        existingPatient.dateOfBirth,
      caregiverName =
        existingPatient.caregiverName,
      phone =
        existingPatient.phone,
      therapyConcern =
        existingPatient.therapyConcern,
      status =
        existingPatient.status,
    } = request.body;

    if (!fullName?.trim()) {
      return response.status(400).json({
        message:
          "Patient full name is required.",
      });
    }

    if (!validateStatus(status)) {
      return response.status(400).json({
        message:
          "Invalid patient status.",
      });
    }

    const patient =
      await updatePatient(
        request.params.patientId,
        {
          fullName:
            fullName.trim(),
          dateOfBirth:
            dateOfBirth || null,
          caregiverName:
            cleanOptionalText(
              caregiverName
            ),
          phone:
            cleanOptionalText(phone),
          therapyConcern:
            cleanOptionalText(
              therapyConcern
            ),
          status,
        }
      );

    return response.json({
      message:
        "Patient updated successfully.",
      patient,
    });
  } catch (error) {
    console.error(
      "Update patient error:",
      error
    );

    return response.status(500).json({
      message:
        "Could not update the patient.",
    });
  }
}

async function removePatient(
  request,
  response
) {
  try {
    const deletedPatient =
      await deletePatient(
        request.params.patientId
      );

    if (!deletedPatient) {
      return response.status(404).json({
        message:
          "Patient was not found.",
      });
    }

    return response.json({
      message:
        "Patient deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete patient error:",
      error
    );

    return response.status(500).json({
      message:
        "Could not delete the patient.",
    });
  }
}

module.exports = {
  addPatient,
  editPatient,
  getPatient,
  listPatients,
  removePatient,
};
