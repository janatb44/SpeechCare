import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import PatientProfile from "./pages/PatientProfile";
import Appointments from "./pages/Appointments";
import Payments from "./pages/Payments";
import Settings from "./pages/Settings";

import ProtectedRoute from "./components/ProtectedRoute";
import {
  SettingsProvider,
} from "./context/SettingsContext";

function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>

        {/* Redirect root */}
        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        {/* Public route */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/patients"
            element={<Patients />}
          />

          <Route
            path="/patients/:patientId"
            element={<PatientProfile />}
          />

          <Route
            path="/appointments"
            element={<Appointments />}
          />

          <Route
            path="/payments"
            element={<Payments />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />

        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
        </SettingsProvider>

  );
}

export default App;