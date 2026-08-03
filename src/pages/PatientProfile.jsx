import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  FileText,
  Phone,
  UserRound,
} from "lucide-react";

import {
  useEffect,
  useState,
  
} from "react";

import {
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import Layout from "../components/Layout";

import PatientTabs from "../components/patient/PatientTabs";
import AssessmentTab from "../components/patient/AssessmentTab";
import TreatmentPlanTab from "../components/patient/TreatmentPlanTab";
import GoalsTab from "../components/patient/GoalsTab";
import SessionNotesTab from "../components/patient/SessionNotesTab";
import ProgressTab from "../components/patient/ProgressTab";
import AppointmentsTab from "../components/patient/AppointmentsTab";
import PaymentsTab from "../components/patient/PaymentsTab";
import DocumentsTab from "../components/patient/DocumentsTab";
import OverviewTab from "../components/patient/OverviewTab";

import {
  getPatientById,
  getPatientAppointments,
} from "../api/patientProfileApi";

function PatientProfile() {
  const navigate = useNavigate();

  const { patientId } =
    useParams();

  const [searchParams] =
    useSearchParams();

  const requestedTab =
    searchParams.get("tab");

  const appointmentId =
    searchParams.get(
      "appointmentId"
    ) || "";

  const initialTab =
    requestedTab === "session-notes" &&
    appointmentId
      ? "session-notes"
      : "overview";

  const [activeTab, setActiveTab] =
    useState(initialTab);
    useEffect(() => {
  const nextTab =
    requestedTab === "session-notes" &&
    appointmentId
      ? "session-notes"
      : "overview";

  setActiveTab(nextTab);
}, [
  patientId,
  requestedTab,
  appointmentId,
]);

  const [patient, setPatient] =
    useState(null);

  const [appointments, setAppointments] =
    useState([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setIsLoading(true);
        setLoadError("");

        const [
          patientResult,
          appointmentsResult,
        ] = await Promise.all([
          getPatientById(patientId),
          getPatientAppointments(
            patientId
          ),
        ]);

        if (!isMounted) {
          return;
        }

        setPatient(
          patientResult.patient ||
            null
        );

        const allAppointments =
          Array.isArray(
            appointmentsResult.appointments
          )
            ? appointmentsResult.appointments
            : [];

        setAppointments(
          allAppointments.filter(
            (appointment) =>
              String(
                appointment.patientId
              ) ===
              String(patientId)
          )
        );
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setLoadError(
          error.message ||
            "Could not load the patient profile."
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [patientId]);

  if (isLoading) {
    return (
      <Layout>
        <div className="patient-profile-page">
          <section className="profile-not-found">
            <UserRound size={40} />

            <h1>
              Loading patient...
            </h1>

            <p>
              Fetching the patient record from PostgreSQL.
            </p>
          </section>
        </div>
      </Layout>
    );
  }

  if (loadError) {
    return (
      <Layout>
        <div className="patient-profile-page">
          <button
            type="button"
            className="profile-back-button"
            onClick={() =>
              navigate("/patients")
            }
          >
            <ArrowLeft size={17} />

            Back to Patients
          </button>

          <section className="profile-not-found">
            <UserRound size={40} />

            <h1>
              Could not load patient
            </h1>

            <p>
              {loadError}
            </p>
          </section>
        </div>
      </Layout>
    );
  }

  if (!patient) {
    return (
      <Layout>
        <div className="patient-profile-page">
          <button
            type="button"
            className="profile-back-button"
            onClick={() =>
              navigate("/patients")
            }
          >
            <ArrowLeft size={17} />

            Back to Patients
          </button>

          <section className="profile-not-found">
            <UserRound size={40} />

            <h1>
              Patient not found
            </h1>

            <p>
              This patient record does
              not exist.
            </p>
          </section>
        </div>
      </Layout>
    );
  }

  function getInitials(name) {
    return name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function handleTabChange(tabId) {
  setActiveTab(tabId);

  if (
    tabId === "session-notes" &&
    appointmentId
  ) {
    navigate(
      `/patients/${patientId}?tab=session-notes&appointmentId=${appointmentId}`,
      {
        replace: true,
      }
    );

    return;
  }

  navigate(
    `/patients/${patientId}`,
    {
      replace: true,
    }
  );
}

  return (
    <Layout>
      <div className="patient-profile-page">
        <button
          type="button"
          className="profile-back-button"
          onClick={() =>
            navigate("/patients")
          }
        >
          <ArrowLeft size={17} />

          Back to Patients
        </button>

        <section className="profile-hero">
          <div className="profile-avatar">
            {getInitials(
              patient.fullName
            )}
          </div>

          <div className="profile-main-info">
            <span>
              Patient record
            </span>

            <h1>
              {patient.fullName}
            </h1>

            <p>
              Clinical and administrative
              information in one place.
            </p>
          </div>

          <span className="profile-status">
            Active
          </span>
        </section>

        <PatientTabs
          activeTab={activeTab}
          onChange={handleTabChange}
        />

        {activeTab === "assessment" && (
          <AssessmentTab
            patientId={patientId}
          />
        )}

        {activeTab === "treatment-plan" && (
          <TreatmentPlanTab
            patientId={patientId}
          />
        )}

        {activeTab === "goals" && (
          <GoalsTab
            patientId={patientId}
          />
        )}

        {activeTab === "session-notes" && (
          <SessionNotesTab
            patientId={patientId}
            appointmentId={appointmentId}
          />
        )}

        {activeTab === "progress" && (
          <ProgressTab
            patientId={patientId}
          />
        )}

        {activeTab === "appointments" && (
          <AppointmentsTab
            patientId={patientId}
          />
        )}

        {activeTab === "payments" && (
          <PaymentsTab
            patientId={patientId}
          />
        )}

        {activeTab === "documents" && (
          <DocumentsTab
            patientId={patientId}
          />
        )}

        {activeTab === "overview" && (
  <OverviewTab
    patient={patient}
    patientId={patientId}
    appointments={appointments}
    onTabChange={handleTabChange}
  />
)}
      </div>
    </Layout>
  );
}

export default PatientProfile;