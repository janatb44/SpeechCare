import {
  Archive,
  Plus,
  Target,
  Trash2,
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
  Modal,
  StatusDot,
} from "../ui";

import {
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
} from "../../api/goalApi";

const GOAL_AREAS = [
  "Articulation",
  "Phonology",
  "Receptive Language",
  "Expressive Language",
  "Pragmatic Language",
  "Fluency",
  "Voice",
  "AAC",
  "Feeding and Swallowing",
  "Cognitive Communication",
  "Other",
];

const GOAL_TYPES = [
  "Long-Term",
  "Short-Term",
];

const MEASUREMENT_UNITS = [
  "Percent",
  "Correct Trials",
  "Frequency",
  "Duration",
  "Rating Scale",
];

const CUE_LEVELS = [
  "Independent",
  "Minimal",
  "Moderate",
  "Maximum",
  "Not Applicable",
];

const GOAL_STATUSES = [
  "Active",
  "Achieved",
  "Paused",
  "Discontinued",
];

const EMPTY_FORM = {
  area: GOAL_AREAS[0],
  goalType: GOAL_TYPES[1],
  title: "",
  baselineValue: "",
  targetValue: "",
  currentValue: "",
  measurementUnit:
    MEASUREMENT_UNITS[0],
  cueLevel: CUE_LEVELS[0],
  targetContext: "",
  measurementMethod: "",
  reviewDate: "",
  status: "Active",
  notes: "",
};

