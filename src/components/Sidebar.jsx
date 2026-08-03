import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  Waves,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

const menuItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Patients",
    path: "/patients",
    icon: Users,
  },
  {
    label: "Appointments",
    path: "/appointments",
    icon: CalendarDays,
  },
  {
    label: "Payments",
    path: "/payments",
    icon: CreditCard,
  },
];

function Sidebar({
  isOpen,
  onClose,
}) {
  const navigate = useNavigate();

  function handleLogout() {
    navigate("/login");
  }

  return (
    <>
      <button
        type="button"
        className={`sidebar-overlay ${
          isOpen ? "show" : ""
        }`}
        aria-label="Close menu"
        onClick={onClose}
      />

      <aside
        className={`sidebar ${
          isOpen ? "open" : ""
        }`}
      >
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Waves size={26} />
          </div>

          <div>
            <h1>SpeechCare</h1>
            <p>Therapy workspace</p>
          </div>
        </div>

        <span className="sidebar-label">
          Workspace
        </span>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${
                    isActive ? "active" : ""
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${
                isActive ? "active" : ""
              }`
            }
          >
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>

          <div className="sidebar-user">
            <div className="sidebar-avatar">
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

            <button
              type="button"
              aria-label="Log out"
              onClick={handleLogout}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;