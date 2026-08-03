import {
  Clock3,
} from "lucide-react";

function AppointmentChip({
  appointment,
  onClick,
}) {
  function formatTime(timeValue) {
    if (!timeValue) {
      return "";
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

  function getStatusClass(status) {
    return String(
      status || "Scheduled"
    )
      .toLowerCase()
      .replaceAll(" ", "-");
  }

  return (
    <button
      type="button"
      className={`calendar-appointment-chip ${getStatusClass(
        appointment.status
      )}`}
      onClick={(event) => {
        event.stopPropagation();

        if (
          typeof onClick ===
          "function"
        ) {
          onClick(appointment);
        }
      }}
      title={`${appointment.patientName} — ${appointment.therapyType}`}
    >
      <span className="calendar-chip-status" />

      <span className="calendar-chip-content">
        <strong>
          {appointment.patientName ||
            "Unknown Patient"}
        </strong>

        <small>
          <Clock3 size={11} />

          {formatTime(
            appointment.appointmentTime
          )}
        </small>
      </span>
    </button>
  );
}

export default AppointmentChip;