function GoalsTab({
  patientId,
}) {
  const [goals, setGoals] =
    useState([]);

  const [showForm, setShowForm] =
    useState(false);

  const [editingGoal, setEditingGoal] =
    useState(null);

  const [formData, setFormData] =
    useState(EMPTY_FORM);

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  async function loadGoals() {
    try {
      setIsLoading(true);

      const result =
        await getGoals(patientId);

      setGoals(
        Array.isArray(result.goals)
          ? result.goals
          : []
      );
    } catch (loadError) {
      setError(
        loadError.message ||
          "Could not load goals."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadGoals();
  }, [patientId]);

  const summary = useMemo(() => {
    return goals.reduce(
      (result, goal) => {
        result.total += 1;

        if (
          goal.status === "Active"
        ) {
          result.active += 1;
        }

        if (
          goal.status === "Achieved"
        ) {
          result.achieved += 1;
        }

        return result;
      },
      {
        total: 0,
        active: 0,
        achieved: 0,
      }
    );
  }, [goals]);

  function handleChange(event) {
    const { name, value } =
      event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  function openCreateForm() {
    setEditingGoal(null);
    setFormData(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function openEditForm(goal) {
    setEditingGoal(goal);

    setFormData({
      ...EMPTY_FORM,
      ...goal,
      baselineValue:
        goal.baselineValue ?? "",
      targetValue:
        goal.targetValue ?? "",
      currentValue:
        goal.currentValue ?? "",
      status:
        goal.status === "Cancelled"
          ? "Discontinued"
          : goal.status,
    });

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingGoal(null);
    setFormData(EMPTY_FORM);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.title.trim()) {
      setError(
        "Please enter a measurable goal description."
      );
      return;
    }

    if (
      Number(
        formData.targetValue
      ) <= 0
    ) {
      setError(
        "Please enter a valid target value."
      );
      return;
    }

    if (
      !formData.measurementMethod.trim()
    ) {
      setError(
        "Please describe how this goal will be measured."
      );
      return;
    }

    const payload = {
      patientId,
      area: formData.area,
      goalType:
        formData.goalType,
      title:
        formData.title.trim(),
      description:
        formData.notes.trim(),
      baselineValue:
        Number(
          formData.baselineValue
        ) || 0,
      targetValue:
        Number(
          formData.targetValue
        ) || 0,
      currentValue:
        Number(
          formData.currentValue
        ) || 0,
      measurementUnit:
        formData.measurementUnit,
      cueLevel:
        formData.cueLevel,
      targetContext:
        formData.targetContext.trim(),
      measurementMethod:
        formData.measurementMethod.trim(),
      reviewDate:
        formData.reviewDate || null,
      status:
        formData.status ===
        "Discontinued"
          ? "Cancelled"
          : formData.status,
      notes:
        formData.notes.trim(),
    };

    try {
      setError("");

      if (editingGoal) {
        await updateGoal(
          editingGoal.id,
          payload
        );
      } else {
        await createGoal(
          payload
        );
      }

      closeForm();
      await loadGoals();
    } catch (saveError) {
      setError(
        saveError.message ||
          "Could not save the goal."
      );
    }
  }

  async function removeGoal(
    goalId
  ) {
    const confirmed =
      window.confirm(
        "Delete this treatment goal?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteGoal(goalId);
      await loadGoals();
    } catch (deleteError) {
      window.alert(
        deleteError.message ||
          "Could not delete the goal."
      );
    }
  }

  async function archiveGoal(goal) {
    try {
      await updateGoal(
        goal.id,
        {
          status:
            goal.status === "Achieved"
              ? "Active"
              : "Achieved",
        }
      );

      await loadGoals();
    } catch (updateError) {
      window.alert(
        updateError.message ||
          "Could not update the goal."
      );
    }
  }

  function getBadgeVariant(status) {
    if (status === "Achieved") {
      return "success";
    }

    if (status === "Paused") {
      return "warning";
    }

    if (
      status === "Discontinued" ||
      status === "Cancelled"
    ) {
      return "danger";
    }

    return "primary";
  }

  function getDotColor(status) {
    if (status === "Achieved") {
      return "success";
    }

    if (status === "Paused") {
      return "warning";
    }

    if (
      status === "Discontinued" ||
      status === "Cancelled"
    ) {
      return "danger";
    }

    return "primary";
  }

  function calculateProgress(goal) {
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

    if (
      target <= baseline
    ) {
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

  return (
    <section className="goals-tab">
      <Card
        variant="glass"
        className="goals-tab-header"
      >
        <div>
          <span>
            Clinical outcomes
          </span>

          <h2>
            Treatment Goals
          </h2>

          <p>
            Create measurable goals with
            baseline performance, target
            criteria, cueing, context, and
            review dates.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus size={17} />}
          onClick={openCreateForm}
        >
          Add Goal
        </Button>
      </Card>

      <section className="goals-summary">
        <Card>
          <span>Total Goals</span>

          <strong>
            {summary.total}
          </strong>
        </Card>

        <Card>
          <span>Active</span>

          <strong>
            {summary.active}
          </strong>
        </Card>

        <Card>
          <span>Achieved</span>

          <strong>
            {summary.achieved}
          </strong>
        </Card>
      </section>

      {isLoading ? (
        <Card
          variant="soft"
          padding="large"
          className="goals-empty"
        >
          <Target size={40} />

          <h3>
            Loading goals...
          </h3>

          <p>
            Fetching treatment goals from PostgreSQL.
          </p>
        </Card>
      ) : goals.length === 0 ? (
        <Card
          variant="soft"
          padding="large"
          className="goals-empty"
        >
          <Target size={40} />

          <h3>
            No treatment goals yet
          </h3>

          <p>
            Add measurable goals after the
            assessment and treatment plan
            are established.
          </p>

          <Button
            variant="primary"
            icon={<Plus size={17} />}
            onClick={openCreateForm}
          >
            Add First Goal
          </Button>
        </Card>
      ) : (
        <section className="goals-list">
          {goals.map((goal) => {
            const progress =
              calculateProgress(goal);

            return (
              <Card
                key={goal.id}
                interactive
                className="goal-card"
              >
                <div className="goal-card-header">
                  <div>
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

                  <Badge
                    variant={getBadgeVariant(
                      goal.status
                    )}
                    size="small"
                  >
                    <StatusDot
                      color={getDotColor(
                        goal.status
                      )}
                    />

                    {goal.status ===
                    "Cancelled"
                      ? "Discontinued"
                      : goal.status}
                  </Badge>
                </div>

                <h3>
                  {goal.title}
                </h3>

                <div className="goal-progress-block">
                  <div className="goal-progress-labels">
                    <span>
                      Progress
                    </span>

                    <strong>
                      {progress}%
                    </strong>
                  </div>

                  <div className="goal-progress-track">
                    <span
                      style={{
                        width:
                          `${progress}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="goal-metrics">
                  <div>
                    <span>Baseline</span>

                    <strong>
                      {goal.baselineValue}
                      {" "}
                      {goal.measurementUnit}
                    </strong>
                  </div>

                  <div>
                    <span>Current</span>

                    <strong>
                      {goal.currentValue || 0}
                      {" "}
                      {goal.measurementUnit}
                    </strong>
                  </div>

                  <div>
                    <span>Target</span>

                    <strong>
                      {goal.targetValue}
                      {" "}
                      {goal.measurementUnit}
                    </strong>
                  </div>
                </div>

                <div className="goal-details">
                  <div>
                    <span>
                      Cueing
                    </span>

                    <strong>
                      {goal.cueLevel}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Context
                    </span>

                    <strong>
                      {goal.targetContext ||
                        "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Review
                    </span>

                    <strong>
                      {goal.reviewDate ||
                        "Not set"}
                    </strong>
                  </div>
                </div>

                <div className="goal-card-actions">
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() =>
                      openEditForm(goal)
                    }
                  >
                    Edit Goal
                  </Button>

                  <Button
                    variant="ghost"
                    size="small"
                    icon={
                      <Archive size={15} />
                    }
                    onClick={() =>
                      archiveGoal(goal)
                    }
                  >
                    {goal.status ===
                    "Achieved"
                      ? "Reopen"
                      : "Mark Achieved"}
                  </Button>

                  <Button
                    variant="ghost"
                    size="small"
                    icon={
                      <Trash2 size={15} />
                    }
                    className="goal-delete-button"
                    onClick={() =>
                      removeGoal(goal.id)
                    }
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </section>
      )}

      <Modal
        isOpen={showForm}
        title={
          editingGoal
            ? "Edit Treatment Goal"
            : "Add Treatment Goal"
        }
        eyebrow="Clinical goal"
        description="Write a measurable goal that can be tracked through session data."
        size="large"
        onClose={closeForm}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={closeForm}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="primary"
              form="goal-form"
            >
              {editingGoal
                ? "Update Goal"
                : "Save Goal"}
            </Button>
          </>
        }
      >
        <form
          id="goal-form"
          className="goal-form-grid"
          onSubmit={handleSubmit}
        >
          <label className="ui-field">
            <span className="ui-field-label">
              Goal area
            </span>

            <select
              name="area"
              value={formData.area}
              onChange={handleChange}
              className="ui-input"
            >
              {GOAL_AREAS.map(
                (area) => (
                  <option
                    key={area}
                    value={area}
                  >
                    {area}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="ui-field">
            <span className="ui-field-label">
              Goal type
            </span>

            <select
              name="goalType"
              value={
                formData.goalType
              }
              onChange={handleChange}
              className="ui-input"
            >
              {GOAL_TYPES.map(
                (type) => (
                  <option
                    key={type}
                    value={type}
                  >
                    {type}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="ui-field goal-form-wide">
            <span className="ui-field-label">
              Measurable goal description
            </span>

            <textarea
              rows="4"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Example: Produce /s/ in word-initial position with at least 80% independent accuracy across two consecutive sessions."
              className="ui-input goal-textarea"
            />
          </label>

          <Input
            label="Baseline value"
            type="number"
            min="0"
            name="baselineValue"
            value={
              formData.baselineValue
            }
            onChange={handleChange}
            placeholder="0"
          />

          <Input
            label="Current value"
            type="number"
            min="0"
            name="currentValue"
            value={
              formData.currentValue
            }
            onChange={handleChange}
            placeholder="0"
          />

          <Input
            label="Target value"
            type="number"
            min="0"
            name="targetValue"
            value={
              formData.targetValue
            }
            onChange={handleChange}
            placeholder="80"
            required
          />

          <label className="ui-field">
            <span className="ui-field-label">
              Measurement unit
            </span>

            <select
              name="measurementUnit"
              value={
                formData.measurementUnit
              }
              onChange={handleChange}
              className="ui-input"
            >
              {MEASUREMENT_UNITS.map(
                (unit) => (
                  <option
                    key={unit}
                    value={unit}
                  >
                    {unit}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="ui-field">
            <span className="ui-field-label">
              Cueing level
            </span>

            <select
              name="cueLevel"
              value={
                formData.cueLevel
              }
              onChange={handleChange}
              className="ui-input"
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

          <Input
            label="Target context"
            name="targetContext"
            value={
              formData.targetContext
            }
            onChange={handleChange}
            placeholder="Words, phrases, sentences, conversation..."
          />

          <Input
            label="Review date"
            type="date"
            name="reviewDate"
            value={
              formData.reviewDate
            }
            onChange={handleChange}
          />

          <label className="ui-field">
            <span className="ui-field-label">
              Status
            </span>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="ui-input"
            >
              {GOAL_STATUSES.map(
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

          <label className="ui-field goal-form-wide">
            <span className="ui-field-label">
              Measurement method
            </span>

            <textarea
              rows="3"
              name="measurementMethod"
              value={
                formData.measurementMethod
              }
              onChange={handleChange}
              placeholder="Describe the task, opportunity count, scoring rule, and cueing conditions."
              className="ui-input goal-textarea"
            />
          </label>

          <label className="ui-field goal-form-wide">
            <span className="ui-field-label">
              Therapist notes
            </span>

            <textarea
              rows="3"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Optional clinical rationale or implementation notes."
              className="ui-input goal-textarea"
            />
          </label>

          {error && (
            <div className="goal-form-error goal-form-wide">
              {error}
            </div>
          )}
        </form>
      </Modal>
    </section>
  );
}

export default GoalsTab;