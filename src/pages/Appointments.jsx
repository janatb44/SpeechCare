import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Plus,
  Search,
  Pencil,
  Stethoscope,
  Trash2,
  XCircle,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import Layout from "../components/Layout";

import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  PageHeader,
  StatusDot,
} from "../components/ui";

import {
  createAppointment,
  deleteAppointment,
  getAppointments,
  updateAppointment,
} from "../api/appointmentApi";

import {
  getPatients,
} from "../api/patientApi";
import ClinicCalendar from "../components/calendar/ClinicCalendar";

const APPOINTMENT_STATUSES = [
  "Scheduled",
  "Completed",
  "Cancelled",
  "No Show",
];

const THERAPY_TYPES = [
  "Articulation Therapy",
  "Language Therapy",
  "Fluency Therapy",
  "Voice Therapy",
  "Assessment",
  "Parent Consultation",
];

const EMPTY_FORM = {
  patientId: "",
  appointmentDate: "",
  appointmentTime: "",
  therapyType: THERAPY_TYPES[0],
  note: "",
};

function Appointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] =
    useState([]);

  const [patients, setPatients] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [activeView, setActiveView] =
    useState("calendar");

  const [showForm, setShowForm] =
    useState(false);

  const [
    editingAppointmentId,
    setEditingAppointmentId,
  ] = useState("");

  const [error, setError] =
    useState("");

  const [formData, setFormData] =
    useState(EMPTY_FORM);

  const [isLoading, setIsLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState("");

  async function loadAppointments() {
    const result =
      await getAppointments();

    setAppointments(
      Array.isArray(
        result.appointments
      )
        ? result.appointments
        : []
    );
  }

  async function loadPatients() {
    const result =
      await getPatients();

    setPatients(
      Array.isArray(
        result.patients
      )
        ? result.patients
        : []
    );
  }

  useEffect(() => {
    let isMounted = true;

    async function loadPage() {
      try {
        setIsLoading(true);
        setLoadError("");

        await Promise.all([
          loadAppointments(),
          loadPatients(),
        ]);
      } catch (loadPageError) {
        if (isMounted) {
          setLoadError(
            loadPageError.message ||
              "Could not load appointments."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      isMounted = false;
    };
  }, []);

  const appointmentsWithPatients =
    useMemo(() => {
      return appointments.map(
        (appointment) => {
          
          const patient =
            patients.find(
              (item) =>
                String(item.id) ===
                String(
                  appointment.patientId
                )
            );

          return {
            ...appointment,
            patientName:
              patient?.fullName ||
              appointment.patientName ||
              "Unknown Patient",
          };
        }
      );
    }, [
      appointments,
      patients,
    ]);

  const filteredAppointments =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      return appointmentsWithPatients
        .filter((appointment) => {
          const matchesSearch =
            !search ||
            appointment.patientName
              .toLowerCase()
              .includes(search) ||
            appointment.therapyType
              ?.toLowerCase()
              .includes(search);

          const matchesStatus =
            statusFilter === "All" ||
            appointment.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        })
        .sort((first, second) => {
          const firstDate =
            new Date(
              `${first.appointmentDate}T${first.appointmentTime || "00:00"}`
            );

          const secondDate =
            new Date(
              `${second.appointmentDate}T${second.appointmentTime || "00:00"}`
            );

          return firstDate - secondDate;
        });
    }, [
      appointmentsWithPatients,
      searchTerm,
      statusFilter,
    ]);

  function handleChange(event) {
    const { name, value } =
      event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  function resetForm() {
    setFormData(EMPTY_FORM);
    setEditingAppointmentId("");
    setError("");
  }

  function openForm(
    selectedDate = ""
  ) {
    setEditingAppointmentId("");

    setFormData({
      ...EMPTY_FORM,
      appointmentDate:
        selectedDate,
    });

    setError("");
    setShowForm(true);
  }

  function openEditForm(
    appointment
  ) {
    setEditingAppointmentId(
      String(appointment.id)
    );

    setFormData({
      patientId:
        String(appointment.patientId),
      appointmentDate:
        String(
          appointment.appointmentDate ||
            ""
        ).slice(0, 10),
      appointmentTime:
        String(
          appointment.appointmentTime ||
            ""
        ).slice(0, 5),
      therapyType:
        appointment.therapyType ||
        THERAPY_TYPES[0],
      note:
        appointment.note || "",
    });

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    resetForm();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.patientId) {
      setError(
        "Please select a patient."
      );
      return;
    }

    if (!formData.appointmentDate) {
      setError(
        "Please select the appointment date."
      );
      return;
    }

    if (!formData.appointmentTime) {
      setError(
        "Please select the appointment time."
      );
      return;
    }

    const conflictingAppointment =
      appointments.find(
        (appointment) =>
          appointment.appointmentDate ===
            formData.appointmentDate &&
          String(
            appointment.appointmentTime
          ).slice(0, 5) ===
            formData.appointmentTime &&
          appointment.status !==
            "Cancelled" &&
          String(appointment.id) !==
            String(
              editingAppointmentId
            )
      );

    if (conflictingAppointment) {
      setError(
        `This time is already booked for ${
          conflictingAppointment.patientName ||
          "another patient"
        }. Please select another time.`
      );

      return;
    }

    try {
      setError("");

      const appointmentData = {
        patientId:
          formData.patientId,
        appointmentDate:
          formData.appointmentDate,
        appointmentTime:
          formData.appointmentTime,
        therapyType:
          formData.therapyType,
        note:
          formData.note.trim(),
      };

      if (editingAppointmentId) {
        const currentAppointment =
          appointments.find(
            (appointment) =>
              String(appointment.id) ===
              String(
                editingAppointmentId
              )
          );

        await updateAppointment(
          editingAppointmentId,
          {
            ...appointmentData,
            status:
              currentAppointment?.status ||
              "Scheduled",
          }
        );
      } else {
        await createAppointment({
          ...appointmentData,
          status: "Scheduled",
        });
      }

      closeForm();
      await loadAppointments();
    } catch (createError) {
      setError(
        createError.message ||
          editingAppointmentId
            ? "Could not update the appointment."
            : "Could not create the appointment."
      );
    }
  }

  async function removeAppointment(
    appointmentId
  ) {
    const confirmed =
      window.confirm(
        "Delete this appointment?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteAppointment(
        appointmentId
      );

      await loadAppointments();
    } catch (deleteError) {
      window.alert(
        deleteError.message ||
          "Could not delete the appointment."
      );
    }
  }

  async function changeStatus(
    appointmentId,
    newStatus
  ) {
    try {
      await updateAppointment(
        appointmentId,
        {
          status: newStatus,
        }
      );

      await loadAppointments();
    } catch (updateError) {
      window.alert(
        updateError.message ||
          "Could not update the appointment."
      );
    }
  }

  function openSessionNote(
    appointment
  ) {
    if (
      appointment.status === "Cancelled" ||
      appointment.status === "No Show"
    ) {
      return;
    }

    const query =
      new URLSearchParams({
        tab: "session-notes",
        appointmentId:
          String(appointment.id),
      });

    navigate(
      `/patients/${appointment.patientId}?${query.toString()}`
    );
  }

  function openPatient(
    appointment
  ) {
    navigate(
      `/patients/${appointment.patientId}`
    );
  }

  async function deleteFromCalendar(
    appointmentId
  ) {
    const confirmed =
      window.confirm(
        "Delete this appointment?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteAppointment(
        appointmentId
      );

      await loadAppointments();
    } catch (deleteError) {
      window.alert(
        deleteError.message ||
          "Could not delete the appointment."
      );
    }
  }

  function getInitials(name) {
    if (!name) {
      return "PT";
    }

    return name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function formatDate(dateValue) {
    if (!dateValue) {
      return "No date";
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

  function formatTime(timeValue) {
    if (!timeValue) {
      return "No time";
    }

    const [hours, minutes] =
      timeValue.split(":");

    const date = new Date();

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

  function getBadgeVariant(status) {
    if (status === "Completed") {
      return "success";
    }

    if (status === "Cancelled") {
      return "danger";
    }

    if (status === "No Show") {
      return "warning";
    }

    return "primary";
  }

  function getDotColor(status) {
    if (status === "Completed") {
      return "success";
    }

    if (status === "Cancelled") {
      return "danger";
    }

    if (status === "No Show") {
      return "warning";
    }

    return "primary";
  }

  return (
    <Layout>
      <div className="appointments-page">
        <PageHeader
          eyebrow="Clinic schedule"
          title="Appointments"
          description="Create, filter, and manage patient visits from one organized schedule."
          actions={
            <Button
              variant="primary"
              icon={<Plus size={17} />}
              onClick={openForm}
            >
              New Appointment
            </Button>
          }
        />

        {isLoading && (
          <Card
            variant="soft"
            padding="large"
            className="appointments-empty"
          >
            <CalendarDays size={40} />

            <h2>
              Loading appointments...
            </h2>

            <p>
              Fetching the clinic schedule from PostgreSQL.
            </p>
          </Card>
        )}

        {loadError && (
          <Card
            variant="soft"
            padding="large"
            className="appointments-empty"
          >
            <CalendarDays size={40} />

            <h2>
              Could not load appointments
            </h2>

            <p>
              {loadError}
            </p>
          </Card>
        )}

        {!isLoading && !loadError && (
        <Card
          variant="glass"
          padding="small"
          className="appointments-view-switcher"
        >
          <button
            type="button"
            className={
              activeView === "calendar"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveView("calendar")
            }
          >
            <CalendarDays size={16} />
            Calendar
          </button>

          <button
            type="button"
            className={
              activeView === "list"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveView("list")
            }
          >
            <FileText size={16} />
            List
          </button>
        </Card>
        )}

        {!isLoading && !loadError &&
          activeView === "list" && (
          <Card
            variant="glass"
            padding="small"
            className="appointments-toolbar"
          >
            <Input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search patient or therapy type..."
              icon={<Search size={18} />}
            />

            <label className="ui-field">
              <span className="ui-field-label">
                Status
              </span>

              <select
                className="ui-input"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All statuses
                </option>

                {APPOINTMENT_STATUSES.map(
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
          </Card>
        )}

        {!isLoading &&
        !loadError &&
        (activeView === "calendar" ? (
          <ClinicCalendar
            appointments={
              appointmentsWithPatients
            }
            onCreateAppointment={
              openForm
            }
            onChangeStatus={
              changeStatus
            }
            onDeleteAppointment={
              deleteFromCalendar
            }
            onOpenPatient={
              openPatient
            }
            onOpenSession={
              openSessionNote
            }
            onSwitchToList={() =>
              setActiveView("list")
            }
          />
        ) : filteredAppointments.length === 0 ? (
          <Card
            variant="soft"
            padding="large"
            className="appointments-empty"
          >
            <CalendarDays size={40} />

            <h2>
              {searchTerm ||
              statusFilter !== "All"
                ? "No matching appointments"
                : "No appointments yet"}
            </h2>

            <p>
              {searchTerm ||
              statusFilter !== "All"
                ? "Try another search term or status filter."
                : "Create the first appointment to begin building the clinic schedule."}
            </p>

            {!searchTerm &&
              statusFilter === "All" && (
              <Button
                variant="primary"
                icon={<Plus size={17} />}
                onClick={openForm}
              >
                New Appointment
              </Button>
            )}
          </Card>
        ) : (
          <section className="appointments-list">
            {filteredAppointments.map(
              (appointment) => (
                <Card
                  key={appointment.id}
                  interactive
                  padding="none"
                  className="appointment-card"
                >
                  <div className="appointment-card-main">
                    <div className="appointment-avatar">
                      {getInitials(
                        appointment.patientName
                      )}
                    </div>

                    <div className="appointment-patient">
                      <span>
                        Patient
                      </span>

                      <strong>
                        {
                          appointment.patientName
                        }
                      </strong>

                      <small>
                        {
                          appointment.therapyType
                        }
                      </small>
                    </div>

                    <div className="appointment-detail">
                      <CalendarDays
                        size={17}
                      />

                      <span>
                        <small>
                          Date
                        </small>

                        <strong>
                          {formatDate(
                            appointment.appointmentDate
                          )}
                        </strong>
                      </span>
                    </div>

                    <div className="appointment-detail">
                      <Clock3 size={17} />

                      <span>
                        <small>
                          Time
                        </small>

                        <strong>
                          {formatTime(
                            appointment.appointmentTime
                          )}
                        </strong>
                      </span>
                    </div>

                    <div className="appointment-status-area">
                      <Badge
                        variant={getBadgeVariant(
                          appointment.status
                        )}
                        size="small"
                      >
                        <StatusDot
                          color={getDotColor(
                            appointment.status
                          )}
                        />

                        {appointment.status}
                      </Badge>

                      <select
                        className="ui-input appointment-status-control"
                        value={
                          appointment.status
                        }
                        onChange={(event) =>
                          changeStatus(
                            appointment.id,
                            event.target.value
                          )
                        }
                      >
                        {APPOINTMENT_STATUSES.map(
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
                    </div>

                    <Button
                      variant="ghost"
                      size="small"
                      aria-label={`Edit ${appointment.patientName}`}
                      onClick={() =>
                        openEditForm(
                          appointment
                        )
                      }
                    >
                      <Pencil size={16} />
                    </Button>

                    <Button
                      variant="ghost"
                      size="small"
                      aria-label="Delete appointment"
                      className="appointment-delete-button"
                      onClick={() =>
                        removeAppointment(
                          appointment.id
                        )
                      }
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>

                  <div className="appointment-card-footer">
                    <span>
                      {appointment.note ||
                        "No note added."}
                    </span>

                    <div className="appointment-footer-actions">
                      {appointment.status ===
                        "Completed" && (
                        <CheckCircle2
                          size={16}
                        />
                      )}

                      {appointment.status ===
                        "Cancelled" && (
                        <XCircle size={16} />
                      )}

                      {appointment.status !==
                        "Cancelled" &&
                        appointment.status !==
                          "No Show" && (
                          <Button
                            variant={
                              appointment.status ===
                              "Completed"
                                ? "secondary"
                                : "primary"
                            }
                            size="small"
                            icon={
                              <Stethoscope
                                size={15}
                              />
                            }
                            onClick={() =>
                              openSessionNote(
                                appointment
                              )
                            }
                          >
                            {appointment.status ===
                            "Completed"
                              ? "Open Session Note"
                              : "Start Session"}
                          </Button>
                        )}
                    </div>
                  </div>
                </Card>
              )
            )}
          </section>
        ))}

        <Modal
          isOpen={showForm}
          title={
            editingAppointmentId
              ? "Edit Appointment"
              : "Create Appointment"
          }
          eyebrow={
            editingAppointmentId
              ? "Update visit"
              : "New visit"
          }
          description={
            editingAppointmentId
              ? "Update the patient, date, time, therapy type, or note."
              : "Add the essential details for the patient visit."
          }
          size="medium"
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
                form="appointment-form"
              >
                {editingAppointmentId
                  ? "Update Appointment"
                  : "Save Appointment"}
              </Button>
            </>
          }
        >
          <form
            id="appointment-form"
            className="appointment-form-grid"
            onSubmit={handleSubmit}
          >
            <label className="appointment-form-wide ui-field">
              <span className="ui-field-label">
                Patient
              </span>

              <select
                name="patientId"
                value={formData.patientId}
                onChange={handleChange}
                className="ui-input"
              >
                <option value="">
                  Select patient
                </option>

                {patients.map(
                  (patient) => (
                    <option
                      key={patient.id}
                      value={patient.id}
                    >
                      {patient.fullName}
                    </option>
                  )
                )}
              </select>
            </label>

            <Input
              label="Date"
              type="date"
              name="appointmentDate"
              value={
                formData.appointmentDate
              }
              onChange={handleChange}
              required
            />

            <Input
              label="Time"
              type="time"
              name="appointmentTime"
              value={
                formData.appointmentTime
              }
              onChange={handleChange}
              required
            />

            <label className="appointment-form-wide ui-field">
              <span className="ui-field-label">
                Therapy type
              </span>

              <select
                name="therapyType"
                value={
                  formData.therapyType
                }
                onChange={handleChange}
                className="ui-input"
              >
                {THERAPY_TYPES.map(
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

            <label className="appointment-form-wide ui-field">
              <span className="ui-field-label">
                Short note
              </span>

              <textarea
                rows="4"
                name="note"
                value={formData.note}
                onChange={handleChange}
                placeholder="Optional note about this visit..."
                className="ui-input appointment-note-input"
              />
            </label>

            {error && (
              <div className="appointment-form-error appointment-form-wide">
                {error}
              </div>
            )}
          </form>
        </Modal>
      </div>
    </Layout>
  );
}

export default Appointments;