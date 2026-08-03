const SESSION_STATUSES =
  require("../constants/sessionStatuses");

const {
  createSession,
  deleteSession,
  getAllSessions,
  getSessionByAppointmentId,
  getSessionById,
  updateSession,
} = require("../models/sessionModel");

function cleanText(value) {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  const cleaned = String(value).trim();
  return cleaned || null;
}

function validateSessionPayload(
  body,
  existing = {}
) {
  const data = {
    appointmentId:
      body.appointmentId ??
      existing.appointmentId ??
      null,
    therapistName:
      body.therapistName ??
      existing.therapistName ??
      null,
    sessionDate:
      body.sessionDate ??
      existing.sessionDate,
    sessionTime:
      body.sessionTime ??
      existing.sessionTime ??
      null,
    status:
      body.status ??
      existing.status ??
      "Draft",
    subjective:
      body.subjective ??
      existing.subjective ??
      null,
    objective:
      body.objective ??
      existing.objective ??
      null,
    assessment:
      body.assessment ??
      existing.assessment ??
      null,
    plan:
      body.plan ??
      existing.plan ??
      null,
    activities:
      body.activities ??
      existing.activities ??
      null,
    homeProgram:
      body.homeProgram ??
      existing.homeProgram ??
      null,
    nextSessionPlan:
      body.nextSessionPlan ??
      existing.nextSessionPlan ??
      null,
    goalResults:
      Array.isArray(body.goalResults)
        ? body.goalResults
        : existing.goalResults || [],
    signedAt:
      body.signedAt ??
      existing.signedAt ??
      null,
  };

  if (!data.sessionDate) {
    return {
      error:
        "Session date is required.",
    };
  }

  if (
    !SESSION_STATUSES.includes(
      data.status
    )
  ) {
    return {
      error:
        "Invalid session status.",
    };
  }

  if (
    data.status === "Final" &&
    !String(data.objective || "").trim()
  ) {
    return {
      error:
        "Objective information is required before finalizing.",
    };
  }

  if (
    data.status === "Final" &&
    !String(data.assessment || "").trim()
  ) {
    return {
      error:
        "Assessment information is required before finalizing.",
    };
  }

  return {
    data: {
      ...data,
      therapistName:
        cleanText(data.therapistName),
      subjective:
        cleanText(data.subjective),
      objective:
        cleanText(data.objective),
      assessment:
        cleanText(data.assessment),
      plan:
        cleanText(data.plan),
      activities:
        cleanText(data.activities),
      homeProgram:
        cleanText(data.homeProgram),
      nextSessionPlan:
        cleanText(data.nextSessionPlan),
    },
  };
}

async function listSessions(
  request,
  response
) {
  const sessions =
    await getAllSessions({
      patientId:
        request.query.patientId ||
        null,
      appointmentId:
        request.query.appointmentId ||
        null,
      status:
        request.query.status ||
        null,
    });

  return response.json({
    sessions,
    count: sessions.length,
  });
}

async function getSession(
  request,
  response
) {
  const session =
    await getSessionById(
      request.params.sessionId
    );

  if (!session) {
    return response.status(404).json({
      message:
        "Session was not found.",
    });
  }

  return response.json({
    session,
  });
}

async function getSessionForAppointment(
  request,
  response
) {
  const session =
    await getSessionByAppointmentId(
      request.params.appointmentId
    );

  return response.json({
    session: session || null,
  });
}

async function addSession(
  request,
  response
) {
  if (!request.body.patientId) {
    return response.status(400).json({
      message:
        "Patient is required.",
    });
  }

  const validation =
    validateSessionPayload(
      request.body
    );

  if (validation.error) {
    return response.status(400).json({
      message: validation.error,
    });
  }

  try {
    const session =
      await createSession({
        ...validation.data,
        patientId:
          request.body.patientId,
        therapistId:
          request.user.id,
      });

    return response
      .status(201)
      .json({
        message:
          "Session saved successfully.",
        session,
      });
  } catch (error) {
    if (error.code === "23505") {
      return response.status(409).json({
        message:
          "A session note already exists for this appointment.",
      });
    }

    if (error.code === "23503") {
      return response.status(400).json({
        message:
          "The selected patient or appointment does not exist.",
      });
    }

    throw error;
  }
}

async function editSession(
  request,
  response
) {
  const existing =
    await getSessionById(
      request.params.sessionId
    );

  if (!existing) {
    return response.status(404).json({
      message:
        "Session was not found.",
    });
  }

  const validation =
    validateSessionPayload(
      request.body,
      existing
    );

  if (validation.error) {
    return response.status(400).json({
      message: validation.error,
    });
  }

  const session =
    await updateSession(
      request.params.sessionId,
      validation.data
    );

  return response.json({
    message:
      "Session updated successfully.",
    session,
  });
}

async function removeSession(
  request,
  response
) {
  const deleted =
    await deleteSession(
      request.params.sessionId
    );

  if (!deleted) {
    return response.status(404).json({
      message:
        "Session was not found.",
    });
  }

  return response.json({
    message:
      "Session deleted successfully.",
  });
}

module.exports = {
  addSession,
  editSession,
  getSession,
  getSessionForAppointment,
  listSessions,
  removeSession,
};
