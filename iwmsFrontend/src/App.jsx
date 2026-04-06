import { BrowserRouter, Routes, Route } from "react-router-dom";
import NavigationBar from "./components/NavigationBar";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import InternshipReportPage from "./pages/InternshipReportPage";
import SemesterManagementPage from "./pages/SemesterManagementPage";
import SupervisorRequestPage from "./pages/SupervisorRequestPage";

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <NavigationBar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <InternshipReportPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/semesters"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "COORDINATOR"]}>
                <SemesterManagementPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/supervisor-requests"
            element={
              <ProtectedRoute allowedRoles={["STUDENT", "ADMIN", "COORDINATOR"]}>
                <SupervisorRequestPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;