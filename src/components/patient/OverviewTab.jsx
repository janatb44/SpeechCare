import {
  Activity,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FileText,
  FolderOpen,
  Phone,
  Stethoscope,
  Target,
  TrendingUp,
  UserRound,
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
  StatusDot,
} from "../ui";

import {
  getGoalsByPatientId,
} from "../../data/goalStorage";

import {
  getSessionNotesByPatientId,
} from "../../data/sessionNoteStorage";

import {
  getProgressReviewsByPatientId,
} from "../../data/progressStorage";

import {
  getPaymentsByPatientId,
} from "../../data/paymentStorage";

import {
  getDocumentsByPatientId,
} from "../../data/documentStorage";

import {
  getLatestTreatmentPlanByPatientId,
} from "../../data/treatmentPlanStorage";

function OverviewTab({
  patient,
  patientId,
  appointments = [],
  onTabChange,
}) {
  const [goals, setGoals] =
    useState([]);

  const [sessionNotes, setSessionNotes] =
    useState([]);

  const [progressReviews, setProgressReviews] =
    useState([]);

  const [payments, setPayments] =
    useState([]);

  const [documents, setDocuments] =
    useState([]);

  const [treatmentPlan, setTreatmentPlan] =
    useState(null);

  function loadOverviewData() {
    const patientGoals =
      getGoalsByPatientId(
        patientId
      );

    const patientSessionNotes =
      getSessionNotesByPatientId(
        patientId
      );

    const patientProgressReviews =
      getProgressReviewsByPatientId(
        patientId
      );

    const patientPayments =
      getPaymentsByPatientId(
        patientId
      );

    const patientDocuments =
      getDocumentsByPatientId(
        patientId
      );

    const latestTreatmentPlan =
      getLatestTreatmentPlanByPatientId(
        patientId
      );

    setGoals(
      Array.isArray(patientGoals)
        ? patientGoals
        : []
    );

    setSessionNotes(
      Array.isArray(
        patientSessionNotes
      )
        ? patientSessionNotes
        : []
    );

    setProgressReviews(
      Array.isArray(
        patientProgressReviews
      )
        ? patientProgressReviews
        : []
    );

    setPayments(
      Array.isArray(patientPayments)
        ? patientPayments
        : []
    );

    setDocuments(
      Array.isArray(patientDocuments)
        ? patientDocuments
        : []
    );

    setTreatmentPlan(
      latestTreatmentPlan
    );
  }

  useEffect(() => {
    loadOverviewData();

    const events = [
      "speechcare-goals-updated",
      "speechcare-session-notes-updated",
      "speechcare-progress-updated",
      "speechcare-payments-updated",
      "speechcare-documents-updated",
      "speechcare-treatment-plans-updated",
      "speechcare-appointments-updated",
    ];

    events.forEach((eventName) => {
      window.addEventListener(
        eventName,
        loadOverviewData
      );
    });

    return () => {
      events.forEach((eventName) => {
        window.removeEventListener(
          eventName,
          loadOverviewData
        );
      });
    };
  }, [patientId]);

  const activeGoals =
    useMemo(() => {
      return goals.filter(
        (goal) =>
          goal.status === "Active"
      );
    }, [goals]);

  const achievedGoals =
    useMemo(() => {
      return goals.filter(
        (goal) =>
          goal.status === "Achieved"
      );
    }, [goals]);

  const finalizedSessions =
    useMemo(() => {
      return sessionNotes.filter(
        (note) =>
          note.status === "Final"
      );
    }, [sessionNotes]);

  const upcomingAppointments =
    useMemo(() => {
      const now =
        new Date();

      return appointments
        .filter(
          (appointment) => {
            if (
              appointment.status !==
              "Scheduled"
            ) {
              return false;
            }

            const appointmentDate =
              new Date(
                `${appointment.appointmentDate}T${appointment.appointmentTime || "00:00"}`
              );

            return (
              !Number.isNaN(
                appointmentDate.getTime()
              ) &&
              appointmentDate >= now
            );
          }
        )
        .sort(
          (first, second) => {
            const firstDate =
              new Date(
                `${first.appointmentDate}T${first.appointmentTime || "00:00"}`
              );

            const secondDate =
              new Date(
                `${second.appointmentDate}T${second.appointmentTime || "00:00"}`
              );

            return (
              firstDate -
              secondDate
            );
          }
        );
    }, [appointments]);

  const nextAppointment =
    upcomingAppointments[0] || null;

  const latestSession =
    finalizedSessions[0] || null;

  const latestProgressReview =
    progressReviews[0] || null;

  const outstandingBalance =
    useMemo(() => {
      return payments.reduce(
        (sum, payment) =>
          sum +
          Number(
            payment.remainingAmount
          ),
        0
      );
    }, [payments]);

  const overallProgress =
    useMemo(() => {
      if (goals.length === 0) {
        return 0;
      }

      const values =
        goals.map((goal) => {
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

          const result =
            ((current - baseline) /
              (target - baseline)) *
            100;

          return Math.max(
            0,
            Math.min(
              100,
              Math.round(result)
            )
          );
        });

      return Math.round(
        values.reduce(
          (sum, value) =>
            sum + value,
          0
        ) / values.length
      );
    }, [goals]);

  function formatDate(
    dateValue
  ) {
    if (!dateValue) {
      return "Not available";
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

  function formatTime(
    timeValue
  ) {
    if (!timeValue) {
      return "No time";
    }

    const [hours, minutes] =
      timeValue.split(":");

    const date =
      new Date();

    date.setHours(
      Number(hours),
      Number(minutes || 0),
      0,
      0
    );

    return date.toLocaleTimeString(
      "en-US",
      {
        hour: "numeric",
        minute: "2-digit",
      }
    );
  }

  function money(value) {
    return new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      }
    ).format(
      Number(value) || 0
    );
  }

  function openTab(tabId) {
    if (
      typeof onTabChange ===
      "function"
    ) {
      onTabChange(tabId);
    }
  }
    return (
    <section className="overview-tab">
      <Card
        variant="glass"
        className="overview-dashboard-header"
      >
        <div>
          <span>
            Clinical dashboard
          </span>

          <h2>
            Patient Overview
          </h2>

          <p>
            Review the most important clinical,
            scheduling, financial, and document
            information from one place.
          </p>
        </div>

        <div className="overview-dashboard-status">
          <Badge variant="success">
            <StatusDot color="success" />
            Active Patient
          </Badge>

          {treatmentPlan && (
            <Badge
              variant={
                treatmentPlan.status ===
                "Active"
                  ? "primary"
                  : "warning"
              }
            >
              {
                treatmentPlan.status ||
                "Draft"
              }
              {" plan"}
            </Badge>
          )}
        </div>
      </Card>

      <section className="overview-summary-grid">
        <Card className="overview-summary-card">
          <div>
            <CalendarDays size={20} />
          </div>

          <span>
            Total Visits
          </span>

          <strong>
            {appointments.length}
          </strong>

          <small>
            {upcomingAppointments.length}
            {" upcoming"}
          </small>
        </Card>

        <Card className="overview-summary-card">
          <div>
            <Target size={20} />
          </div>

          <span>
            Active Goals
          </span>

          <strong>
            {activeGoals.length}
          </strong>

          <small>
            {achievedGoals.length}
            {" achieved"}
          </small>
        </Card>

        <Card className="overview-summary-card">
          <div>
            <Stethoscope size={20} />
          </div>

          <span>
            Final Sessions
          </span>

          <strong>
            {finalizedSessions.length}
          </strong>

          <small>
            Clinical notes
          </small>
        </Card>

        <Card className="overview-summary-card">
          <div>
            <TrendingUp size={20} />
          </div>

          <span>
            Overall Progress
          </span>

          <strong>
            {overallProgress}%
          </strong>

          <small>
            Across all goals
          </small>
        </Card>

        <Card className="overview-summary-card">
          <div>
            <CreditCard size={20} />
          </div>

          <span>
            Outstanding
          </span>

          <strong>
            {money(
              outstandingBalance
            )}
          </strong>

          <small>
            Remaining balance
          </small>
        </Card>

        <Card className="overview-summary-card">
          <div>
            <FolderOpen size={20} />
          </div>

          <span>
            Documents
          </span>

          <strong>
            {documents.length}
          </strong>

          <small>
            Stored records
          </small>
        </Card>
      </section>

      <section className="overview-main-grid">
        <Card className="overview-information-card">
          <div className="overview-section-heading">
            <UserRound size={20} />

            <div>
              <span>
                Patient details
              </span>

              <h3>
                Personal Information
              </h3>
            </div>
          </div>

          <div className="overview-information-grid">
            <div>
              <span>
                Date of birth
              </span>

              <strong>
                {formatDate(
                  patient.dateOfBirth
                )}
              </strong>
            </div>

            <div>
              <span>
                Caregiver
              </span>

              <strong>
                {patient.caregiverName ||
                  "Not added"}
              </strong>
            </div>

            <div>
              <span>
                Phone
              </span>

              <strong>
                {patient.phone ||
                  "Not added"}
              </strong>
            </div>

            <div>
              <span>
                Patient status
              </span>

              <strong>
                Active
              </strong>
            </div>
          </div>

          <div className="overview-concern-block">
            <span>
              Main therapy concern
            </span>

            <p>
              {patient.therapyConcern ||
                "No therapy concern has been added."}
            </p>
          </div>

          {patient.phone && (
            <a
              className="overview-contact-button"
              href={`tel:${patient.phone}`}
            >
              <Phone size={17} />
              Call caregiver
            </a>
          )}
        </Card>

        <Card className="overview-snapshot-card">
          <div className="overview-section-heading">
            <Activity size={20} />

            <div>
              <span>
                Current state
              </span>

              <h3>
                Clinical Snapshot
              </h3>
            </div>
          </div>

          <div className="overview-snapshot-list">
            <button
              type="button"
              onClick={() =>
                openTab("appointments")
              }
            >
              <CalendarDays size={18} />

              <span>
                <small>
                  Next appointment
                </small>

                <strong>
                  {nextAppointment
                    ? `${formatDate(
                        nextAppointment.appointmentDate
                      )} • ${formatTime(
                        nextAppointment.appointmentTime
                      )}`
                    : "No upcoming appointment"}
                </strong>
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                openTab("session-notes")
              }
            >
              <Stethoscope size={18} />

              <span>
                <small>
                  Latest finalized session
                </small>

                <strong>
                  {latestSession
                    ? formatDate(
                        latestSession.sessionDate
                      )
                    : "No finalized session"}
                </strong>
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                openTab("goals")
              }
            >
              <Target size={18} />

              <span>
                <small>
                  Goal status
                </small>

                <strong>
                  {activeGoals.length}
                  {" active • "}
                  {achievedGoals.length}
                  {" achieved"}
                </strong>
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                openTab("progress")
              }
            >
              <TrendingUp size={18} />

              <span>
                <small>
                  Latest progress review
                </small>

                <strong>
                  {latestProgressReview
                    ? formatDate(
                        latestProgressReview.reviewDate
                      )
                    : "No progress review"}
                </strong>
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                openTab("treatment-plan")
              }
            >
              <ClipboardCheck size={18} />

              <span>
                <small>
                  Treatment plan
                </small>

                <strong>
                  {treatmentPlan
                    ? `${treatmentPlan.status || "Draft"} • ${
                        treatmentPlan.primaryClinicalFocus ||
                        "Clinical focus not added"
                      }`
                    : "No treatment plan"}
                </strong>
              </span>
            </button>
          </div>
        </Card>
      </section>
            <Card className="overview-quick-actions-card">
        <div className="overview-section-heading">
          <FileText size={20} />

          <div>
            <span>
              Fast navigation
            </span>

            <h3>
              Quick Actions
            </h3>
          </div>
        </div>

        <div className="overview-quick-actions-grid">
          <button
            type="button"
            onClick={() =>
              openTab("assessment")
            }
          >
            <div>
              <FileText size={20} />
            </div>

            <span>
              <strong>
                Assessment
              </strong>

              <small>
                Clinical findings
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openTab("treatment-plan")
            }
          >
            <div>
              <ClipboardCheck size={20} />
            </div>

            <span>
              <strong>
                Treatment Plan
              </strong>

              <small>
                Plan of care
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openTab("goals")
            }
          >
            <div>
              <Target size={20} />
            </div>

            <span>
              <strong>
                Goals
              </strong>

              <small>
                Measurable outcomes
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openTab("session-notes")
            }
          >
            <div>
              <Stethoscope size={20} />
            </div>

            <span>
              <strong>
                Session Notes
              </strong>

              <small>
                SOAP documentation
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openTab("progress")
            }
          >
            <div>
              <TrendingUp size={20} />
            </div>

            <span>
              <strong>
                Progress
              </strong>

              <small>
                Outcomes and reviews
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openTab("appointments")
            }
          >
            <div>
              <CalendarDays size={20} />
            </div>

            <span>
              <strong>
                Appointments
              </strong>

              <small>
                Patient schedule
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openTab("payments")
            }
          >
            <div>
              <CreditCard size={20} />
            </div>

            <span>
              <strong>
                Payments
              </strong>

              <small>
                Billing overview
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openTab("documents")
            }
          >
            <div>
              <FolderOpen size={20} />
            </div>

            <span>
              <strong>
                Documents
              </strong>

              <small>
                Clinical files
              </small>
            </span>
          </button>
        </div>
      </Card>
    </section>
  );
}

export default OverviewTab;