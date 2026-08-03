import {
  CheckCircle2,
  ClipboardCheck,
  Save,
  Target,
  Users,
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
} from "../ui";

import {
  addTreatmentPlan,
  getLatestTreatmentPlanByPatientId,
  updateTreatmentPlan,
} from "../../data/treatmentPlanStorage";

const EMPTY_PLAN = {
  startDate: "",
  primaryClinicalFocus: "",
  recommendedFrequency: "",
  sessionDuration: "",
  reviewDate: "",
  longTermOutcome: "",
  treatmentApproach: "",
  caregiverInvolvement: "",
  homeProgramExpectations: "",
  dischargeCriteria: "",
  status: "Draft",
  therapistName: "",
};

function TreatmentPlanTab({
  patientId,
}) {
  const [plan, setPlan] =
    useState(null);

  const [formData, setFormData] =
    useState(EMPTY_PLAN);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  function loadPlan() {
    const latestPlan =
      getLatestTreatmentPlanByPatientId(
        patientId
      );

    setPlan(latestPlan);

    setFormData(
      latestPlan
        ? {
            ...EMPTY_PLAN,
            ...latestPlan,
          }
        : EMPTY_PLAN
    );
  }

  useEffect(() => {
    loadPlan();

    function handlePlanUpdate() {
      loadPlan();
    }

    window.addEventListener(
      "speechcare-treatment-plans-updated",
      handlePlanUpdate
    );

    return () => {
      window.removeEventListener(
        "speechcare-treatment-plans-updated",
        handlePlanUpdate
      );
    };
  }, [patientId]);

  const isActive =
    formData.status === "Active";

  const completionCount =
    useMemo(() => {
      const trackedFields = [
        formData.primaryClinicalFocus,
        formData.recommendedFrequency,
        formData.sessionDuration,
        formData.reviewDate,
        formData.longTermOutcome,
        formData.treatmentApproach,
        formData.caregiverInvolvement,
        formData.homeProgramExpectations,
        formData.dischargeCriteria,
        formData.therapistName,
      ];

      return trackedFields.filter(
        (value) =>
          String(value || "").trim()
      ).length;
    }, [formData]);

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

  function savePlan(
    nextStatus = formData.status
  ) {
    if (!formData.startDate) {
      setError(
        "Please select the plan start date."
      );
      return;
    }

    if (
      nextStatus === "Active" &&
      !formData.longTermOutcome.trim()
    ) {
      setError(
        "Add a long-term outcome before activating the plan."
      );
      return;
    }

    const payload = {
      ...formData,
      patientId,
      status: nextStatus,
      signedAt:
        nextStatus === "Active"
          ? new Date().toISOString()
          : "",
    };

    if (plan) {
      updateTreatmentPlan(
        plan.id,
        payload
      );
    } else {
      addTreatmentPlan(payload);
    }

    setMessage(
      nextStatus === "Active"
        ? "Treatment plan activated successfully."
        : "Treatment plan draft saved."
    );

    setError("");
  }

  function renderTextarea(
    label,
    name,
    placeholder
  ) {
    return (
      <label className="ui-field treatment-plan-field-wide">
        <span className="ui-field-label">
          {label}
        </span>

        <textarea
          rows="4"
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className="ui-input treatment-plan-textarea"
          disabled={isActive}
        />
      </label>
    );
  }

  return (
    <section className="treatment-plan-tab">
      <Card
        variant="glass"
        className="treatment-plan-header"
      >
        <div>
          <span>
            Plan of care
          </span>

          <h2>
            Treatment Plan
          </h2>

          <p>
            Define the therapy direction,
            expected outcomes, review timing,
            and discharge criteria.
          </p>
        </div>

        <div className="treatment-plan-header-actions">
          <Badge
            variant={
              isActive
                ? "success"
                : "warning"
            }
          >
            {isActive
              ? "Active"
              : "Draft"}
          </Badge>

          <Badge variant="primary">
            {completionCount}/10 sections
          </Badge>
        </div>
      </Card>

      <form
        className="treatment-plan-form"
        onSubmit={(event) => {
          event.preventDefault();
          savePlan();
        }}
      >
        <Card className="treatment-plan-section-card">
          <div className="treatment-plan-section-heading">
            <ClipboardCheck size={20} />

            <div>
              <span>
                Plan details
              </span>

              <h3>
                General Information
              </h3>
            </div>
          </div>

          <div className="treatment-plan-form-grid">
            <Input
              label="Start date"
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              disabled={isActive}
              required
            />

            <Input
              label="Review date"
              type="date"
              name="reviewDate"
              value={formData.reviewDate}
              onChange={handleChange}
              disabled={isActive}
            />

            <Input
              label="Recommended frequency"
              name="recommendedFrequency"
              value={
                formData.recommendedFrequency
              }
              onChange={handleChange}
              placeholder="Example: 2 sessions per week"
              disabled={isActive}
            />

            <Input
              label="Session duration"
              name="sessionDuration"
              value={
                formData.sessionDuration
              }
              onChange={handleChange}
              placeholder="Example: 45 minutes"
              disabled={isActive}
            />

            <Input
              label="Therapist name"
              name="therapistName"
              value={
                formData.therapistName
              }
              onChange={handleChange}
              placeholder="Therapist full name"
              disabled={isActive}
              className="treatment-plan-field-wide"
            />

            {renderTextarea(
              "Primary clinical focus",
              "primaryClinicalFocus",
              "Describe the main treatment priorities."
            )}
          </div>
        </Card>

        <Card className="treatment-plan-section-card">
          <div className="treatment-plan-section-heading">
            <Target size={20} />

            <div>
              <span>
                Outcomes
              </span>

              <h3>
                Clinical Direction
              </h3>
            </div>
          </div>

          <div className="treatment-plan-form-grid">
            {renderTextarea(
              "Long-term outcome",
              "longTermOutcome",
              "Describe the expected functional outcome of therapy."
            )}

            {renderTextarea(
              "Treatment approach",
              "treatmentApproach",
              "Document the planned clinical approach and intervention methods."
            )}

            {renderTextarea(
              "Discharge criteria",
              "dischargeCriteria",
              "Define the clinical criteria for completion, transition, or discharge."
            )}
          </div>
        </Card>

        <Card className="treatment-plan-section-card">
          <div className="treatment-plan-section-heading">
            <Users size={20} />

            <div>
              <span>
                Participation
              </span>

              <h3>
                Caregiver and Home Program
              </h3>
            </div>
          </div>

          <div className="treatment-plan-form-grid">
            {renderTextarea(
              "Caregiver involvement",
              "caregiverInvolvement",
              "Describe caregiver education, participation, and support."
            )}

            {renderTextarea(
              "Home program expectations",
              "homeProgramExpectations",
              "Describe recommended home practice, frequency, and follow-up."
            )}
          </div>
        </Card>

        {error && (
          <div className="treatment-plan-message error">
            {error}
          </div>
        )}

        {message && (
          <div className="treatment-plan-message success">
            {message}
          </div>
        )}

        <div className="treatment-plan-actions">
          <Button
            type="submit"
            variant="secondary"
            icon={<Save size={17} />}
            disabled={isActive}
          >
            Save Draft
          </Button>

          <Button
            variant="primary"
            icon={<CheckCircle2 size={17} />}
            disabled={isActive}
            onClick={() =>
              savePlan("Active")
            }
          >
            Activate Plan
          </Button>
        </div>
      </form>
    </section>
  );
}

export default TreatmentPlanTab;