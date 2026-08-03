import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Edit3,
  FileText,
  Save,
  Target,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Badge,
  Button,
  Card,
  Input,
  StatusDot,
} from "../ui";

import {
  getAppointments,
  updateAppointment,
} from "../../api/appointmentApi";

import {
  getGoals,
  updateGoal,
} from "../../api/goalApi";

import {
  createSession,
  getSessionByAppointmentId,
  getSessions,
  updateSession,
} from "../../api/sessionApi";

const CUE_LEVELS = [
  "Independent",
  "Minimal",
  "Moderate",
  "Maximum",
  "Not Applicable",
];

const EMPTY_FORM = {
  appointmentId: "",
  sessionDate: "",
  therapistName: "",
  subjective: "",
  objective: "",
  assessment: "",
  plan: "",
  activities: "",
  homeProgram: "",
  nextSessionPlan: "",
  status: "Draft",
  goalResults: [],
};

function SessionNotesTab({
  patientId,
  appointmentId = "",
}) {
  const [appointments, setAppointments] =
    useState([]);

  const [goals, setGoals] =
    useState([]);

  const [notes, setNotes] =
    useState([]);

  const [selectedNote, setSelectedNote] =
    useState(null);

  const [formData, setFormData] =
    useState(EMPTY_FORM);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const selectedAppointment =
    useMemo(() => {
      return (
        appointments.find(
          (appointment) =>
            String(appointment.id) ===
            String(
              formData.appointmentId
            )
        ) || null
      );
    }, [
      appointments,
      formData.appointmentId,
    ]);

  const isFinal =
    formData.status === "Final";

  function createGoalResults(
    patientGoals,
    existingResults = []
  ) {
    return patientGoals.map(
      (goal) => {
        const existing =
          existingResults.find(
            (result) =>
              String(
                result.goalId
              ) ===
              String(goal.id)
          );

        return {
          goalId: goal.id,
          opportunities:
            existing?.opportunities ?? "",
          independentCorrect:
            existing?.independentCorrect ?? "",
          cuedCorrect:
            existing?.cuedCorrect ?? "",
          incorrect:
            existing?.incorrect ?? "",
          cueLevel:
            existing?.cueLevel ||
            "Independent",
          notes:
            existing?.notes || "",
        };
      }
    );
  }

  async function loadClinicalData(
    preferredAppointmentId =
      appointmentId
  ) {
    try {
      setIsLoading(true);
      setError("");

     const appointmentResult =
  await getAppointments(patientId);

setAppointments(
  Array.isArray(
    appointmentResult.appointments
  )
    ? appointmentResult.appointments
    : []
);

const [
  goalResult,
  sessionResult,
] = await Promise.all([
  getGoals(patientId),
  getSessions(patientId),
]);

      const loadedAppointments =
        appointmentResult.appointments || [];

      const loadedGoals =
        goalResult.goals || [];

      const loadedNotes =
        sessionResult.sessions || [];

      //setAppointments(
       // loadedAppointments
      //);

      setGoals(loadedGoals);
      setNotes(loadedNotes);

      if (preferredAppointmentId) {
        await openAppointmentNote(
          preferredAppointmentId,
          loadedAppointments,
          loadedGoals
        );
      } else {
        setSelectedNote(null);

        setFormData({
          ...EMPTY_FORM,
          goalResults:
            createGoalResults(
              loadedGoals.filter(
                (goal) =>
                  goal.status ===
                  "Active"
              )
            ),
        });
      }
    } catch (loadError) {
      setError(
        loadError.message ||
          "Could not load clinical data."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadClinicalData(
      appointmentId
    );
  }, [
    patientId,
    appointmentId,
  ]);

  async function openAppointmentNote(
    nextAppointmentId,
    appointmentList =
      appointments,
    patientGoals = goals
  ) {
    const appointment =
      appointmentList.find(
        (item) =>
          String(item.id) ===
          String(
            nextAppointmentId
          )
      );

    if (!appointment) {
      setError(
        "The selected appointment could not be found."
      );
      return;
    }

    const result =
      await getSessionByAppointmentId(
        nextAppointmentId
      );

    const existingNote =
      result.session;

    const relevantGoals =
      existingNote
        ? patientGoals.filter(
            (goal) =>
              goal.status === "Active" ||
              existingNote.goalResults?.some(
                (entry) =>
                  String(
                    entry.goalId
                  ) ===
                  String(goal.id)
              )
          )
        : patientGoals.filter(
            (goal) =>
              goal.status ===
              "Active"
          );

    setSelectedNote(existingNote);

    setFormData(
      existingNote
        ? {
            ...EMPTY_FORM,
            ...existingNote,
            appointmentId:
              String(
                nextAppointmentId
              ),
            goalResults:
              createGoalResults(
                relevantGoals,
                existingNote.goalResults
              ),
          }
        : {
            ...EMPTY_FORM,
            appointmentId:
              String(
                nextAppointmentId
              ),
            sessionDate:
              String(
                appointment.appointmentDate ||
                  ""
              ).slice(0, 10),
            goalResults:
              createGoalResults(
                relevantGoals
              ),
          }
    );

    setMessage("");
    setError("");
  }

  function handleChange(event) {
    const { name, value } =
      event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
    setError("");
  }

  async function handleAppointmentChange(
    event
  ) {
    const nextAppointmentId =
      event.target.value;

    if (!nextAppointmentId) {
      setSelectedNote(null);

      setFormData({
        ...EMPTY_FORM,
        goalResults:
          createGoalResults(
            goals.filter(
              (goal) =>
                goal.status ===
                "Active"
            )
          ),
      });

      return;
    }

    try {
      await openAppointmentNote(
        nextAppointmentId
      );
    } catch (openError) {
      setError(
        openError.message ||
          "Could not open this appointment."
      );
    }
  }

  function updateGoalResult(
    goalId,
    field,
    value
  ) {
    setFormData((current) => ({
      ...current,
      goalResults:
        current.goalResults.map(
          (result) =>
            String(result.goalId) ===
            String(goalId)
              ? {
                  ...result,
                  [field]: value,
                }
              : result
        ),
    }));

    setMessage("");
    setError("");
  }

  function getGoalById(goalId) {
    return goals.find(
      (goal) =>
        String(goal.id) ===
        String(goalId)
    );
  }

  function calculateResult(result) {
    const opportunities =
      Number(result.opportunities) || 0;

    const independent =
      Number(
        result.independentCorrect
      ) || 0;

    const cued =
      Number(result.cuedCorrect) || 0;

    const incorrect =
      Number(result.incorrect) || 0;

    const totalEntered =
      independent + cued + incorrect;

    return {
      opportunities,
      independent,
      cued,
      incorrect,
      totalEntered,
      independentAccuracy:
        opportunities > 0
          ? Math.round(
              (independent /
                opportunities) *
                100
            )
          : 0,
      overallAccuracy:
        opportunities > 0
          ? Math.round(
              ((independent + cued) /
                opportunities) *
                100
            )
          : 0,
    };
  }

  function validateSession(nextStatus) {
    if (!formData.appointmentId) {
      return "Please select an appointment.";
    }

    if (!formData.sessionDate) {
      return "Please select the session date.";
    }

    if (
      nextStatus === "Final" &&
      !formData.objective.trim()
    ) {
      return "Add objective session information before finalizing.";
    }

    if (
      nextStatus === "Final" &&
      !formData.assessment.trim()
    ) {
      return "Add the therapist assessment before finalizing.";
    }

    for (
      const result of
      formData.goalResults
    ) {
      const values =
        calculateResult(result);

      if (
        values.opportunities > 0 &&
        values.totalEntered !==
          values.opportunities
      ) {
        const goal =
          getGoalById(
            result.goalId
          );

        return `For "${goal?.title || "a goal"}", entered responses must equal opportunities.`;
      }
    }

    return "";
  }

  async function updateGoalsFromSession(
    goalResults
  ) {
    await Promise.all(
      goalResults.map(
        async (result) => {
          const goal =
            getGoalById(
              result.goalId
            );

          if (!goal) {
            return;
          }

          const values =
            calculateResult(result);

          if (
            values.opportunities <= 0
          ) {
            return;
          }

          const currentValue =
            values.overallAccuracy;

          await updateGoal(
            goal.id,
            {
              currentValue,
              status:
                Number(
                  goal.targetValue
                ) > 0 &&
                currentValue >=
                  Number(
                    goal.targetValue
                  )
                  ? "Achieved"
                  : goal.status,
            }
          );
        }
      )
    );
  }

  async function saveSession(
    nextStatus = "Draft"
  ) {
    const validationError =
      validateSession(nextStatus);

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      ...formData,
      patientId,
      status: nextStatus,
      signedAt:
        nextStatus === "Final"
          ? new Date().toISOString()
          : null,
      sessionTime:
        selectedAppointment
          ?.appointmentTime || null,
      goalResults:
        formData.goalResults.map(
          (result) => ({
            ...result,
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
          })
        ),
    };

    try {
      setError("");
      setMessage("");

      const result =
        selectedNote
          ? await updateSession(
              selectedNote.id,
              payload
            )
          : await createSession(
              payload
            );

      const savedNote =
        result.session;

      setSelectedNote(savedNote);

      setFormData({
        ...EMPTY_FORM,
        ...savedNote,
        appointmentId:
          String(
            savedNote.appointmentId ||
              ""
          ),
        goalResults:
          createGoalResults(
            goals.filter(
              (goal) =>
                goal.status ===
                  "Active" ||
                savedNote.goalResults?.some(
                  (entry) =>
                    String(
                      entry.goalId
                    ) ===
                    String(goal.id)
                )
            ),
            savedNote.goalResults
          ),
      });

      if (nextStatus === "Final") {
        await updateGoalsFromSession(
          payload.goalResults
        );

        await updateAppointment(
          formData.appointmentId,
          {
            status: "Completed",
          }
        );
      }

      const refreshed =
        await getSessions(patientId);

      setNotes(
        refreshed.sessions || []
      );

      setMessage(
        nextStatus === "Final"
          ? "Session finalized and appointment marked completed."
          : "Session draft saved."
      );
    } catch (saveError) {
      setError(
        saveError.message ||
          "Could not save the session."
      );
    }
  }

  function renderTextarea(
    label,
    name,
    placeholder,
    rows = 4
  ) {
    return (
      <label className="ui-field session-note-field-wide">
        <span className="ui-field-label">
          {label}
        </span>

        <textarea
          rows={rows}
          name={name}
          value={formData[name] || ""}
          onChange={handleChange}
          placeholder={placeholder}
          className="ui-input session-note-textarea"
          disabled={isFinal}
        />
      </label>
    );
  }

  if (isLoading) {
    return (
      <Card
        variant="soft"
        padding="large"
      >
        Loading session notes...
      </Card>
    );
  }

  return (
    <section className="session-notes-tab">
      <Card
        variant="glass"
        className="session-notes-header"
      >
        <div>
          <span>
            Clinical documentation
          </span>

          <h2>
            Session Notes
          </h2>

          <p>
            Document SOAP notes and
            measurable goal performance.
          </p>
        </div>

        <Badge
          variant={
            isFinal
              ? "success"
              : selectedNote
                ? "warning"
                : "neutral"
          }
        >
          <StatusDot
            color={
              isFinal
                ? "success"
                : selectedNote
                  ? "warning"
                  : "primary"
            }
          />

          {isFinal
            ? "Final"
            : selectedNote
              ? "Draft"
              : "New"}
        </Badge>
      </Card>

      <Card className="session-appointment-card">
        <div className="session-section-heading">
          <CalendarDays size={20} />

          <div>
            <span>
              Linked visit
            </span>

            <h3>
              Appointment
            </h3>
          </div>
        </div>

        <div className="session-appointment-grid">
          <label className="ui-field session-note-field-wide">
            <span className="ui-field-label">
              Appointment
            </span>

            <select
              className="ui-input"
              value={
                formData.appointmentId
              }
              onChange={
                handleAppointmentChange
              }
              disabled={isFinal}
            >
              <option value="">
                Select appointment
              </option>

              {appointments.map(
                (appointment) => (
                  <option
                    key={appointment.id}
                    value={appointment.id}
                    disabled={
                      appointment.status ===
                        "Cancelled" ||
                      appointment.status ===
                        "No Show"
                    }
                  >
                    {appointment.appointmentDate}
                    {" • "}
                    {appointment.appointmentTime}
                    {" • "}
                    {appointment.therapyType}
                    {" • "}
                    {appointment.status}
                  </option>
                )
              )}
            </select>
          </label>

          <Input
            label="Session date"
            type="date"
            name="sessionDate"
            value={
              formData.sessionDate || ""
            }
            onChange={handleChange}
            disabled={isFinal}
          />

          <Input
            label="Therapist name"
            name="therapistName"
            value={
              formData.therapistName || ""
            }
            onChange={handleChange}
            disabled={isFinal}
          />
        </div>
      </Card>

      <Card className="session-note-section-card">
        <div className="session-section-heading">
          <FileText size={20} />

          <div>
            <span>
              SOAP documentation
            </span>

            <h3>
              Clinical Note
            </h3>
          </div>
        </div>

        <div className="session-note-form-grid">
          {renderTextarea(
            "Subjective",
            "subjective",
            "Patient or caregiver report."
          )}

          {renderTextarea(
            "Objective",
            "objective",
            "Activities and observable performance."
          )}

          {renderTextarea(
            "Assessment",
            "assessment",
            "Therapist interpretation."
          )}

          {renderTextarea(
            "Plan",
            "plan",
            "Next clinical steps."
          )}
        </div>
      </Card>

      <Card className="session-note-section-card">
        <div className="session-section-heading">
          <Target size={20} />

          <div>
            <span>
              Measurable performance
            </span>

            <h3>
              Goal Data
            </h3>
          </div>
        </div>

        {formData.goalResults.length ===
        0 ? (
          <div className="session-goals-empty">
            <Target size={32} />

            <h4>
              No active goals
            </h4>

            <p>
              Add active treatment goals
              before recording goal data.
            </p>
          </div>
        ) : (
          <div className="session-goal-results">
            {formData.goalResults.map(
              (result) => {
                const goal =
                  getGoalById(
                    result.goalId
                  );

                const values =
                  calculateResult(
                    result
                  );

                return (
                  <article
                    key={result.goalId}
                    className="session-goal-result-card"
                  >
                    <div className="session-goal-result-header">
                      <h4>
                        {goal?.title ||
                          "Treatment goal"}
                      </h4>

                      <div className="session-goal-accuracy">
                        <span>
                          Independent
                        </span>

                        <strong>
                          {
                            values.independentAccuracy
                          }
                          %
                        </strong>

                        <span>
                          Overall
                        </span>

                        <strong>
                          {
                            values.overallAccuracy
                          }
                          %
                        </strong>
                      </div>
                    </div>

                    <div className="session-goal-data-grid">
                      {[
                        [
                          "Opportunities",
                          "opportunities",
                        ],
                        [
                          "Independent correct",
                          "independentCorrect",
                        ],
                        [
                          "Correct with cues",
                          "cuedCorrect",
                        ],
                        [
                          "Incorrect",
                          "incorrect",
                        ],
                      ].map(
                        ([
                          label,
                          field,
                        ]) => (
                          <Input
                            key={field}
                            label={label}
                            type="number"
                            min="0"
                            value={
                              result[
                                field
                              ]
                            }
                            onChange={(
                              event
                            ) =>
                              updateGoalResult(
                                result.goalId,
                                field,
                                event.target.value
                              )
                            }
                            disabled={
                              isFinal
                            }
                          />
                        )
                      )}

                      <label className="ui-field">
                        <span className="ui-field-label">
                          Cue level
                        </span>

                        <select
                          className="ui-input"
                          value={
                            result.cueLevel
                          }
                          onChange={(
                            event
                          ) =>
                            updateGoalResult(
                              result.goalId,
                              "cueLevel",
                              event.target.value
                            )
                          }
                          disabled={isFinal}
                        >
                          {CUE_LEVELS.map(
                            (level) => (
                              <option
                                key={level}
                                value={level}
                              >
                                {level}
                              </option>
                            )
                          )}
                        </select>
                      </label>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </Card>

      <Card className="session-note-section-card">
        <div className="session-section-heading">
          <ClipboardList size={20} />

          <div>
            <span>
              Carryover
            </span>

            <h3>
              Activities and Follow-Up
            </h3>
          </div>
        </div>

        <div className="session-note-form-grid">
          {renderTextarea(
            "Activities completed",
            "activities",
            "Tasks and strategies used.",
            3
          )}

          {renderTextarea(
            "Home program",
            "homeProgram",
            "Practice recommendations.",
            3
          )}

          {renderTextarea(
            "Next-session plan",
            "nextSessionPlan",
            "Targets for next visit.",
            3
          )}
        </div>
      </Card>

      {error && (
        <div className="session-note-message error">
          {error}
        </div>
      )}

      {message && (
        <div className="session-note-message success">
          {message}
        </div>
      )}

      <div className="session-note-actions">
        <Button
          variant="secondary"
          icon={<Save size={17} />}
          disabled={isFinal}
          onClick={() =>
            saveSession("Draft")
          }
        >
          Save Draft
        </Button>

        <Button
          variant="primary"
          icon={
            <CheckCircle2
              size={17}
            />
          }
          disabled={isFinal}
          onClick={() =>
            saveSession("Final")
          }
        >
          Finalize Session
        </Button>
      </div>

      {notes.length > 0 && (
        <Card className="session-history-card">
          <div className="session-section-heading">
            <Edit3 size={20} />

            <div>
              <span>
                Patient history
              </span>

              <h3>
                Previous Session Notes
              </h3>
            </div>
          </div>

          <div className="session-history-list">
            {notes.map((note) => (
              <button
                key={note.id}
                type="button"
                className="session-history-item"
                onClick={() =>
                  openAppointmentNote(
                    note.appointmentId
                  )
                }
              >
                <div>
                  <strong>
                    {String(
                      note.sessionDate ||
                        "No date"
                    ).slice(0, 10)}
                  </strong>

                  <span>
                    {note.assessment ||
                      note.objective ||
                      "No summary added."}
                  </span>
                </div>

                <Badge
                  variant={
                    note.status ===
                    "Final"
                      ? "success"
                      : "warning"
                  }
                  size="small"
                >
                  {note.status}
                </Badge>
              </button>
            ))}
          </div>
        </Card>
      )}
    </section>
  );
}

export default SessionNotesTab;
