import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  HeartPulse,
  Plus,
  Sparkles,
  Stethoscope,
  Target,
  UserPlus,
  Users,
  WandSparkles,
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
  getDashboardData,
} from "../api/dashboardApi";

import Button from "../components/ui/Button";

import {
  useSettings,
} from "../context/SettingsContext";

const WEEK_DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

function Dashboard() {
  const navigate =
    useNavigate();
    const {
  settings,
} = useSettings();

  const [dashboardData, setDashboardData] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState("");

  const [
    selectedAppointmentId,
    setSelectedAppointmentId,
  ] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setLoadError("");

        const result =
          await getDashboardData();

        if (isMounted) {
          setDashboardData(
            result.dashboard
          );
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            error.message ||
              "Could not load dashboard data."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const summary =
    dashboardData?.summary || {};

  const patients =
    dashboardData?.recentPatients || [];

  const appointments =
    dashboardData?.todayAppointments || [];

  const now =
    new Date();

  const todayKey =
    now
      .toISOString()
      .split("T")[0];

  const todayAppointments =
    useMemo(() => {
      return [...appointments].sort(
        (first, second) =>
          String(
            first.appointmentTime || ""
          ).localeCompare(
            String(
              second.appointmentTime || ""
            )
          )
      );
    }, [appointments]);

  const activePatients =
    Number(
      summary.activePatients || 0
    );

  const completedToday =
    useMemo(() => {
      return todayAppointments.filter(
        (appointment) =>
          appointment.status ===
          "Completed"
      ).length;
    }, [todayAppointments]);

  const scheduledToday =
    useMemo(() => {
      return todayAppointments.filter(
        (appointment) =>
          appointment.status ===
          "Scheduled"
      ).length;
    }, [todayAppointments]);

  const outstandingBalance =
    Number(
      summary.outstandingBalance || 0
    );

  const collectedAmount = 0;

  const nextAppointment =
    useMemo(() => {
      return (
        todayAppointments.find(
          (appointment) =>
            appointment.status ===
            "Scheduled"
        ) || null
      );
    }, [todayAppointments]);

  const weeklyCounts =
    useMemo(() => {
      const backendWeek =
        dashboardData?.weeklyAppointments || [];

      return backendWeek.map(
        (day, index) => {
          const date =
            new Date(day.date);

          const dateKey =
            Number.isNaN(
              date.getTime()
            )
              ? String(day.date)
              : date
                  .toISOString()
                  .split("T")[0];

          return {
            label:
              WEEK_DAYS[
                date.getDay?.() ?? index
              ] || WEEK_DAYS[index],
            dateKey,
            count:
              Number(day.count || 0),
            isToday:
              dateKey === todayKey,
          };
        }
      );
    }, [
      dashboardData,
      todayKey,
    ]);

  const maxWeeklyCount =
    Math.max(
      1,
      ...weeklyCounts.map(
        (day) =>
          day.count
      )
    );

  const recentlyAddedPatients =
    patients.slice(0, 4);

  const completionRate =
    todayAppointments.length > 0
      ? Math.round(
          (completedToday /
            todayAppointments.length) *
            100
        )
      : 0;

  const selectedAppointment =
    todayAppointments.find(
      (appointment) =>
        String(
          appointment.id
        ) ===
        String(
          selectedAppointmentId
        )
    ) ||
    nextAppointment ||
    todayAppointments[0] ||
    null;

  function formatMoney(value) {
    return new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }
    ).format(
      Number(value) || 0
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
      }
    );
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

  function getGreeting() {
    const hour =
      now.getHours();

    if (hour < 12) {
      return "Good morning";
    }

    if (hour < 18) {
      return "Good afternoon";
    }

    return "Good evening";
  }

  const todayLabel =
    now.toLocaleDateString(
      "en-US",
      {
        weekday: "long",
        month: "long",
        day: "numeric",
      }
    );

  return (
    <Layout>
      <div className="aurora-dashboard-page">
        {isLoading && (
          <div className="aurora-dashboard-loading">
            Loading live clinic data...
          </div>
        )}

        {loadError && (
          <div className="aurora-dashboard-error">
            {loadError}
          </div>
        )}
        <section className="aurora-dashboard-hero">
          <div className="aurora-hero-orb aurora-hero-orb-one" />
          <div className="aurora-hero-orb aurora-hero-orb-two" />

          <div className="aurora-hero-copy">
            <span className="aurora-live-pill">
              <Sparkles size={15} />
              {todayLabel}
            </span>

           <h1>
  {getGreeting()},
  <span>
    {" "}
    {settings?.therapist?.fullName ||
      "Therapist"}
  </span>
</h1>

            <p>
              Your clinic is ready. Focus on
              today’s sessions while SpeechCare
              keeps the workflow organized.
            </p>

            <div className="aurora-hero-mini-status">
              <span>
                <CheckCircle2 size={15} />
                {completedToday}
                {" completed"}
              </span>

              <span>
                <Clock3 size={15} />
                {scheduledToday}
                {" waiting"}
              </span>

              <span>
                <HeartPulse size={15} />
                {activePatients}
                {" active patients"}
              </span>
            </div>
          </div>

          <div className="aurora-hero-actions">
            <Button
              variant="secondary"
              icon={
                <UserPlus size={17} />
              }
              onClick={() =>
                navigate("/patients")
              }
            >
              Add Patient
            </Button>

            <Button
              variant="primary"
              icon={<Plus size={17} />}
              onClick={() =>
                navigate("/appointments")
              }
            >
              New Appointment
            </Button>
          </div>

          <div className="aurora-hero-wave">
            {Array.from(
              { length: 42 },
              (_, index) => (
                <span
                  key={index}
                  style={{
                    "--aurora-wave-index":
                      index,
                  }}
                />
              )
            )}
          </div>
        </section>

        <section className="aurora-dashboard-kpis">
          <article className="aurora-kpi-card aurora-kpi-violet">
            <div className="aurora-kpi-icon">
              <CalendarDays size={21} />
            </div>

            <span>
              Today’s Appointments
            </span>

            <strong>
              {todayAppointments.length}
            </strong>

            <div className="aurora-kpi-footer">
              <small>
                {scheduledToday}
                {" scheduled"}
              </small>

              <span>
                <ArrowUpRight size={13} />
                Live
              </span>
            </div>
          </article>

          <article className="aurora-kpi-card aurora-kpi-pink">
            <div className="aurora-kpi-icon">
              <Users size={21} />
            </div>

            <span>
              Active Patients
            </span>

            <strong>
              {activePatients}
            </strong>

            <div className="aurora-kpi-footer">
              <small>
                Current records
              </small>

              <span>
                <HeartPulse size={13} />
                Care
              </span>
            </div>
          </article>

          <article className="aurora-kpi-card aurora-kpi-mint">
            <div className="aurora-kpi-icon">
              <CheckCircle2 size={21} />
            </div>

            <span>
              Completion Today
            </span>

            <strong>
              {completionRate}%
            </strong>

            <div className="aurora-kpi-progress">
              <span
                style={{
                  width:
                    `${completionRate}%`,
                }}
              />
            </div>
          </article>

          <article className="aurora-kpi-card aurora-kpi-gold">
            <div className="aurora-kpi-icon">
              <CircleDollarSign
                size={21}
              />
            </div>

            <span>
              Outstanding
            </span>

            <strong>
              {formatMoney(
                outstandingBalance
              )}
            </strong>

            <div className="aurora-kpi-footer">
              <small>
                {formatMoney(
                  collectedAmount
                )}
                {" collected"}
              </small>
            </div>
          </article>
        </section>

        <section className="aurora-dashboard-main-grid">
          <article className="aurora-workspace-panel">
            <header className="aurora-panel-header">
              <div>
                <span>
                  Today’s workspace
                </span>

                <h2>
                  Session Timeline
                </h2>

                <p>
                  Select a visit to preview the
                  patient and session details.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate("/appointments")
                }
              >
                Full schedule
                <ChevronRight size={16} />
              </button>
            </header>

            {todayAppointments.length === 0 ? (
              <div className="aurora-timeline-empty">
                <div>
                  <CalendarDays size={36} />
                </div>

                <h3>
                  The clinic is calm today
                </h3>

                <p>
                  Add an appointment whenever
                  you are ready.
                </p>

                <Button
                  variant="primary"
                  icon={<Plus size={16} />}
                  onClick={() =>
                    navigate("/appointments")
                  }
                >
                  Add Appointment
                </Button>
              </div>
            ) : (
              <div className="aurora-timeline-list">
                {todayAppointments.map(
                  (appointment) => {
                    const isSelected =
                      String(
                        selectedAppointment?.id
                      ) ===
                      String(
                        appointment.id
                      );

                    return (
                      <button
                        type="button"
                        key={appointment.id}
                        className={
                          isSelected
                            ? "aurora-timeline-row selected"
                            : "aurora-timeline-row"
                        }
                        onClick={() =>
                          setSelectedAppointmentId(
                            appointment.id
                          )
                        }
                      >
                        <div className="aurora-time-column">
                          <Clock3 size={16} />

                          <strong>
                            {formatTime(
                              appointment.appointmentTime
                            )}
                          </strong>
                        </div>

                        <div className="aurora-patient-avatar">
                          {getInitials(
                            appointment.patientName
                          )}
                        </div>

                        <div className="aurora-patient-copy">
                          <strong>
                            {
                              appointment.patientName
                            }
                          </strong>

                          <span>
                            {
                              appointment.therapyType
                            }
                          </span>
                        </div>

                        <span
                          className={`aurora-status-pill ${appointment.status
                            .toLowerCase()
                            .replaceAll(" ", "-")}`}
                        >
                          {
                            appointment.status
                          }
                        </span>

                        <ChevronRight size={17} />
                      </button>
                    );
                  }
                )}
              </div>
            )}
          </article>

          <aside className="aurora-focus-column">
            <article className="aurora-focus-card">
              <div className="aurora-focus-glow" />

              <header className="aurora-panel-header compact">
                <div>
                  <span>
                    Session spotlight
                  </span>

                  <h2>
                    Who’s Next?
                  </h2>
                </div>

                <WandSparkles size={19} />
              </header>

              {selectedAppointment ? (
                <>
                  <div className="aurora-focus-avatar">
                    {getInitials(
                      selectedAppointment.patientName
                    )}
                  </div>

                  <h3>
                    {
                      selectedAppointment.patientName
                    }
                  </h3>

                  <p>
                    {
                      selectedAppointment.therapyType
                    }
                  </p>

                  <div className="aurora-focus-details">
                    <div>
                      <CalendarDays
                        size={17}
                      />

                      <span>
                        <small>
                          Date
                        </small>

                        <strong>
                          {formatDate(
                            selectedAppointment.appointmentDate
                          )}
                        </strong>
                      </span>
                    </div>

                    <div>
                      <Clock3 size={17} />

                      <span>
                        <small>
                          Time
                        </small>

                        <strong>
                          {formatTime(
                            selectedAppointment.appointmentTime
                          )}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    fullWidth
                    icon={
                      <Stethoscope
                        size={16}
                      />
                    }
                    onClick={() =>
                      navigate(
                        "/appointments"
                      )
                    }
                  >
                    Open Appointment
                  </Button>
                </>
              ) : (
                <div className="aurora-focus-empty">
                  <Stethoscope size={31} />

                  <h3>
                    No session selected
                  </h3>

                  <p>
                    Choose a visit from the
                    timeline.
                  </p>
                </div>
              )}
            </article>

            <article className="aurora-quick-actions-card">
              <header className="aurora-panel-header compact">
                <div>
                  <span>
                    Fast access
                  </span>

                  <h2>
                    Quick Actions
                  </h2>
                </div>
              </header>

              <div className="aurora-quick-grid">
                <button
                  type="button"
                  onClick={() =>
                    navigate("/patients")
                  }
                >
                  <div className="aurora-quick-icon violet">
                    <UserPlus size={19} />
                  </div>

                  <span>
                    <strong>
                      Patient
                    </strong>

                    <small>
                      New record
                    </small>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/appointments"
                    )
                  }
                >
                  <div className="aurora-quick-icon pink">
                    <CalendarDays
                      size={19}
                    />
                  </div>

                  <span>
                    <strong>
                      Appointment
                    </strong>

                    <small>
                      Add visit
                    </small>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/payments")
                  }
                >
                  <div className="aurora-quick-icon mint">
                    <CreditCard size={19} />
                  </div>

                  <span>
                    <strong>
                      Payment
                    </strong>

                    <small>
                      New invoice
                    </small>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/patients")
                  }
                >
                  <div className="aurora-quick-icon gold">
                    <Target size={19} />
                  </div>

                  <span>
                    <strong>
                      Goals
                    </strong>

                    <small>
                      Patient plans
                    </small>
                  </span>
                </button>
              </div>
            </article>
          </aside>
        </section>

        <section className="aurora-dashboard-lower-grid">
          <article className="aurora-week-card">
            <header className="aurora-panel-header">
              <div>
                <span>
                  Weekly rhythm
                </span>

                <h2>
                  Clinic Flow
                </h2>

                <p>
                  Appointment activity across
                  the current week.
                </p>
              </div>

              <Activity size={20} />
            </header>

            <div className="aurora-week-chart">
              {weeklyCounts.map(
                (day) => (
                  <div
                    key={day.dateKey}
                    className={
                      day.isToday
                        ? "aurora-day-column today"
                        : "aurora-day-column"
                    }
                  >
                    <div className="aurora-day-value">
                      <span>
                        {day.count}
                      </span>
                    </div>

                    <div className="aurora-day-track">
                      <span
                        style={{
                          height:
                            `${Math.max(
                              14,
                              (day.count /
                                maxWeeklyCount) *
                                100
                            )}%`,
                        }}
                      />
                    </div>

                    <small>
                      {day.label}
                    </small>
                  </div>
                )
              )}
            </div>
          </article>

          <article className="aurora-recent-patients-card">
            <header className="aurora-panel-header">
              <div>
                <span>
                  Patient activity
                </span>

                <h2>
                  Recently Added
                </h2>

                <p>
                  New records in your clinic.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate("/patients")
                }
              >
                View patients
                <ChevronRight size={16} />
              </button>
            </header>

            {recentlyAddedPatients.length ===
            0 ? (
              <div className="aurora-recent-empty">
                <Users size={30} />

                <p>
                  No patient records yet.
                </p>
              </div>
            ) : (
              <div className="aurora-recent-list">
                {recentlyAddedPatients.map(
                  (patient) => (
                    <button
                      type="button"
                      key={patient.id}
                      onClick={() =>
                        navigate(
                          `/patients/${patient.id}`
                        )
                      }
                    >
                      <div className="aurora-recent-avatar">
                        {getInitials(
                          patient.fullName
                        )}
                      </div>

                      <span>
                        <strong>
                          {patient.fullName}
                        </strong>

                        <small>
                          {patient.therapyConcern ||
                            "Therapy record"}
                        </small>
                      </span>

                      <ChevronRight size={16} />
                    </button>
                  )
                )}
              </div>
            )}
          </article>
        </section>
      </div>
    </Layout>
  );
}

export default Dashboard;