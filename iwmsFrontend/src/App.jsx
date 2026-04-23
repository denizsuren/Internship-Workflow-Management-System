import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import InternshipReportPage from "./pages/InternshipReportPage";
import SemesterManagementPage from "./pages/SemesterManagementPage";
import SupervisorRequestPage from "./pages/SupervisorRequestPage";
import SupervisorAccessPage from "./pages/SupervisorAccessPage";
import CompanyRegistrationPage from "./pages/CompanyRegistrationPage";
import InternshipAssessmentPage from "./pages/InternshipAssessmentPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/supervisor-access" element={<SupervisorAccessPage />} />
        
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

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

        <Route
          path="/companies"
          element={
            <ProtectedRoute allowedRoles={["STUDENT", "ADMIN", "COORDINATOR"]}>
              <CompanyRegistrationPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/assessments"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "COORDINATOR"]}>
              <InternshipAssessmentPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
