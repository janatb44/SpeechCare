import {
  Plus,
} from "lucide-react";

import AppointmentChip from "./AppointmentChip";

function CalendarDay({
  day,
  appointments = [],
  isCurrentMonth = true,
  isToday = false,
  onSelectDay,
  onSelectAppointment,
}) {
  const visibleAppointments =
    appointments.slice(0, 3);

  const hiddenAppointments =
    Math.max(
      0,
      appointments.length -
        visibleAppointments.length
    );

  return (
    <article
      className={[
        "clinic-calendar-day",
        !isCurrentMonth
          ? "outside-month"
          : "",
        isToday
          ? "today"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={() => {
        if (
          typeof onSelectDay ===
          "function"
        ) {
          onSelectDay(day);
        }
      }}
    >
      <header className="clinic-calendar-day-header">
        <span>
          {day.getDate()}
        </span>

        {isCurrentMonth && (
          <button
            type="button"
            className="clinic-calendar-add-button"
            aria-label="Add appointment"
            onClick={(event) => {
              event.stopPropagation();

              if (
                typeof onSelectDay ===
                "function"
              ) {
                onSelectDay(day);
              }
            }}
          >
            <Plus size={13} />
          </button>
        )}
      </header>

      <div className="clinic-calendar-day-events">
        {visibleAppointments.map(
          (appointment) => (
            <AppointmentChip
              key={appointment.id}
              appointment={appointment}
              onClick={
                onSelectAppointment
              }
            />
          )
        )}

        {hiddenAppointments > 0 && (
          <button
            type="button"
            className="clinic-calendar-more"
            onClick={(event) => {
              event.stopPropagation();

              if (
                typeof onSelectDay ===
                "function"
              ) {
                onSelectDay(day);
              }
            }}
          >
            +{hiddenAppointments} more
          </button>
        )}
      </div>
    </article>
  );
}

export default CalendarDay;