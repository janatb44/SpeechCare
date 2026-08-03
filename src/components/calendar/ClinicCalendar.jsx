import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  List,
} from "lucide-react";

import {
  useMemo,
  useState,
} from "react";

import CalendarDay from "./CalendarDay";
import AppointmentPopup from "./AppointmentPopup";

import {
  Badge,
  Button,
  Card,
} from "../ui";
import "../../styles/calendar.css";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function ClinicCalendar({
  appointments = [],
  onCreateAppointment,
  onChangeStatus,
  onDeleteAppointment,
  onOpenPatient,
  onOpenSession,
  onSwitchToList,
}) {
  const [currentDate, setCurrentDate] =
    useState(new Date());

  const [
    selectedAppointment,
    setSelectedAppointment,
  ] = useState(null);

  const currentYear =
    currentDate.getFullYear();

  const currentMonth =
    currentDate.getMonth();

  const calendarDays =
    useMemo(() => {
      const firstDay =
        new Date(
          currentYear,
          currentMonth,
          1
        );

      const firstVisibleDay =
        new Date(firstDay);

      firstVisibleDay.setDate(
        firstVisibleDay.getDate() -
          firstVisibleDay.getDay()
      );

      return Array.from(
        { length: 42 },
        (_, index) => {
          const day =
            new Date(firstVisibleDay);

          day.setDate(
            firstVisibleDay.getDate() +
              index
          );

          return day;
        }
      );
    }, [
      currentYear,
      currentMonth,
    ]);

  const appointmentsByDate =
    useMemo(() => {
      return appointments.reduce(
        (groups, appointment) => {
          const dateKey =
            appointment.appointmentDate;

          if (!dateKey) {
            return groups;
          }

          if (!groups[dateKey]) {
            groups[dateKey] = [];
          }

          groups[dateKey].push(
            appointment
          );

          groups[dateKey].sort(
            (first, second) =>
              String(
                first.appointmentTime ||
                  ""
              ).localeCompare(
                String(
                  second.appointmentTime ||
                    ""
                )
              )
          );

          return groups;
        },
        {}
      );
    }, [appointments]);

  const monthAppointments =
    useMemo(() => {
      return appointments.filter(
        (appointment) => {
          if (
            !appointment.appointmentDate
          ) {
            return false;
          }

          const date =
            new Date(
              `${appointment.appointmentDate}T00:00:00`
            );

          return (
            date.getFullYear() ===
              currentYear &&
            date.getMonth() ===
              currentMonth
          );
        }
      );
    }, [
      appointments,
      currentYear,
      currentMonth,
    ]);

  const monthStats =
    useMemo(() => {
      return monthAppointments.reduce(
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

          return summary;
        },
        {
          total: 0,
          scheduled: 0,
          completed: 0,
        }
      );
    }, [monthAppointments]);

  function formatDateKey(date) {
    const year =
      date.getFullYear();

    const month =
      String(
        date.getMonth() + 1
      ).padStart(2, "0");

    const day =
      String(
        date.getDate()
      ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function isSameDay(
    first,
    second
  ) {
    return (
      first.getFullYear() ===
        second.getFullYear() &&
      first.getMonth() ===
        second.getMonth() &&
      first.getDate() ===
        second.getDate()
    );
  }

  function goToPreviousMonth() {
    setCurrentDate(
      new Date(
        currentYear,
        currentMonth - 1,
        1
      )
    );
  }

  function goToNextMonth() {
    setCurrentDate(
      new Date(
        currentYear,
        currentMonth + 1,
        1
      )
    );
  }

  function goToToday() {
    setCurrentDate(
      new Date()
    );
  }

  function selectDay(day) {
    if (
      typeof onCreateAppointment ===
      "function"
    ) {
      onCreateAppointment(
        formatDateKey(day)
      );
    }
  }

  function changeSelectedStatus(
    appointmentId,
    status
  ) {
    onChangeStatus?.(
      appointmentId,
      status
    );

    setSelectedAppointment(
      (current) =>
        current
          ? {
              ...current,
              status,
            }
          : current
    );
  }

  function deleteSelectedAppointment(
    appointmentId
  ) {
    onDeleteAppointment?.(
      appointmentId
    );

    setSelectedAppointment(null);
  }

  const monthLabel =
    currentDate.toLocaleDateString(
      "en-US",
      {
        month: "long",
        year: "numeric",
      }
    );

  return (
    <section className="clinic-calendar">
      <Card
        variant="glass"
        className="clinic-calendar-header"
      >
        <div className="clinic-calendar-title">
          <div>
            <CalendarDays size={22} />
          </div>

          <span>
            <small>
              Calendar view
            </small>

            <strong>
              {monthLabel}
            </strong>
          </span>
        </div>

        <div className="clinic-calendar-statistics">
          <Badge
            variant="neutral"
            size="small"
          >
            {monthStats.total}
            {" visits"}
          </Badge>

          <Badge
            variant="primary"
            size="small"
          >
            {monthStats.scheduled}
            {" scheduled"}
          </Badge>

          <Badge
            variant="success"
            size="small"
          >
            {monthStats.completed}
            {" completed"}
          </Badge>
        </div>

        <div className="clinic-calendar-navigation">
          <Button
            variant="secondary"
            size="small"
            icon={
              <List size={15} />
            }
            onClick={
              onSwitchToList
            }
          >
            List
          </Button>

          <Button
            variant="secondary"
            size="small"
            onClick={goToToday}
          >
            Today
          </Button>

          <button
            type="button"
            aria-label="Previous month"
            onClick={
              goToPreviousMonth
            }
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            aria-label="Next month"
            onClick={
              goToNextMonth
            }
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </Card>

      <Card
        padding="none"
        className="clinic-calendar-shell"
      >
        <div className="clinic-calendar-weekdays">
          {WEEKDAYS.map(
            (weekday) => (
              <div key={weekday}>
                <span>
                  {weekday.slice(
                    0,
                    3
                  )}
                </span>

                <strong>
                  {weekday}
                </strong>
              </div>
            )
          )}
        </div>

        <div className="clinic-calendar-grid">
          {calendarDays.map(
            (day) => {
              const dateKey =
                formatDateKey(day);

              return (
                <CalendarDay
                  key={dateKey}
                  day={day}
                  appointments={
                    appointmentsByDate[
                      dateKey
                    ] || []
                  }
                  isCurrentMonth={
                    day.getMonth() ===
                    currentMonth
                  }
                  isToday={isSameDay(
                    day,
                    new Date()
                  )}
                  onSelectDay={
                    selectDay
                  }
                  onSelectAppointment={
                    setSelectedAppointment
                  }
                />
              );
            }
          )}
        </div>
      </Card>

      <div className="clinic-calendar-legend">
        <span>
          <i className="scheduled" />
          Scheduled
        </span>

        <span>
          <i className="completed" />
          Completed
        </span>

        <span>
          <i className="cancelled" />
          Cancelled
        </span>

        <span>
          <i className="no-show" />
          No Show
        </span>
      </div>

      <AppointmentPopup
        appointment={
          selectedAppointment
        }
        onClose={() =>
          setSelectedAppointment(null)
        }
        onChangeStatus={
          changeSelectedStatus
        }
        onDelete={
          deleteSelectedAppointment
        }
        onOpenPatient={(appointment) => {
          setSelectedAppointment(null);
          onOpenPatient?.(
            appointment
          );
        }}
        onOpenSession={(appointment) => {
          setSelectedAppointment(null);
          onOpenSession?.(
            appointment
          );
        }}
      />
    </section>
  );
}

export default ClinicCalendar;