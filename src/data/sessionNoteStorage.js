const SESSION_NOTES_KEY =
  "speechcare-session-notes";

export function getSessionNotes() {
  try {
    const savedNotes =
      localStorage.getItem(
        SESSION_NOTES_KEY
      );

    return savedNotes
      ? JSON.parse(savedNotes)
      : [];
  } catch (error) {
    console.error(
      "Could not load session notes:",
      error
    );

    return [];
  }
}

function saveSessionNotes(notes) {
  localStorage.setItem(
    SESSION_NOTES_KEY,
    JSON.stringify(notes)
  );
}

function notifySessionNoteUpdate() {
  window.dispatchEvent(
    new Event(
      "speechcare-session-notes-updated"
    )
  );
}

export function addSessionNote(
  sessionData
) {
  const notes =
    getSessionNotes();

  const now =
    new Date().toISOString();

  const newSessionNote = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `session-note-${Date.now()}`,

    patientId:
      sessionData.patientId,

    appointmentId:
      sessionData.appointmentId ||
      "",

    sessionDate:
      sessionData.sessionDate ||
      "",

    therapistName:
      sessionData.therapistName ||
      "",

    subjective:
      sessionData.subjective ||
      "",

    objective:
      sessionData.objective ||
      "",

    assessment:
      sessionData.assessment ||
      "",

    plan:
      sessionData.plan ||
      "",

    activities:
      sessionData.activities ||
      "",

    homeProgram:
      sessionData.homeProgram ||
      "",

    nextSessionPlan:
      sessionData.nextSessionPlan ||
      "",

    goalResults:
      Array.isArray(
        sessionData.goalResults
      )
        ? sessionData.goalResults.map(
            (result) => ({
              goalId:
                result.goalId ||
                "",

              opportunities:
                Number(
                  result.opportunities
                ) || 0,

              independentCorrect:
                Number(
                  result.independentCorrect
                ) || 0,

              cuedCorrect:
                Number(
                  result.cuedCorrect
                ) || 0,

              incorrect:
                Number(
                  result.incorrect
                ) || 0,

              cueLevel:
                result.cueLevel ||
                "Independent",

              notes:
                result.notes ||
                "",
            })
          )
        : [],

    status:
      sessionData.status ||
      "Draft",

    signedAt:
      sessionData.signedAt ||
      "",

    createdAt: now,

    updatedAt: now,
  };

  const updatedNotes = [
    ...notes,
    newSessionNote,
  ];

  saveSessionNotes(
    updatedNotes
  );

  notifySessionNoteUpdate();

  return newSessionNote;
}

export function updateSessionNote(
  sessionNoteId,
  updates
) {
  const notes =
    getSessionNotes();

  const updatedNotes =
    notes.map((note) => {
      if (
        String(note.id) !==
        String(sessionNoteId)
      ) {
        return note;
      }

      return {
        ...note,
        ...updates,

        goalResults:
          updates.goalResults !==
          undefined &&
          Array.isArray(
            updates.goalResults
          )
            ? updates.goalResults.map(
                (result) => ({
                  goalId:
                    result.goalId ||
                    "",

                  opportunities:
                    Number(
                      result.opportunities
                    ) || 0,

                  independentCorrect:
                    Number(
                      result.independentCorrect
                    ) || 0,

                  cuedCorrect:
                    Number(
                      result.cuedCorrect
                    ) || 0,

                  incorrect:
                    Number(
                      result.incorrect
                    ) || 0,

                  cueLevel:
                    result.cueLevel ||
                    "Independent",

                  notes:
                    result.notes ||
                    "",
                })
              )
            : note.goalResults ||
              [],

        updatedAt:
          new Date().toISOString(),
      };
    });

  saveSessionNotes(
    updatedNotes
  );

  notifySessionNoteUpdate();

  return updatedNotes.find(
    (note) =>
      String(note.id) ===
      String(sessionNoteId)
  );
}

export function deleteSessionNote(
  sessionNoteId
) {
  const notes =
    getSessionNotes();

  const updatedNotes =
    notes.filter(
      (note) =>
        String(note.id) !==
        String(sessionNoteId)
    );

  saveSessionNotes(
    updatedNotes
  );

  notifySessionNoteUpdate();
}

export function getSessionNotesByPatientId(
  patientId
) {
  return getSessionNotes()
    .filter(
      (note) =>
        String(note.patientId) ===
        String(patientId)
    )
    .sort(
      (first, second) =>
        new Date(
          second.sessionDate ||
          second.createdAt
        ) -
        new Date(
          first.sessionDate ||
          first.createdAt
        )
    );
}

export function getSessionNoteByAppointmentId(
  appointmentId
) {
  return (
    getSessionNotes().find(
      (note) =>
        String(
          note.appointmentId
        ) ===
        String(
          appointmentId
        )
    ) || null
  );
}