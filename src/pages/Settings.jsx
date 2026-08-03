import {
  Bell,
  Building2,
  CalendarClock,
  Check,
  Monitor,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import Layout from "../components/Layout";

import {
  Button,
  Card,
  Input,
  PageHeader,
} from "../components/ui";

import {
  getSettings,
  resetSettings,
  saveSettings,
} from "../api/settingsApi";
import "../styles/settings.css";
import { useSettings } from "../context/SettingsContext";

function mapBackendSettings(settings) {
  return {
    clinic: {
      clinicName:
        settings.clinicName || "",
      clinicEmail: "",
      clinicPhone:
        settings.clinicPhone || "",
      website: "",
      clinicAddress:
        settings.clinicAddress || "",
    },

    therapist: {
      fullName:
        settings.therapistName || "",
      jobTitle:
        settings.therapistJobTitle || "",
      email: "",
      phone: "",
      licenseNumber: "",
    },

    appointments: {
      defaultStatus: "Scheduled",
      defaultTherapyType:
        settings.defaultTherapyType ||
        "Articulation Therapy",
      preventDoubleBooking:
        Boolean(
          settings.preventDoubleBooking
        ),
      allowPastAppointments:
        Boolean(
          settings.allowPastAppointments
        ),
    },

    notifications: {
      appointmentReminders:
        Boolean(
          settings.appointmentReminders
        ),
      paymentReminders:
        Boolean(
          settings.paymentReminders
        ),
      sessionNoteReminders:
        Boolean(
          settings.sessionNoteReminders
        ),
      browserNotifications: false,
    },

    appearance: {
      theme:
        settings.theme || "light",
      compactMode:
        Boolean(
          settings.compactMode
        ),
      reduceMotion:
        Boolean(
          settings.reduceMotion
        ),
    },

    security: {
      autoLogoutMinutes:
        Number(
          settings.autoLogoutMinutes
        ) || 30,
      requirePasswordOnSensitiveActions:
        true,
    },
  };
}
function Settings() {
  const { refreshSettings } =
  useSettings();
  const [settings, setSettings] =
  useState(null);

const [isLoading, setIsLoading] =
  useState(true);

  const [activeSection, setActiveSection] =
    useState("clinic");

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {
  async function loadSettings() {
    try {
      setIsLoading(true);

      const result =
        await getSettings();

      const mappedSettings =
  mapBackendSettings(
    result.settings
  );

setSettings(
  mappedSettings
);

applyAppearance(
  mappedSettings.appearance
);
    } catch (error) {
      setError(
        error.message ||
          "Could not load settings."
      );
    } finally {
      setIsLoading(false);
    }
  }

  loadSettings();
}, []);

  function updateSection(
    section,
    field,
    value
  ) {
    setSettings((current) => ({
      ...current,

      [section]: {
        ...current[section],
        [field]: value,
      },
    }));

    setMessage("");
    setError("");
  }

  function applyAppearance(
    appearance
  ) {
    const root =
      document.documentElement;

    if (
      appearance.theme === "dark"
    ) {
      root.dataset.theme =
        "dark";
    } else {
      delete root.dataset.theme;
    }

    root.dataset.compact =
      appearance.compactMode
        ? "true"
        : "false";

    root.dataset.reduceMotion =
      appearance.reduceMotion
        ? "true"
        : "false";
  }

  function validateSettings() {
    if (
      !settings.clinic.clinicName.trim()
    ) {
      return "Please enter the clinic name.";
    }

    if (
      !settings.therapist.fullName.trim()
    ) {
      return "Please enter the therapist name.";
    }

    if (
      Number(
        settings.security.autoLogoutMinutes
      ) < 5
    ) {
      return "Automatic logout must be at least 5 minutes.";
    }

    return "";
  }

  async function handleSave() {
  const validationError =
    validateSettings();

  if (validationError) {
    setError(validationError);
    return;
  }

  try {
    const payload = {
      clinicName:
        settings.clinic.clinicName,

      clinicPhone:
        settings.clinic.clinicPhone,

      clinicAddress:
        settings.clinic.clinicAddress,

      therapistName:
        settings.therapist.fullName,

      therapistJobTitle:
        settings.therapist.jobTitle,

      defaultTherapyType:
        settings.appointments.defaultTherapyType,

      preventDoubleBooking:
        settings.appointments.preventDoubleBooking,

      allowPastAppointments:
        settings.appointments.allowPastAppointments,

      appointmentReminders:
        settings.notifications.appointmentReminders,

      paymentReminders:
        settings.notifications.paymentReminders,

      sessionNoteReminders:
        settings.notifications.sessionNoteReminders,

      theme:
        settings.appearance.theme,

      compactMode:
        settings.appearance.compactMode,

      reduceMotion:
        settings.appearance.reduceMotion,

      autoLogoutMinutes:
        settings.security.autoLogoutMinutes,
    };

    const result =
      await saveSettings(payload);

    const mapped =
      mapBackendSettings(
        result.settings
      );

   setSettings(mapped);

applyAppearance(
  mapped.appearance
);

await refreshSettings();

setMessage(
  "Settings saved successfully."
);

    setError("");

  } catch (error) {

    setError(
      error.message ||
      "Could not save settings."
    );
  }
}

 async function handleReset() {

  const confirmed =
    window.confirm(
      "Reset all settings to their defaults?"
    );

  if (!confirmed) {
    return;
  }

  try {

    const result =
      await resetSettings();

    const mapped =
      mapBackendSettings(
        result.settings
      );

   setSettings(mapped);

applyAppearance(
  mapped.appearance
);

await refreshSettings();

setMessage(
  "Settings reset successfully."
);

    setError("");

  } catch (error) {

    setError(
      error.message ||
      "Could not reset settings."
    );
  }
}

  const sections = [
    {
      id: "clinic",
      label: "Clinic",
      description:
        "Clinic identity and contact details",
      icon:
        <Building2 size={18} />,
    },
    {
      id: "therapist",
      label: "Therapist",
      description:
        "Professional account details",
      icon:
        <UserRound size={18} />,
    },
    {
      id: "appointments",
      label: "Appointments",
      description:
        "Default scheduling preferences",
      icon:
        <CalendarClock size={18} />,
    },
    {
      id: "notifications",
      label: "Notifications",
      description:
        "Alerts and reminders",
      icon:
        <Bell size={18} />,
    },
    {
      id: "appearance",
      label: "Appearance",
      description:
        "Theme, spacing, and motion",
      icon:
        <Monitor size={18} />,
    },
    {
      id: "security",
      label: "Security",
      description:
        "Session and protection settings",
      icon:
        <ShieldCheck size={18} />,
    },
  ];

if (
  isLoading ||
  !settings
) {
  return (
    <Layout>
      <div className="settings-page">
        <Card>
          Loading settings...
        </Card>
      </div>
    </Layout>
  );
}

  return (
    <Layout>
      <div className="settings-page">
        <PageHeader
          eyebrow="Workspace preferences"
          title="Settings"
          description="Configure the clinic, therapist profile, scheduling behavior, notifications, appearance, and security."
          actions={
            <>
              <Button
                variant="secondary"
                icon={
                  <RotateCcw size={17} />
                }
                onClick={
                  handleReset
                }
              >
                Reset
              </Button>

              <Button
                variant="primary"
                icon={
                  <Save size={17} />
                }
                onClick={
                  handleSave
                }
              >
                Save Settings
              </Button>
            </>
          }
        />

        <section className="settings-layout">
          <Card
            variant="glass"
            className="settings-navigation"
          >
            <div className="settings-navigation-heading">
              <span>
                Categories
              </span>

              <h2>
                Workspace setup
              </h2>
            </div>

            <nav>
              {sections.map(
                (section) => (
                  <button
                    key={section.id}
                    type="button"
                    className={
                      activeSection ===
                      section.id
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      setActiveSection(
                        section.id
                      )
                    }
                  >
                    <div>
                      {section.icon}
                    </div>

                    <span>
                      <strong>
                        {section.label}
                      </strong>

                      <small>
                        {
                          section.description
                        }
                      </small>
                    </span>
                  </button>
                )
              )}
            </nav>
          </Card>

          <section className="settings-content">
            {activeSection ===
              "clinic" && (
              <Card className="settings-section-card">
                <div className="settings-section-heading">
                  <Building2
                    size={21}
                  />

                  <div>
                    <span>
                      Clinic profile
                    </span>

                    <h2>
                      Clinic Information
                    </h2>

                    <p>
                      These details will later
                      appear on invoices, reports,
                      documents, and printed
                      clinic records.
                    </p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <Input
                    label="Clinic name"
                    value={
                      settings.clinic
                        .clinicName
                    }
                    onChange={(event) =>
                      updateSection(
                        "clinic",
                        "clinicName",
                        event.target.value
                      )
                    }
                    placeholder="SpeechCare Clinic"
                    required
                  />

                  <Input
                    label="Clinic email"
                    type="email"
                    value={
                      settings.clinic
                        .clinicEmail
                    }
                    onChange={(event) =>
                      updateSection(
                        "clinic",
                        "clinicEmail",
                        event.target.value
                      )
                    }
                    placeholder="clinic@example.com"
                  />

                  <Input
                    label="Clinic phone"
                    value={
                      settings.clinic
                        .clinicPhone
                    }
                    onChange={(event) =>
                      updateSection(
                        "clinic",
                        "clinicPhone",
                        event.target.value
                      )
                    }
                    placeholder="+961..."
                  />

                  <Input
                    label="Website"
                    value={
                      settings.clinic
                        .website
                    }
                    onChange={(event) =>
                      updateSection(
                        "clinic",
                        "website",
                        event.target.value
                      )
                    }
                    placeholder="www.speechcare.com"
                  />

                  <label className="ui-field settings-form-wide">
                    <span className="ui-field-label">
                      Clinic address
                    </span>

                    <textarea
                      rows="4"
                      className="ui-input settings-textarea"
                      value={
                        settings.clinic
                          .clinicAddress
                      }
                      onChange={(event) =>
                        updateSection(
                          "clinic",
                          "clinicAddress",
                          event.target.value
                        )
                      }
                      placeholder="Street, city, region, country"
                    />
                  </label>
                </div>
              </Card>
            )}

            {activeSection ===
              "therapist" && (
              <Card className="settings-section-card">
                <div className="settings-section-heading">
                  <UserRound
                    size={21}
                  />

                  <div>
                    <span>
                      Professional identity
                    </span>

                    <h2>
                      Therapist Profile
                    </h2>

                    <p>
                      Manage the therapist name,
                      title, credentials, and
                      professional contact
                      information.
                    </p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <Input
                    label="Full name"
                    value={
                      settings.therapist
                        .fullName
                    }
                    onChange={(event) =>
                      updateSection(
                        "therapist",
                        "fullName",
                        event.target.value
                      )
                    }
                    required
                  />

                  <Input
                    label="Job title"
                    value={
                      settings.therapist
                        .jobTitle
                    }
                    onChange={(event) =>
                      updateSection(
                        "therapist",
                        "jobTitle",
                        event.target.value
                      )
                    }
                    placeholder="Speech Therapist"
                  />

                  <Input
                    label="Email"
                    type="email"
                    value={
                      settings.therapist
                        .email
                    }
                    onChange={(event) =>
                      updateSection(
                        "therapist",
                        "email",
                        event.target.value
                      )
                    }
                    placeholder="therapist@example.com"
                  />

                  <Input
                    label="Phone"
                    value={
                      settings.therapist
                        .phone
                    }
                    onChange={(event) =>
                      updateSection(
                        "therapist",
                        "phone",
                        event.target.value
                      )
                    }
                    placeholder="+961..."
                  />

                  <Input
                    label="License number"
                    value={
                      settings.therapist
                        .licenseNumber
                    }
                    onChange={(event) =>
                      updateSection(
                        "therapist",
                        "licenseNumber",
                        event.target.value
                      )
                    }
                    placeholder="Professional license or registration"
                  />
                </div>
              </Card>
            )}

            {activeSection ===
              "appointments" && (
              <Card className="settings-section-card">
                <div className="settings-section-heading">
                  <CalendarClock
                    size={21}
                  />

                  <div>
                    <span>
                      Scheduling
                    </span>

                    <h2>
                      Appointment Preferences
                    </h2>

                    <p>
                      Set sensible defaults while
                      keeping appointment creation
                      simple and flexible.
                    </p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <label className="ui-field">
                    <span className="ui-field-label">
                      Default status
                    </span>

                    <select
                      className="ui-input"
                      value={
                        settings.appointments
                          .defaultStatus
                      }
                      onChange={(event) =>
                        updateSection(
                          "appointments",
                          "defaultStatus",
                          event.target.value
                        )
                      }
                    >
                      <option value="Scheduled">
                        Scheduled
                      </option>

                      <option value="Completed">
                        Completed
                      </option>
                    </select>
                  </label>

                  <label className="ui-field">
                    <span className="ui-field-label">
                      Default therapy type
                    </span>

                    <select
                      className="ui-input"
                      value={
                        settings.appointments
                          .defaultTherapyType
                      }
                      onChange={(event) =>
                        updateSection(
                          "appointments",
                          "defaultTherapyType",
                          event.target.value
                        )
                      }
                    >
                      <option value="Articulation Therapy">
                        Articulation Therapy
                      </option>

                      <option value="Language Therapy">
                        Language Therapy
                      </option>

                      <option value="Fluency Therapy">
                        Fluency Therapy
                      </option>

                      <option value="Voice Therapy">
                        Voice Therapy
                      </option>

                      <option value="Assessment">
                        Assessment
                      </option>

                      <option value="Parent Consultation">
                        Parent Consultation
                      </option>
                    </select>
                  </label>
                </div>

                <div className="settings-toggle-list">
                  <label>
                    <span>
                      <strong>
                        Prevent double-booking
                      </strong>

                      <small>
                        Reject another appointment
                        using the same date and
                        exact time.
                      </small>
                    </span>

                    <input
                      type="checkbox"
                      checked={
                        settings.appointments
                          .preventDoubleBooking
                      }
                      onChange={(event) =>
                        updateSection(
                          "appointments",
                          "preventDoubleBooking",
                          event.target.checked
                        )
                      }
                    />

                    <i />
                  </label>

                  <label>
                    <span>
                      <strong>
                        Allow past appointments
                      </strong>

                      <small>
                        Permit appointment records
                        with dates before today.
                      </small>
                    </span>

                    <input
                      type="checkbox"
                      checked={
                        settings.appointments
                          .allowPastAppointments
                      }
                      onChange={(event) =>
                        updateSection(
                          "appointments",
                          "allowPastAppointments",
                          event.target.checked
                        )
                      }
                    />

                    <i />
                  </label>
                </div>
              </Card>
            )}

            {activeSection ===
              "notifications" && (
              <Card className="settings-section-card">
                <div className="settings-section-heading">
                  <Bell size={21} />

                  <div>
                    <span>
                      Alerts
                    </span>

                    <h2>
                      Notification Preferences
                    </h2>

                    <p>
                      Choose which reminders
                      should appear in the
                      SpeechCare notification
                      center.
                    </p>
                  </div>
                </div>

                <div className="settings-toggle-list">
                  <SettingsToggle
                    title="Appointment reminders"
                    description="Show upcoming scheduled visits."
                    checked={
                      settings.notifications
                        .appointmentReminders
                    }
                    onChange={(value) =>
                      updateSection(
                        "notifications",
                        "appointmentReminders",
                        value
                      )
                    }
                  />

                  <SettingsToggle
                    title="Payment reminders"
                    description="Show invoices with outstanding balances."
                    checked={
                      settings.notifications
                        .paymentReminders
                    }
                    onChange={(value) =>
                      updateSection(
                        "notifications",
                        "paymentReminders",
                        value
                      )
                    }
                  />

                  <SettingsToggle
                    title="Session note reminders"
                    description="Show reminders for unfinished clinical notes."
                    checked={
                      settings.notifications
                        .sessionNoteReminders
                    }
                    onChange={(value) =>
                      updateSection(
                        "notifications",
                        "sessionNoteReminders",
                        value
                      )
                    }
                  />

                  <SettingsToggle
                    title="Browser notifications"
                    description="Allow browser-level alerts when supported."
                    checked={
                      settings.notifications
                        .browserNotifications
                    }
                    onChange={(value) =>
                      updateSection(
                        "notifications",
                        "browserNotifications",
                        value
                      )
                    }
                  />
                </div>
              </Card>
            )}

            {activeSection ===
              "appearance" && (
              <Card className="settings-section-card">
                <div className="settings-section-heading">
                  <Monitor size={21} />

                  <div>
                    <span>
                      Personalization
                    </span>

                    <h2>
                      Appearance
                    </h2>

                    <p>
                      Adjust the visual experience
                      for comfort and accessibility.
                    </p>
                  </div>
                </div>

                <div className="settings-theme-options">
                  <button
                    type="button"
                    className={
                      settings.appearance
                        .theme === "light"
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      updateSection(
                        "appearance",
                        "theme",
                        "light"
                      )
                    }
                  >
                    <div className="settings-theme-preview light">
                      <span />
                      <span />
                      <span />
                    </div>

                    <strong>
                      Light
                    </strong>

                    <small>
                      Bright and calm
                    </small>

                    {settings.appearance
                      .theme ===
                      "light" && (
                      <Check size={16} />
                    )}
                  </button>

                  <button
                    type="button"
                    className={
                      settings.appearance
                        .theme === "dark"
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      updateSection(
                        "appearance",
                        "theme",
                        "dark"
                      )
                    }
                  >
                    <div className="settings-theme-preview dark">
                      <span />
                      <span />
                      <span />
                    </div>

                    <strong>
                      Dark
                    </strong>

                    <small>
                      Lower-light workspace
                    </small>

                    {settings.appearance
                      .theme ===
                      "dark" && (
                      <Check size={16} />
                    )}
                  </button>
                </div>

                <div className="settings-toggle-list">
                  <SettingsToggle
                    title="Compact mode"
                    description="Reduce spacing to display more information."
                    checked={
                      settings.appearance
                        .compactMode
                    }
                    onChange={(value) =>
                      updateSection(
                        "appearance",
                        "compactMode",
                        value
                      )
                    }
                  />

                  <SettingsToggle
                    title="Reduce motion"
                    description="Limit animations and transitions."
                    checked={
                      settings.appearance
                        .reduceMotion
                    }
                    onChange={(value) =>
                      updateSection(
                        "appearance",
                        "reduceMotion",
                        value
                      )
                    }
                  />
                </div>
              </Card>
            )}

            {activeSection ===
              "security" && (
              <Card className="settings-section-card">
                <div className="settings-section-heading">
                  <ShieldCheck
                    size={21}
                  />

                  <div>
                    <span>
                      Protection
                    </span>

                    <h2>
                      Security
                    </h2>

                    <p>
                      Configure basic local
                      security preferences. These
                      will later connect to real
                      authentication in the
                      backend.
                    </p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <Input
                    label="Automatic logout"
                    type="number"
                    min="5"
                    value={
                      settings.security
                        .autoLogoutMinutes
                    }
                    onChange={(event) =>
                      updateSection(
                        "security",
                        "autoLogoutMinutes",
                        Number(
                          event.target.value
                        ) || 5
                      )
                    }
                  />
                </div>

                <div className="settings-toggle-list">
                  <SettingsToggle
                    title="Confirm sensitive actions"
                    description="Require confirmation before deleting or changing important records."
                    checked={
                      settings.security
                        .requirePasswordOnSensitiveActions
                    }
                    onChange={(value) =>
                      updateSection(
                        "security",
                        "requirePasswordOnSensitiveActions",
                        value
                      )
                    }
                  />
                </div>

                <div className="settings-security-note">
                  <ShieldCheck
                    size={19}
                  />

                  <p>
                    Password verification,
                    account permissions, encrypted
                    sessions, and true automatic
                    logout will be implemented
                    with the backend authentication
                    system.
                  </p>
                </div>
              </Card>
            )}

            {error && (
              <div className="settings-message error">
                {error}
              </div>
            )}

            {message && (
              <div className="settings-message success">
                <Check size={17} />
                {message}
              </div>
            )}
          </section>
        </section>
      </div>
    </Layout>
  );
}

function SettingsToggle({
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <label>
      <span>
        <strong>
          {title}
        </strong>

        <small>
          {description}
        </small>
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) =>
          onChange(
            event.target.checked
          )
        }
      />

      <i />
    </label>
  );
}

export default Settings;