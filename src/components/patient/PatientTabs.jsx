const PATIENT_TABS = [
  {
    id: "overview",
    label: "Overview",
  },
  {
    id: "assessment",
    label: "Assessment",
  },
  {
    id: "treatment-plan",
    label: "Treatment Plan",
  },
  {
    id: "goals",
    label: "Goals",
  },
  {
    id: "session-notes",
    label: "Session Notes",
  },
  {
    id: "progress",
    label: "Progress",
  },
  {
    id: "appointments",
    label: "Appointments",
  },
  {
    id: "payments",
    label: "Payments",
  },
  {
    id: "documents",
    label: "Documents",
  },
];

function PatientTabs({
  activeTab,
  onChange,
}) {
  return (
    <nav
      className="patient-tabs"
      aria-label="Patient record sections"
    >
      {PATIENT_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={
            activeTab === tab.id
              ? "patient-tab active"
              : "patient-tab"
          }
          onClick={() =>
            onChange(tab.id)
          }
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

export default PatientTabs;