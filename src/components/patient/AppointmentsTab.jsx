import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Stethoscope,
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

import {
  Badge,
  Button,
  Card,
  StatusDot,
} from "../ui";

import {
  getAppointmentsByPatientId,
  updateAppointment,
} from "../../data/appointmentStorage";

const APPOINTMENT_STATUSES = [
  "Scheduled",
  "Completed",
  "Cancelled",
  "No Show",
];

function AppointmentsTab({
  patientId,
}) {
  const navigate =
    useNavigate();

  const [appointments, setAppointments] =
    useState([]);

  function loadAppointments() {
    const patientAppointments =
      getAppointmentsByPatientId(
        patientId
      );

    setAppointments(
      Array.isArray(
        patientAppointments
      )
        ? patientAppointments
        : []
    );
  }

  useEffect(() => {
    loadAppointments();

    function handleUpdate() {
      loadAppointments();
    }

    window.addEventListener(
      "speechcare-appointments-updated",
      handleUpdate
    );

    return () => {
      window.removeEventListener(
        "speechcare-appointments-updated",
        handleUpdate
      );
    };
  }, [patientId]);

  const sortedAppointments =
    useMemo(() => {
      return [...appointments].sort(
        (first, second) => {
          const firstDate =
            new Date(
              `${first.appointmentDate || "1970-01-01"}T${first.appointmentTime || "00:00"}`
            );

          const secondDate =
            new Date(
              `${second.appointmentDate || "1970-01-01"}T${second.appointmentTime || "00:00"}`
            );

          return (
            secondDate -
            firstDate
          );
        }
      );
    }, [appointments]);

  const analytics =
    useMemo(() => {
      return appointments.reduce(
        (summary, appointment) => {
          summary.total += 1;

          if (
            appointment.status ===
            "Scheduled"
          ) {
            summary.scheduled += 1;
          }

          if (
            appointment.status ===
            "Completed"
          ) {
            summary.completed += 1;
          }

          if (
            appointment.status ===
              "Cancelled" ||
            appointment.status ===
              "No Show"
          ) {
            summary.missed += 1;
          }

          return summary;
        },
        {
          total: 0,
          scheduled: 0,
          completed: 0,
          missed: 0,
        }
      );
    }, [appointments]);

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

  function changeStatus(
    appointmentId,
    status
  ) {
    updateAppointment(
      appointmentId,
      {
        status,
      }
    );

    loadAppointments();
  }

  function openSession(
    appointment
  ) {
    if (
      appointment.status ===
        "Cancelled" ||
      appointment.status ===
        "No Show"
    ) {
      return;
    }

    const query =
      new URLSearchParams({
        tab: "session-notes",
        appointmentId:
          String(
            appointment.id
          ),
      });

    navigate(
      `/patients/${patientId}?${query.toString()}`
    );
  }

  return (
    <section className="patient-appointments-tab">
      <Card
        variant="glass"
        className="patient-appointments-header"
      >
        <div>
          <span>
            Patient schedule
          </span>

          <h2>
            Appointments
          </h2>

          <p>
            Review this patient’s visit history,
            update appointment status, and open the
            linked clinical session note.
          </p>
        </div>

        <Button
          variant="primary"
          icon={
            <ExternalLink size={17} />
          }
          onClick={() =>
            navigate("/appointments")
          }
        >
          Open Full Schedule
        </Button>
      </Card>

      <section className="patient-appointments-summary">
        <Card className="patient-appointment-summary-card">
          <div>
            <CalendarDays size={20} />
          </div>

          <span>
            Total Visits
          </span>

          <strong>
            {analytics.total}
          </strong>
        </Card>

        <Card className="patient-appointment-summary-card">
          <div>
            <Clock3 size={20} />
          </div>

          <span>
            Scheduled
          </span>

          <strong>
            {analytics.scheduled}
          </strong>
        </Card>

        <Card className="patient-appointment-summary-card">
          <div>
            <CheckCircle2 size={20} />
          </div>

          <span>
            Completed
          </span>

          <strong>
            {analytics.completed}
          </strong>
        </Card>

        <Card className="patient-appointment-summary-card">
          <div>
            <XCircle size={20} />
          </div>

          <span>
            Missed / Cancelled
          </span>

          <strong>
            {analytics.missed}
          </strong>
        </Card>
      </section>

      {sortedAppointments.length === 0 ? (
        <Card
          variant="soft"
          padding="large"
          className="patient-appointments-empty"
        >
          <CalendarDays size={40} />

          <h3>
            No appointments yet
          </h3>

          <p>
            Create the first visit from the main
            Appointments page.
          </p>

          <Button
            variant="primary"
            onClick={() =>
              navigate("/appointments")
            }
          >
            Open Appointments
          </Button>
        </Card>
      ) : (
        <section className="patient-appointments-list">
          {sortedAppointments.map(
            (appointment) => (
              <Card
                key={appointment.id}
                interactive
                className="patient-appointment-item"
              >
                <div className="patient-appointment-main">
                  <div className="patient-appointment-icon">
                    <CalendarDays
                      size={20}
                    />
                  </div>

                  <div className="patient-appointment-primary">
                    <Badge
                      variant="neutral"
                      size="small"
                    >
                      {appointment.therapyType ||
                        "Therapy Session"}
                    </Badge>

                    <h3>
                      {formatDate(
                        appointment.appointmentDate
                      )}
                    </h3>

                    <p>
                      {appointment.note ||
                        "No appointment note added."}
                    </p>
                  </div>

                  <div className="patient-appointment-detail">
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

                  <div className="patient-appointment-status-block">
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
                      className="ui-input patient-appointment-status-control"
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
                    variant={
                      appointment.status ===
                      "Completed"
                        ? "secondary"
                        : "primary"
                    }
                    size="small"
                    icon={
                      <Stethoscope size={15} />
                    }
                    disabled={
                      appointment.status ===
                        "Cancelled" ||
                      appointment.status ===
                        "No Show"
                    }
                    onClick={() =>
                      openSession(
                        appointment
                      )
                    }
                  >
                    {appointment.status ===
                    "Completed"
                      ? "Open Note"
                      : "Start Session"}
                  </Button>
                </div>
              </Card>
            )
          )}
        </section>
      )}
    </section>
  );
}

export default AppointmentsTab;