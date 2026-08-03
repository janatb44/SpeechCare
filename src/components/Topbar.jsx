import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Command,
  CreditCard,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  Users,
  X,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  getPatients,
} from "../data/patientStorage";

import {
  getAppointments,
} from "../data/appointmentStorage";

import {
  getPayments,
} from "../data/paymentStorage";

function Topbar({
  onOpenMenu,
}) {
  const navigate =
    useNavigate();

  const topbarRef =
    useRef(null);

  const searchInputRef =
    useRef(null);

  const [patients, setPatients] =
    useState([]);

  const [appointments, setAppointments] =
    useState([]);

  const [payments, setPayments] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [showSearchResults, setShowSearchResults] =
    useState(false);

  const [showNotifications, setShowNotifications] =
    useState(false);

  const [showProfileMenu, setShowProfileMenu] =
    useState(false);

  const [showCommandPalette, setShowCommandPalette] =
    useState(false);

  const [commandTerm, setCommandTerm] =
    useState("");

  const [isDarkMode, setIsDarkMode] =
    useState(
      document.documentElement.dataset.theme ===
        "dark"
    );

  function loadTopbarData() {
    const storedPatients =
      getPatients();

    const storedAppointments =
      getAppointments();

    const storedPayments =
      getPayments();

    setPatients(
      Array.isArray(storedPatients)
        ? storedPatients
        : []
    );

    setAppointments(
      Array.isArray(storedAppointments)
        ? storedAppointments
        : []
    );

    setPayments(
      Array.isArray(storedPayments)
        ? storedPayments
        : []
    );
  }

  useEffect(() => {
    loadTopbarData();

    const events = [
      "speechcare-patients-updated",
      "speechcare-appointments-updated",
      "speechcare-payments-updated",
    ];

    events.forEach((eventName) => {
      window.addEventListener(
        eventName,
        loadTopbarData
      );
    });

    return () => {
      events.forEach((eventName) => {
        window.removeEventListener(
          eventName,
          loadTopbarData
        );
      });
    };
  }, []);

  useEffect(() => {
    function handleKeyboard(event) {
      const isShortcut =
        (event.ctrlKey ||
          event.metaKey) &&
        event.key.toLowerCase() ===
          "k";

      if (isShortcut) {
        event.preventDefault();

        setShowCommandPalette(true);
        setCommandTerm("");

        window.setTimeout(() => {
          document
            .querySelector(
              ".command-palette-input"
            )
            ?.focus();
        }, 50);
      }

      if (event.key === "Escape") {
        setShowSearchResults(false);
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowCommandPalette(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyboard
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyboard
      );
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        topbarRef.current &&
        !topbarRef.current.contains(
          event.target
        )
      ) {
        setShowSearchResults(false);
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  const patientResults =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      if (!search) {
        return [];
      }

      return patients
        .filter((patient) => {
          return (
            patient.fullName
              ?.toLowerCase()
              .includes(search) ||
            patient.phone
              ?.toLowerCase()
              .includes(search) ||
            patient.therapyConcern
              ?.toLowerCase()
              .includes(search) ||
            patient.caregiverName
              ?.toLowerCase()
              .includes(search)
          );
        })
        .slice(0, 6);
    }, [
      patients,
      searchTerm,
    ]);

  const notifications =
    useMemo(() => {
      const now =
        new Date();

      const nextTwentyFourHours =
        new Date(
          now.getTime() +
            24 * 60 * 60 * 1000
        );

      const appointmentNotifications =
        appointments
          .filter(
            (appointment) =>
              appointment.status ===
              "Scheduled"
          )
          .map((appointment) => {
            const date =
              new Date(
                `${appointment.appointmentDate}T${
                  appointment.appointmentTime ||
                  "00:00"
                }`
              );

            return {
              id:
                `appointment-${appointment.id}`,
              type: "appointment",
              title:
                appointment.patientName ||
                "Upcoming appointment",
              message:
                `${appointment.therapyType || "Therapy session"} • ${formatDateTime(date)}`,
              date,
              icon:
                <CalendarDays size={17} />,
              action: () =>
                navigate("/appointments"),
            };
          })
          .filter(
            (item) =>
              item.date >= now &&
              item.date <=
                nextTwentyFourHours
          );

      const paymentNotifications =
        payments
          .filter(
            (payment) =>
              Number(
                payment.remainingAmount
              ) > 0
          )
          .slice(0, 4)
          .map((payment) => ({
            id:
              `payment-${payment.id}`,
            type: "payment",
            title:
              payment.patientName ||
              "Outstanding invoice",
            message:
              `${formatMoney(
                payment.remainingAmount
              )} remaining`,
            date:
              new Date(
                payment.updatedAt ||
                payment.createdAt ||
                0
              ),
            icon:
              <CreditCard size={17} />,
            action: () =>
              navigate("/payments"),
          }));

      return [
        ...appointmentNotifications,
        ...paymentNotifications,
      ]
        .sort(
          (first, second) =>
            second.date -
            first.date
        )
        .slice(0, 8);
    }, [
      appointments,
      payments,
      navigate,
    ]);

  const commandItems =
    useMemo(() => {
      const baseItems = [
        {
          id: "dashboard",
          label: "Dashboard",
          description:
            "Open clinic dashboard",
          icon:
            <Command size={18} />,
          action: () =>
            navigate("/dashboard"),
          keywords:
            "dashboard home overview",
        },
        {
          id: "patients",
          label: "Patients",
          description:
            "View patient records",
          icon:
            <Users size={18} />,
          action: () =>
            navigate("/patients"),
          keywords:
            "patients records people",
        },
        {
          id: "appointments",
          label: "Appointments",
          description:
            "Open clinic schedule",
          icon:
            <CalendarDays size={18} />,
          action: () =>
            navigate("/appointments"),
          keywords:
            "appointments schedule visits calendar",
        },
        {
          id: "payments",
          label: "Payments",
          description:
            "Open billing workspace",
          icon:
            <CircleDollarSign size={18} />,
          action: () =>
            navigate("/payments"),
          keywords:
            "payments invoices billing money",
        },
        {
          id: "settings",
          label: "Settings",
          description:
            "Open application settings",
          icon:
            <Settings size={18} />,
          action: () =>
            navigate("/settings"),
          keywords:
            "settings preferences account",
        },
      ];

      const patientItems =
        patients
          .slice(0, 30)
          .map((patient) => ({
            id:
              `patient-${patient.id}`,
            label:
              patient.fullName,
            description:
              patient.therapyConcern ||
              "Patient record",
            icon:
              <UserRound size={18} />,
            action: () =>
              navigate(
                `/patients/${patient.id}`
              ),
            keywords:
              `${patient.fullName} ${patient.phone || ""} ${patient.therapyConcern || ""}`,
          }));

      const allItems = [
        ...baseItems,
        ...patientItems,
      ];

      const search =
        commandTerm
          .trim()
          .toLowerCase();

      if (!search) {
        return allItems.slice(0, 10);
      }

      return allItems
        .filter((item) => {
          return (
            item.label
              .toLowerCase()
              .includes(search) ||
            item.description
              .toLowerCase()
              .includes(search) ||
            item.keywords
              .toLowerCase()
              .includes(search)
          );
        })
        .slice(0, 12);
    }, [
      patients,
      commandTerm,
      navigate,
    ]);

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

  function formatDateTime(date) {
    if (
      !(date instanceof Date) ||
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "Upcoming";
    }

    return date.toLocaleString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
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

  function openPatient(patientId) {
    setSearchTerm("");
    setShowSearchResults(false);

    navigate(
      `/patients/${patientId}`
    );
  }

  function openCommandItem(item) {
    setShowCommandPalette(false);
    setCommandTerm("");
    item.action();
  }

  function toggleDarkMode() {
    const nextValue =
      !isDarkMode;

    setIsDarkMode(nextValue);

    if (nextValue) {
      document.documentElement.dataset.theme =
        "dark";
    } else {
      delete document.documentElement.dataset.theme;
    }
  }

  function handleLogout() {
    setShowProfileMenu(false);
    navigate("/login");
  }

  return (
    <>
      <header
        ref={topbarRef}
        className="topbar functional-topbar"
      >
        <div className="topbar-left">
          <button
            type="button"
            className="menu-button"
            aria-label="Open menu"
            onClick={onOpenMenu}
          >
            <Menu size={20} />
          </button>

          <div className="topbar-search-wrapper">
            <div
              className={
                showSearchResults
                  ? "topbar-search active"
                  : "topbar-search"
              }
            >
              <Search size={17} />

              <input
                ref={searchInputRef}
                type="search"
                value={searchTerm}
                placeholder="Search patients..."
                onFocus={() =>
                  setShowSearchResults(true)
                }
                onChange={(event) => {
                  setSearchTerm(
                    event.target.value
                  );

                  setShowSearchResults(true);
                }}
              />

              <button
                type="button"
                className="topbar-command-shortcut"
                onClick={() => {
                  setShowCommandPalette(true);
                  setCommandTerm("");
                }}
                aria-label="Open command palette"
              >
                <span>Ctrl</span>
                <span>K</span>
              </button>
            </div>

            {showSearchResults &&
              searchTerm.trim() && (
                <div className="topbar-dropdown topbar-search-results">
                  <div className="topbar-dropdown-header">
                    <span>
                      Patient results
                    </span>

                    <small>
                      {patientResults.length}
                      {" found"}
                    </small>
                  </div>

                  {patientResults.length ===
                  0 ? (
                    <div className="topbar-dropdown-empty">
                      <Search size={23} />

                      <strong>
                        No matching patients
                      </strong>

                      <span>
                        Try a different name,
                        phone number, or therapy concern.
                      </span>
                    </div>
                  ) : (
                    <div className="topbar-search-list">
                      {patientResults.map(
                        (patient) => (
                          <button
                            type="button"
                            key={patient.id}
                            onClick={() =>
                              openPatient(
                                patient.id
                              )
                            }
                          >
                            <div className="topbar-result-avatar">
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
                                  patient.phone ||
                                  "Patient record"}
                              </small>
                            </span>

                            <ChevronRight
                              size={16}
                            />
                          </button>
                        )
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    className="topbar-search-footer"
                    onClick={() => {
                      setShowSearchResults(false);
                      navigate("/patients");
                    }}
                  >
                    <Users size={15} />
                    View all patients
                  </button>
                </div>
              )}
          </div>
        </div>

        <div className="topbar-right">
          <div className="topbar-action-wrapper">
            <button
              type="button"
              className={
                showNotifications
                  ? "notification-button active"
                  : "notification-button"
              }
              aria-label="Notifications"
              onClick={() => {
                setShowNotifications(
                  (current) =>
                    !current
                );

                setShowProfileMenu(false);
              }}
            >
              <Bell size={19} />

              {notifications.length >
                0 && (
                <span className="notification-count">
                  {Math.min(
                    notifications.length,
                    9
                  )}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="topbar-dropdown notification-panel">
                <div className="topbar-dropdown-header">
                  <span>
                    Notifications
                  </span>

                  <small>
                    {notifications.length}
                    {" active"}
                  </small>
                </div>

                {notifications.length ===
                0 ? (
                  <div className="topbar-dropdown-empty">
                    <Check size={23} />

                    <strong>
                      You’re all caught up
                    </strong>

                    <span>
                      No upcoming reminders
                      or unpaid balances.
                    </span>
                  </div>
                ) : (
                  <div className="notification-list">
                    {notifications.map(
                      (notification) => (
                        <button
                          type="button"
                          key={notification.id}
                          onClick={() => {
                            setShowNotifications(false);
                            notification.action();
                          }}
                        >
                          <div
                            className={`notification-icon ${notification.type}`}
                          >
                            {notification.icon}
                          </div>

                          <span>
                            <strong>
                              {notification.title}
                            </strong>

                            <small>
                              {notification.message}
                            </small>
                          </span>

                          <ChevronRight
                            size={15}
                          />
                        </button>
                      )
                    )}
                  </div>
                )}

                <div className="notification-footer">
                  <Clock3 size={14} />
                  Updates automatically
                </div>
              </div>
            )}
          </div>

          <div className="topbar-action-wrapper">
            <button
              type="button"
              className={
                showProfileMenu
                  ? "topbar-profile active"
                  : "topbar-profile"
              }
              onClick={() => {
                setShowProfileMenu(
                  (current) =>
                    !current
                );

                setShowNotifications(false);
              }}
              aria-label="Open profile menu"
            >
              <div className="topbar-avatar">
                JT
              </div>

              <div>
                <strong>
                  Sara Therapist
                </strong>

                <span>
                  Speech Therapist
                </span>
              </div>
            </button>

            {showProfileMenu && (
              <div className="topbar-dropdown profile-menu">
                <div className="profile-menu-header">
                  <div className="topbar-avatar large">
                    JT
                  </div>

                  <div>
                    <strong>
                      Sara Therapist
                    </strong>

                    <span>
                      Speech Therapist
                    </span>
                  </div>
                </div>

                <div className="profile-menu-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate("/settings");
                    }}
                  >
                    <Settings size={17} />

                    <span>
                      <strong>
                        Settings
                      </strong>

                      <small>
                        Clinic preferences
                      </small>
                    </span>

                    <ChevronRight
                      size={15}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={
                      toggleDarkMode
                    }
                  >
                    {isDarkMode ? (
                      <Sun size={17} />
                    ) : (
                      <Moon size={17} />
                    )}

                    <span>
                      <strong>
                        {isDarkMode
                          ? "Light Mode"
                          : "Dark Mode"}
                      </strong>

                      <small>
                        Change appearance
                      </small>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      window.alert(
                        "SpeechCare help center will be connected later."
                      );
                    }}
                  >
                    <HelpCircle size={17} />

                    <span>
                      <strong>
                        Help
                      </strong>

                      <small>
                        Support and guidance
                      </small>
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  className="profile-menu-logout"
                  onClick={
                    handleLogout
                  }
                >
                  <LogOut size={17} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showCommandPalette && (
        <div
          className="command-palette-backdrop"
          onClick={() =>
            setShowCommandPalette(false)
          }
        >
          <section
            className="command-palette"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <header className="command-palette-header">
              <Search size={18} />

              <input
                type="search"
                className="command-palette-input"
                value={commandTerm}
                placeholder="Search patients, pages, or actions..."
                onChange={(event) =>
                  setCommandTerm(
                    event.target.value
                  )
                }
              />

              <button
                type="button"
                onClick={() =>
                  setShowCommandPalette(false)
                }
                aria-label="Close command palette"
              >
                <X size={18} />
              </button>
            </header>

            <div className="command-palette-label">
              <span>
                Quick navigation
              </span>

              <small>
                Ctrl + K
              </small>
            </div>

            {commandItems.length ===
            0 ? (
              <div className="command-palette-empty">
                <Search size={26} />

                <strong>
                  No results
                </strong>

                <span>
                  Try another search.
                </span>
              </div>
            ) : (
              <div className="command-palette-list">
                {commandItems.map(
                  (item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() =>
                        openCommandItem(
                          item
                        )
                      }
                    >
                      <div className="command-item-icon">
                        {item.icon}
                      </div>

                      <span>
                        <strong>
                          {item.label}
                        </strong>

                        <small>
                          {item.description}
                        </small>
                      </span>

                      <ChevronRight
                        size={16}
                      />
                    </button>
                  )
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default Topbar;