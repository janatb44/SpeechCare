import {
  CalendarDays,
  Clock3,
  ExternalLink,
  Stethoscope,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import {
  Badge,
  Button,
  StatusDot,
} from "../ui";

const APPOINTMENT_STATUSES = [
  "Scheduled",
  "Completed",
  "Cancelled",
  "No Show",
];

function AppointmentPopup({
  appointment,
  onClose,
  onChangeStatus,
  onDelete,
  onOpenPatient,
  onOpenSession,
}) {
  if (!appointment) {
    return null;
  }

  function formatDate(dateValue) {
    if (!dateValue) {
      return "No date";
    }

    const date = new Date(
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
        weekday: "long",
        month: "long",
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

  const sessionDisabled =
    appointment.status ===
      "Cancelled" ||
    appointment.status ===
      "No Show";

  return (
    <div
      className="calendar-popup-backdrop"
      onClick={onClose}
    >
      <section
        className="calendar-appointment-popup"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <header className="calendar-popup-header">
          <div>
            <span>
              Appointment details
            </span>

            <h3>
              {appointment.patientName ||
                "Unknown Patient"}
            </h3>
          </div>

          <button
            type="button"
            className="calendar-popup-close"
            aria-label="Close appointment details"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </header>

        <div className="calendar-popup-status">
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
            className="ui-input calendar-popup-status-control"
            value={appointment.status}
            onChange={(event) =>
              onChangeStatus?.(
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

        <div className="calendar-popup-details">
          <div>
            <CalendarDays size={18} />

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

          <div>
            <Clock3 size={18} />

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

          <div>
            <Stethoscope size={18} />

            <span>
              <small>
                Therapy type
              </small>

              <strong>
                {appointment.therapyType ||
                  "Therapy Session"}
              </strong>
            </span>
          </div>

          <div>
            <UserRound size={18} />

            <span>
              <small>
                Patient
              </small>

              <strong>
                {appointment.patientName ||
                  "Unknown Patient"}
              </strong>
            </span>
          </div>
        </div>

        <div className="calendar-popup-note">
          <span>
            Appointment note
          </span>

          <p>
            {appointment.note ||
              "No note was added for this visit."}
          </p>
        </div>

        <div className="calendar-popup-actions">
          <Button
            variant="secondary"
            icon={
              <ExternalLink size={16} />
            }
            onClick={() =>
              onOpenPatient?.(
                appointment
              )
            }
          >
            Open Patient
          </Button>

          <Button
            variant="primary"
            icon={
              <Stethoscope size={16} />
            }
            disabled={sessionDisabled}
            onClick={() =>
              onOpenSession?.(
                appointment
              )
            }
          >
            {appointment.status ===
            "Completed"
              ? "Open Session Note"
              : "Start Session"}
          </Button>

          <Button
            variant="ghost"
            className="calendar-popup-delete"
            onClick={() =>
              onDelete?.(
                appointment.id
              )
            }
          >
            <Trash2 size={16} />
            Delete
          </Button>
        </div>
      </section>
    </div>
  );
}

export default AppointmentPopup;