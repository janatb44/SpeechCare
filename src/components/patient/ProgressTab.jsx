import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Save,
  Target,
  TrendingUp,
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
  getGoalsByPatientId,
} from "../../data/goalStorage";

import {
  getSessionNotesByPatientId,
} from "../../data/sessionNoteStorage";

import {
  addProgressReview,
  getProgressReviewsByPatientId,
  updateProgressReview,
} from "../../data/progressStorage";

const GOAL_REVIEW_STATUSES = [
  "Progressing",
  "Achieved",
  "Plateaued",
  "Regression",
  "Not Addressed",
];

const EMPTY_REVIEW = {
  reviewDate: "",
  reviewPeriodStart: "",
  reviewPeriodEnd: "",
  therapistName: "",
  overallSummary: "",
  functionalChange: "",
  caregiverFeedback: "",
  barriers: "",
  recommendations: "",
  planChanges: "",
  status: "Draft",
  goalReviews: [],
};

function ProgressTab({
  patientId,
}) {
  const [goals, setGoals] =
    useState([]);

  const [sessionNotes, setSessionNotes] =
    useState([]);

  const [reviews, setReviews] =
    useState([]);

  const [selectedReview, setSelectedReview] =
    useState(null);

  const [formData, setFormData] =
    useState(EMPTY_REVIEW);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  function loadProgressData() {
    const patientGoals =
      getGoalsByPatientId(
        patientId
      );

    const patientNotes =
      getSessionNotesByPatientId(
        patientId
      );

    const patientReviews =
      getProgressReviewsByPatientId(
        patientId
      );

    setGoals(
      Array.isArray(patientGoals)
        ? patientGoals
        : []
    );

    setSessionNotes(
      Array.isArray(patientNotes)
        ? patientNotes
        : []
    );

    setReviews(
      Array.isArray(patientReviews)
        ? patientReviews
        : []
    );
  }

  useEffect(() => {
    loadProgressData();

    function handleGoalUpdate() {
      loadProgressData();
    }

    function handleSessionUpdate() {
      loadProgressData();
    }

    function handleProgressUpdate() {
      loadProgressData();
    }

    window.addEventListener(
      "speechcare-goals-updated",
      handleGoalUpdate
    );

    window.addEventListener(
      "speechcare-session-notes-updated",
      handleSessionUpdate
    );

    window.addEventListener(
      "speechcare-progress-updated",
      handleProgressUpdate
    );

    return () => {
      window.removeEventListener(
        "speechcare-goals-updated",
        handleGoalUpdate
      );

      window.removeEventListener(
        "speechcare-session-notes-updated",
        handleSessionUpdate
      );

      window.removeEventListener(
        "speechcare-progress-updated",
        handleProgressUpdate
      );
    };
  }, [patientId]);

  const finalizedNotes =
    useMemo(() => {
      return sessionNotes.filter(
        (note) =>
          note.status === "Final"
      );
    }, [sessionNotes]);

  function calculateGoalProgress(
    goal
  ) {
    const baseline =
      Number(
        goal.baselineValue
      ) || 0;

    const current =
      Number(
        goal.currentValue
      ) || 0;

    const target =
      Number(
        goal.targetValue
      ) || 0;

    if (target <= baseline) {
      return current >= target
        ? 100
        : 0;
    }

    const progress =
      ((current - baseline) /
        (target - baseline)) *
      100;

    return Math.max(
      0,
      Math.min(
        100,
        Math.round(progress)
      )
    );
  }

  function getGoalSessionResults(
    goalId
  ) {
    return finalizedNotes
      .flatMap((note) =>
        (note.goalResults || []).map(
          (result) => ({
            ...result,
            sessionDate:
              note.sessionDate,
            noteId:
              note.id,
          })
        )
      )
      .filter(
        (result) =>
          String(result.goalId) ===
          String(goalId)
      )
      .sort(
        (first, second) =>
          new Date(
            first.sessionDate || 0
          ) -
          new Date(
            second.sessionDate || 0
          )
      );
  }

  function calculateSessionAccuracy(
    result
  ) {
    const opportunities =
      Number(
        result.opportunities
      ) || 0;

    const independent =
      Number(
        result.independentCorrect
      ) || 0;

    const cued =
      Number(
        result.cuedCorrect
      ) || 0;

    if (opportunities <= 0) {
      return {
        independentAccuracy: 0,
        overallAccuracy: 0,
      };
    }

    return {
      independentAccuracy:
        Math.round(
          (independent /
            opportunities) *
            100
        ),

      overallAccuracy:
        Math.round(
          ((independent + cued) /
            opportunities) *
            100
        ),
    };
  }

  function getLatestGoalResult(
    goalId
  ) {
    const results =
      getGoalSessionResults(
        goalId
      );

    return (
      results[
        results.length - 1
      ] || null
    );
  }

  function getAverageAccuracy(
    goalId
  ) {
    const results =
      getGoalSessionResults(
        goalId
      ).filter(
        (result) =>
          Number(
            result.opportunities
          ) > 0
      );

    if (results.length === 0) {
      return 0;
    }

    const total =
      results.reduce(
        (sum, result) => {
          return (
            sum +
            calculateSessionAccuracy(
              result
            ).overallAccuracy
          );
        },
        0
      );

    return Math.round(
      total / results.length
    );
  }

  const analytics =
    useMemo(() => {
      const totalGoals =
        goals.length;

      const activeGoals =
        goals.filter(
          (goal) =>
            goal.status === "Active"
        ).length;

      const achievedGoals =
        goals.filter(
          (goal) =>
            goal.status === "Achieved"
        ).length;

      const pausedGoals =
        goals.filter(
          (goal) =>
            goal.status === "Paused"
        ).length;

      const completedSessions =
        finalizedNotes.length;

      const progressValues =
        goals.map(
          calculateGoalProgress
        );

      const overallProgress =
        progressValues.length > 0
          ? Math.round(
              progressValues.reduce(
                (sum, value) =>
                  sum + value,
                0
              ) /
                progressValues.length
            )
          : 0;

      const accuracyValues =
        goals
          .map((goal) =>
            getAverageAccuracy(
              goal.id
            )
          )
          .filter(
            (value) =>
              value > 0
          );

      const averageAccuracy =
        accuracyValues.length > 0
          ? Math.round(
              accuracyValues.reduce(
                (sum, value) =>
                  sum + value,
                0
              ) /
                accuracyValues.length
            )
          : 0;

      return {
        totalGoals,
        activeGoals,
        achievedGoals,
        pausedGoals,
        completedSessions,
        overallProgress,
        averageAccuracy,
      };
    }, [
      goals,
      finalizedNotes,
    ]);

  function createGoalReviews(
    existingReviews = []
  ) {
    return goals.map((goal) => {
      const existing =
        existingReviews.find(
          (review) =>
            String(
              review.goalId
            ) ===
            String(goal.id)
        );

      return {
        goalId:
          goal.id,

        baselineValue:
          existing?.baselineValue ??
          goal.baselineValue ??
          0,

        currentValue:
          existing?.currentValue ??
          goal.currentValue ??
          0,

        targetValue:
          existing?.targetValue ??
          goal.targetValue ??
          0,

        status:
          existing?.status ||
          (goal.status === "Achieved"
            ? "Achieved"
            : "Progressing"),

        clinicalComment:
          existing?.clinicalComment ||
          "",
      };
    });
  }

  const isFinal =
    formData.status === "Final";
      function resetReviewForm() {
    setSelectedReview(null);

    setFormData({
      ...EMPTY_REVIEW,
      goalReviews:
        createGoalReviews(),
    });

    setMessage("");
    setError("");
  }

  function openReview(review) {
    setSelectedReview(review);

    setFormData({
      ...EMPTY_REVIEW,
      ...review,

      goalReviews:
        createGoalReviews(
          review.goalReviews || []
        ),
    });

    setMessage("");
    setError("");
  }

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage("");
    setError("");
  }

  function updateGoalReview(
    goalId,
    field,
    value
  ) {
    setFormData((current) => ({
      ...current,

      goalReviews:
        current.goalReviews.map(
          (review) =>
            String(
              review.goalId
            ) ===
            String(goalId)
              ? {
                  ...review,
                  [field]:
                    [
                      "baselineValue",
                      "currentValue",
                      "targetValue",
                    ].includes(field)
                      ? Number(value) || 0
                      : value,
                }
              : review
        ),
    }));

    setMessage("");
    setError("");
  }

  function validateReview(
    nextStatus
  ) {
    if (!formData.reviewDate) {
      return "Please select the progress review date.";
    }

    if (
      nextStatus === "Final" &&
      !formData.overallSummary.trim()
    ) {
      return "Add an overall clinical summary before finalizing.";
    }

    if (
      nextStatus === "Final" &&
      !formData.recommendations.trim()
    ) {
      return "Add recommendations before finalizing.";
    }

    return "";
  }

  function saveReview(
    nextStatus = "Draft"
  ) {
    const validationError =
      validateReview(
        nextStatus
      );

    if (validationError) {
      setError(
        validationError
      );
      return;
    }

    const payload = {
      ...formData,

      patientId,

      status:
        nextStatus,

      signedAt:
        nextStatus === "Final"
          ? new Date().toISOString()
          : "",

      goalReviews:
        formData.goalReviews.map(
          (review) => ({
            ...review,

            baselineValue:
              Number(
                review.baselineValue
              ) || 0,

            currentValue:
              Number(
                review.currentValue
              ) || 0,

            targetValue:
              Number(
                review.targetValue
              ) || 0,
          })
        ),
    };

    let savedReview;

    if (selectedReview) {
      savedReview =
        updateProgressReview(
          selectedReview.id,
          payload
        );
    } else {
      savedReview =
        addProgressReview(
          payload
        );
    }

    setSelectedReview(
      savedReview
    );

    setFormData({
      ...EMPTY_REVIEW,
      ...savedReview,

      goalReviews:
        createGoalReviews(
          savedReview.goalReviews || []
        ),
    });

    setMessage(
      nextStatus === "Final"
        ? "Progress review finalized successfully."
        : "Progress review draft saved."
    );

    setError("");

    const updatedReviews =
      getProgressReviewsByPatientId(
        patientId
      );

    setReviews(
      updatedReviews
    );
  }

  function getGoalById(
    goalId
  ) {
    return goals.find(
      (goal) =>
        String(goal.id) ===
        String(goalId)
    );
  }

  function getStatusVariant(
    status
  ) {
    if (
      status === "Achieved"
    ) {
      return "success";
    }

    if (
      status === "Plateaued" ||
      status === "Not Addressed"
    ) {
      return "warning";
    }

    if (
      status === "Regression"
    ) {
      return "danger";
    }

    return "primary";
  }

  function getStatusDot(
    status
  ) {
    if (
      status === "Achieved"
    ) {
      return "success";
    }

    if (
      status === "Plateaued" ||
      status === "Not Addressed"
    ) {
      return "warning";
    }

    if (
      status === "Regression"
    ) {
      return "danger";
    }

    return "primary";
  }

  function formatDate(
    dateValue
  ) {
    if (!dateValue) {
      return "Not set";
    }

    const date =
      new Date(
        `${dateValue}T00:00:00`
      );

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return dateValue;
    }

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  }

  function renderTextarea(
    label,
    name,
    placeholder,
    rows = 4
  ) {
    return (
      <label className="ui-field progress-field-wide">
        <span className="ui-field-label">
          {label}
        </span>

        <textarea
          rows={rows}
          name={name}
          value={
            formData[name]
          }
          onChange={
            handleChange
          }
          placeholder={
            placeholder
          }
          className="ui-input progress-textarea"
          disabled={
            isFinal
          }
        />
      </label>
    );
  }
    return (
    <section className="progress-tab">
      <Card
        variant="glass"
        className="progress-header"
      >
        <div>
          <span>
            Clinical outcomes
          </span>

          <h2>
            Progress
          </h2>

          <p>
            Review treatment outcomes using
            finalized session notes, goal data,
            and therapist-authored clinical
            summaries.
          </p>
        </div>

        <div className="progress-header-actions">
          <Button
            variant="secondary"
            icon={
              <FileText size={17} />
            }
            onClick={
              resetReviewForm
            }
          >
            New Progress Review
          </Button>
        </div>
      </Card>

      <section className="progress-summary-grid">
        <Card className="progress-summary-card">
          <div className="progress-summary-icon">
            <Target size={20} />
          </div>

          <span>
            Total Goals
          </span>

          <strong>
            {analytics.totalGoals}
          </strong>

          <small>
            {analytics.activeGoals}
            {" active"}
          </small>
        </Card>

        <Card className="progress-summary-card">
          <div className="progress-summary-icon">
            <CheckCircle2 size={20} />
          </div>

          <span>
            Achieved Goals
          </span>

          <strong>
            {analytics.achievedGoals}
          </strong>

          <small>
            {analytics.pausedGoals}
            {" paused"}
          </small>
        </Card>

        <Card className="progress-summary-card">
          <div className="progress-summary-icon">
            <ClipboardCheck size={20} />
          </div>

          <span>
            Completed Sessions
          </span>

          <strong>
            {analytics.completedSessions}
          </strong>

          <small>
            Finalized clinical notes
          </small>
        </Card>

        <Card className="progress-summary-card">
          <div className="progress-summary-icon">
            <TrendingUp size={20} />
          </div>

          <span>
            Overall Progress
          </span>

          <strong>
            {analytics.overallProgress}%
          </strong>

          <small>
            Baseline to current
          </small>
        </Card>

        <Card className="progress-summary-card">
          <div className="progress-summary-icon">
            <BarChart3 size={20} />
          </div>

          <span>
            Average Accuracy
          </span>

          <strong>
            {analytics.averageAccuracy}%
          </strong>

          <small>
            Across measured goals
          </small>
        </Card>
      </section>

      <Card className="progress-goals-card">
        <div className="progress-section-heading">
          <Target size={20} />

          <div>
            <span>
              Automatic analysis
            </span>

            <h3>
              Goal Progress
            </h3>

            <p>
              Progress is calculated from each
              goal’s baseline, current value,
              target, and finalized session data.
            </p>
          </div>
        </div>

        {goals.length === 0 ? (
          <div className="progress-empty-state">
            <Target size={38} />

            <h4>
              No treatment goals
            </h4>

            <p>
              Add measurable goals before
              reviewing clinical progress.
            </p>
          </div>
        ) : (
          <div className="progress-goals-list">
            {goals.map((goal) => {
              const progress =
                calculateGoalProgress(
                  goal
                );

              const averageAccuracy =
                getAverageAccuracy(
                  goal.id
                );

              const latestResult =
                getLatestGoalResult(
                  goal.id
                );

              const latestAccuracy =
                latestResult
                  ? calculateSessionAccuracy(
                      latestResult
                    )
                  : null;

              return (
                <article
                  key={goal.id}
                  className="progress-goal-card"
                >
                  <div className="progress-goal-header">
                    <div>
                      <div className="progress-goal-badges">
                        <Badge
                          variant="primary"
                          size="small"
                        >
                          {goal.area}
                        </Badge>

                        <Badge
                          variant="neutral"
                          size="small"
                        >
                          {goal.goalType ||
                            "Short-Term"}
                        </Badge>
                      </div>

                      <h4>
                        {goal.title}
                      </h4>
                    </div>

                    <Badge
                      variant={
                        goal.status ===
                        "Achieved"
                          ? "success"
                          : goal.status ===
                              "Paused"
                            ? "warning"
                            : goal.status ===
                                "Discontinued"
                              ? "danger"
                              : "primary"
                      }
                      size="small"
                    >
                      <StatusDot
                        color={
                          goal.status ===
                          "Achieved"
                            ? "success"
                            : goal.status ===
                                "Paused"
                              ? "warning"
                              : goal.status ===
                                  "Discontinued"
                                ? "danger"
                                : "primary"
                        }
                      />

                      {goal.status}
                    </Badge>
                  </div>

                  <div className="progress-goal-bar-block">
                    <div className="progress-goal-bar-label">
                      <span>
                        Goal completion
                      </span>

                      <strong>
                        {progress}%
                      </strong>
                    </div>

                    <div className="progress-goal-track">
                      <span
                        style={{
                          width:
                            `${progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="progress-goal-metrics">
                    <div>
                      <span>
                        Baseline
                      </span>

                      <strong>
                        {goal.baselineValue}
                        {" "}
                        {goal.measurementUnit}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Current
                      </span>

                      <strong>
                        {goal.currentValue || 0}
                        {" "}
                        {goal.measurementUnit}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Target
                      </span>

                      <strong>
                        {goal.targetValue}
                        {" "}
                        {goal.measurementUnit}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Average Accuracy
                      </span>

                      <strong>
                        {averageAccuracy}%
                      </strong>
                    </div>
                  </div>

                  <div className="progress-goal-session-summary">
                    <div>
                      <span>
                        Sessions Addressed
                      </span>

                      <strong>
                        {
                          getGoalSessionResults(
                            goal.id
                          ).length
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        Latest Overall Accuracy
                      </span>

                      <strong>
                        {latestAccuracy
                          ? `${latestAccuracy.overallAccuracy}%`
                          : "No data"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Latest Independent Accuracy
                      </span>

                      <strong>
                        {latestAccuracy
                          ? `${latestAccuracy.independentAccuracy}%`
                          : "No data"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Latest Session
                      </span>

                      <strong>
                        {latestResult
                          ? formatDate(
                              latestResult.sessionDate
                            )
                          : "No data"}
                      </strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Card>
            <Card className="progress-review-card">
        <div className="progress-section-heading">
          <FileText size={20} />

          <div>
            <span>
              Therapist review
            </span>

            <h3>
              Clinical Progress Review
            </h3>

            <p>
              Add a professional summary of functional change,
              goal status, barriers, and recommendations.
            </p>
          </div>
        </div>

        <div className="progress-review-form-grid">
          <Input
            label="Review date"
            type="date"
            name="reviewDate"
            value={formData.reviewDate}
            onChange={handleChange}
            disabled={isFinal}
            required
          />

          <Input
            label="Therapist name"
            name="therapistName"
            value={formData.therapistName}
            onChange={handleChange}
            placeholder="Therapist full name"
            disabled={isFinal}
          />

          <Input
            label="Review period start"
            type="date"
            name="reviewPeriodStart"
            value={formData.reviewPeriodStart}
            onChange={handleChange}
            disabled={isFinal}
          />

          <Input
            label="Review period end"
            type="date"
            name="reviewPeriodEnd"
            value={formData.reviewPeriodEnd}
            onChange={handleChange}
            disabled={isFinal}
          />

          {renderTextarea(
            "Overall clinical summary",
            "overallSummary",
            "Summarize treatment response, progress, and current clinical presentation."
          )}

          {renderTextarea(
            "Functional change",
            "functionalChange",
            "Describe changes in communication, participation, independence, or daily functioning."
          )}

          {renderTextarea(
            "Caregiver feedback",
            "caregiverFeedback",
            "Document caregiver observations, priorities, concerns, and reported carryover."
          )}

          {renderTextarea(
            "Barriers",
            "barriers",
            "Document attendance, motivation, health, environmental, behavioral, or other barriers."
          )}

          {renderTextarea(
            "Recommendations",
            "recommendations",
            "Describe recommendations for continuation, modification, referral, transition, or discharge."
          )}

          {renderTextarea(
            "Treatment plan changes",
            "planChanges",
            "Document any changes to goals, frequency, methods, home program, or plan of care."
          )}
        </div>

        <div className="progress-review-goals">
          <div className="progress-review-goals-heading">
            <Target size={18} />

            <div>
              <span>
                Goal review
              </span>

              <h4>
                Clinical Status by Goal
              </h4>
            </div>
          </div>

          {formData.goalReviews.length === 0 ? (
            <div className="progress-empty-state compact">
              <Target size={30} />

              <h4>
                No goals available
              </h4>

              <p>
                Add treatment goals before completing a progress review.
              </p>
            </div>
          ) : (
            <div className="progress-review-goal-list">
              {formData.goalReviews.map(
                (goalReview) => {
                  const goal =
                    getGoalById(
                      goalReview.goalId
                    );

                  return (
                    <article
                      key={goalReview.goalId}
                      className="progress-review-goal-item"
                    >
                      <div className="progress-review-goal-header">
                        <div>
                          <Badge
                            variant="primary"
                            size="small"
                          >
                            {goal?.area ||
                              "Goal"}
                          </Badge>

                          <h5>
                            {goal?.title ||
                              "Treatment goal"}
                          </h5>
                        </div>

                        <Badge
                          variant={getStatusVariant(
                            goalReview.status
                          )}
                          size="small"
                        >
                          <StatusDot
                            color={getStatusDot(
                              goalReview.status
                            )}
                          />

                          {goalReview.status}
                        </Badge>
                      </div>

                      <div className="progress-review-goal-grid">
                        <Input
                          label="Baseline"
                          type="number"
                          min="0"
                          value={
                            goalReview.baselineValue
                          }
                          onChange={(event) =>
                            updateGoalReview(
                              goalReview.goalId,
                              "baselineValue",
                              event.target.value
                            )
                          }
                          disabled={isFinal}
                        />

                        <Input
                          label="Current"
                          type="number"
                          min="0"
                          value={
                            goalReview.currentValue
                          }
                          onChange={(event) =>
                            updateGoalReview(
                              goalReview.goalId,
                              "currentValue",
                              event.target.value
                            )
                          }
                          disabled={isFinal}
                        />

                        <Input
                          label="Target"
                          type="number"
                          min="0"
                          value={
                            goalReview.targetValue
                          }
                          onChange={(event) =>
                            updateGoalReview(
                              goalReview.goalId,
                              "targetValue",
                              event.target.value
                            )
                          }
                          disabled={isFinal}
                        />

                        <label className="ui-field">
                          <span className="ui-field-label">
                            Clinical status
                          </span>

                          <select
                            className="ui-input"
                            value={
                              goalReview.status
                            }
                            onChange={(event) =>
                              updateGoalReview(
                                goalReview.goalId,
                                "status",
                                event.target.value
                              )
                            }
                            disabled={isFinal}
                          >
                            {GOAL_REVIEW_STATUSES.map(
                              (status) => (
                                <option
                                  key={status}
                                  value={status}
                                >
                                  {status}
                                </option>
                              )
                            )}
                          </select>
                        </label>

                        <label className="ui-field progress-review-comment-field">
                          <span className="ui-field-label">
                            Clinical comment
                          </span>

                          <textarea
                            rows="3"
                            value={
                              goalReview.clinicalComment
                            }
                            onChange={(event) =>
                              updateGoalReview(
                                goalReview.goalId,
                                "clinicalComment",
                                event.target.value
                              )
                            }
                            placeholder="Summarize progress, cueing, generalization, or concerns for this goal."
                            className="ui-input progress-textarea"
                            disabled={isFinal}
                          />
                        </label>
                      </div>
                    </article>
                  );
                }
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="progress-message error">
            {error}
          </div>
        )}

        {message && (
          <div className="progress-message success">
            {message}
          </div>
        )}

        <div className="progress-review-actions">
          <Button
            variant="secondary"
            icon={<Save size={17} />}
            disabled={isFinal}
            onClick={() =>
              saveReview("Draft")
            }
          >
            Save Draft
          </Button>

          <Button
            variant="primary"
            icon={
              <CheckCircle2 size={17} />
            }
            disabled={isFinal}
            onClick={() =>
              saveReview("Final")
            }
          >
            Finalize Review
          </Button>
        </div>
      </Card>
            {reviews.length > 0 && (
        <Card className="progress-history-card">
          <div className="progress-section-heading">
            <ClipboardCheck size={20} />

            <div>
              <span>
                Review history
              </span>

              <h3>
                Previous Progress Reviews
              </h3>

              <p>
                Open a previous review to read or continue a draft.
              </p>
            </div>
          </div>

          <div className="progress-history-list">
            {reviews.map((review) => (
              <button
                key={review.id}
                type="button"
                className="progress-history-item"
                onClick={() =>
                  openReview(review)
                }
              >
                <div className="progress-history-main">
                  <div className="progress-history-date">
                    <FileText size={18} />

                    <span>
                      <small>
                        Review date
                      </small>

                      <strong>
                        {formatDate(
                          review.reviewDate
                        )}
                      </strong>
                    </span>
                  </div>

                  <div className="progress-history-summary">
                    <span>
                      Clinical summary
                    </span>

                    <strong>
                      {review.overallSummary ||
                        "No summary added."}
                    </strong>
                  </div>

                  <div className="progress-history-therapist">
                    <span>
                      Therapist
                    </span>

                    <strong>
                      {review.therapistName ||
                        "Not added"}
                    </strong>
                  </div>
                </div>

                <Badge
                  variant={
                    review.status === "Final"
                      ? "success"
                      : "warning"
                  }
                  size="small"
                >
                  <StatusDot
                    color={
                      review.status === "Final"
                        ? "success"
                        : "warning"
                    }
                  />

                  {review.status}
                </Badge>
              </button>
            ))}
          </div>
        </Card>
      )}
    </section>
  );
}

export default ProgressTab;