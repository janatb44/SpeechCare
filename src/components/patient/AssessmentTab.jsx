import {
  CheckCircle2,
  ClipboardList,
  FileText,
  Save,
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
  addAssessment,
  getLatestAssessmentByPatientId,
  updateAssessment,
} from "../../data/assessmentStorage";

const EMPTY_ASSESSMENT = {
  assessmentDate: "",
  referralReason: "",
  caregiverConcerns: "",
  medicalHistory: "",
  developmentalHistory: "",
  hearingInformation: "",
  languagesSpoken: "",
  communicationEnvironment: "",
  assessmentTools: "",
  standardizedScores: "",
  clinicalObservations: "",
  strengths: "",
  areasOfNeed: "",
  functionalImpact: "",
  clinicalImpression: "",
  recommendations: "",
  status: "Draft",
  therapistName: "",
};

function AssessmentTab({
  patientId,
}) {
  const [assessment, setAssessment] =
    useState(null);

  const [formData, setFormData] =
    useState(EMPTY_ASSESSMENT);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  function loadAssessment() {
    const latestAssessment =
      getLatestAssessmentByPatientId(
        patientId
      );

    setAssessment(
      latestAssessment
    );

    setFormData(
      latestAssessment
        ? {
            ...EMPTY_ASSESSMENT,
            ...latestAssessment,
          }
        : EMPTY_ASSESSMENT
    );
  }

  useEffect(() => {
    loadAssessment();

    function handleAssessmentUpdate() {
      loadAssessment();
    }

    window.addEventListener(
      "speechcare-assessments-updated",
      handleAssessmentUpdate
    );

    return () => {
      window.removeEventListener(
        "speechcare-assessments-updated",
        handleAssessmentUpdate
      );
    };
  }, [patientId]);

  const isFinal =
    formData.status === "Final";

  const statusVariant =
    isFinal
      ? "success"
      : "warning";

  const completionCount =
    useMemo(() => {
      const trackedFields = [
        formData.referralReason,
        formData.caregiverConcerns,
        formData.medicalHistory,
        formData.developmentalHistory,
        formData.hearingInformation,
        formData.languagesSpoken,
        formData.assessmentTools,
        formData.clinicalObservations,
        formData.strengths,
        formData.areasOfNeed,
        formData.functionalImpact,
        formData.clinicalImpression,
        formData.recommendations,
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

  function saveAssessment(
    nextStatus = formData.status
  ) {
    if (!formData.assessmentDate) {
      setError(
        "Please select the assessment date."
      );
      return;
    }

    if (
      nextStatus === "Final" &&
      !formData.clinicalImpression.trim()
    ) {
      setError(
        "Add a clinical impression before finalizing the assessment."
      );
      return;
    }

    const payload = {
      ...formData,
      patientId,
      status: nextStatus,
      signedAt:
        nextStatus === "Final"
          ? new Date().toISOString()
          : "",
    };

    if (assessment) {
      updateAssessment(
        assessment.id,
        payload
      );
    } else {
      addAssessment(payload);
    }

    setMessage(
      nextStatus === "Final"
        ? "Assessment finalized successfully."
        : "Assessment draft saved."
    );

    setError("");
  }

  function renderTextarea(
    label,
    name,
    placeholder
  ) {
    return (
      <label className="ui-field assessment-field-wide">
        <span className="ui-field-label">
          {label}
        </span>

        <textarea
          rows="4"
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className="ui-input assessment-textarea"
          disabled={isFinal}
        />
      </label>
    );
  }

  return (
    <section className="assessment-tab">
      <Card
        variant="glass"
        className="assessment-tab-header"
      >
        <div>
          <span>
            Clinical assessment
          </span>

          <h2>
            Initial Assessment
          </h2>

          <p>
            Document the therapist’s findings,
            functional impact, clinical impression,
            and recommendations.
          </p>
        </div>

        <div className="assessment-tab-header-actions">
          <Badge
            variant={statusVariant}
          >
            {isFinal
              ? "Final"
              : "Draft"}
          </Badge>

          <Badge variant="primary">
            {completionCount}/13 sections
          </Badge>
        </div>
      </Card>

      <form
        className="assessment-form"
        onSubmit={(event) => {
          event.preventDefault();
          saveAssessment();
        }}
      >
        <Card className="assessment-section-card">
          <div className="assessment-section-heading">
            <ClipboardList size={20} />

            <div>
              <span>
                Assessment details
              </span>

              <h3>
                General Information
              </h3>
            </div>
          </div>

          <div className="assessment-form-grid">
            <Input
              label="Assessment date"
              type="date"
              name="assessmentDate"
              value={
                formData.assessmentDate
              }
              onChange={handleChange}
              disabled={isFinal}
              required
            />

            <Input
              label="Therapist name"
              name="therapistName"
              value={
                formData.therapistName
              }
              onChange={handleChange}
              placeholder="Therapist full name"
              disabled={isFinal}
            />

            {renderTextarea(
              "Referral reason",
              "referralReason",
              "Why was the patient referred for assessment?"
            )}

            {renderTextarea(
              "Caregiver concerns",
              "caregiverConcerns",
              "Document the caregiver’s main concerns and priorities."
            )}
          </div>
        </Card>

        <Card className="assessment-section-card">
          <div className="assessment-section-heading">
            <FileText size={20} />

            <div>
              <span>
                Background information
              </span>

              <h3>
                Case History
              </h3>
            </div>
          </div>

          <div className="assessment-form-grid">
            {renderTextarea(
              "Medical history",
              "medicalHistory",
              "Relevant diagnoses, medications, surgeries, or health history."
            )}

            {renderTextarea(
              "Developmental history",
              "developmentalHistory",
              "Developmental milestones and communication history."
            )}

            {renderTextarea(
              "Hearing information",
              "hearingInformation",
              "Hearing screening, audiology results, or caregiver report."
            )}

            {renderTextarea(
              "Languages spoken",
              "languagesSpoken",
              "Languages used by the patient and family."
            )}

            {renderTextarea(
              "Communication environment",
              "communicationEnvironment",
              "Home, school, work, communication partners, and supports."
            )}
          </div>
        </Card>

        <Card className="assessment-section-card">
          <div className="assessment-section-heading">
            <ClipboardList size={20} />

            <div>
              <span>
                Evaluation findings
              </span>

              <h3>
                Assessment Results
              </h3>
            </div>
          </div>

          <div className="assessment-form-grid">
            {renderTextarea(
              "Assessment tools",
              "assessmentTools",
              "Standardized tests, informal measures, samples, or observations."
            )}

            {renderTextarea(
              "Standardized scores",
              "standardizedScores",
              "Record scores and descriptors exactly as reported by the test."
            )}

            {renderTextarea(
              "Clinical observations",
              "clinicalObservations",
              "Behavior, participation, communication, and response patterns."
            )}

            {renderTextarea(
              "Strengths",
              "strengths",
              "Communication strengths, supports, and protective factors."
            )}

            {renderTextarea(
              "Areas of need",
              "areasOfNeed",
              "Speech, language, fluency, voice, feeding, or participation needs."
            )}

            {renderTextarea(
              "Functional impact",
              "functionalImpact",
              "Explain how communication affects daily activities and participation."
            )}
          </div>
        </Card>

        <Card className="assessment-section-card">
          <div className="assessment-section-heading">
            <CheckCircle2 size={20} />

            <div>
              <span>
                Clinical summary
              </span>

              <h3>
                Impression and Recommendations
              </h3>
            </div>
          </div>

          <div className="assessment-form-grid">
            {renderTextarea(
              "Clinical impression",
              "clinicalImpression",
              "Therapist interpretation of the assessment findings."
            )}

            {renderTextarea(
              "Recommendations",
              "recommendations",
              "Recommended services, referrals, supports, and next steps."
            )}
          </div>
        </Card>

        {error && (
          <div className="assessment-message error">
            {error}
          </div>
        )}

        {message && (
          <div className="assessment-message success">
            {message}
          </div>
        )}

        <div className="assessment-actions">
          <Button
            type="submit"
            variant="secondary"
            icon={<Save size={17} />}
            disabled={isFinal}
          >
            Save Draft
          </Button>

          <Button
            variant="primary"
            icon={<CheckCircle2 size={17} />}
            disabled={isFinal}
            onClick={() =>
              saveAssessment("Final")
            }
          >
            Finalize Assessment
          </Button>
        </div>
      </form>
    </section>
  );
}

export default AssessmentTab;