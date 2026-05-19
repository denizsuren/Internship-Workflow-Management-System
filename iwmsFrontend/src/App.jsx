import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import InternshipReportPage from "./pages/InternshipReportPage";
import StatusTrackingPage from "./pages/StatusTrackingPage";
import SemesterManagementPage from "./pages/SemesterManagementPage";
import SupervisorRequestPage from "./pages/SupervisorRequestPage";
import SupervisorAccessPage from "./pages/SupervisorAccessPage";
import CompanyRegistrationPage from "./pages/CompanyRegistrationPage";
import CompanyManagementPage from "./pages/CompanyManagementPage";
import InternshipAssessmentPage from "./pages/InternshipAssessmentPage";
import FaqAnnouncementManagementPage from "./pages/FaqAnnouncementManagementPage";
import UserManagementPage from "./pages/UserManagementPage";
import StudentContentPage from "./pages/StudentContentPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/supervisor-access" element={<SupervisorAccessPage />} />
        <Route path="/company-registration" element={<CompanyRegistrationPage />} />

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
          path="/status"
          element={
            <ProtectedRoute allowedRoles={["STUDENT"]}>
              <StatusTrackingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/help-content"
          element={
            <ProtectedRoute allowedRoles={["STUDENT"]}>
              <StudentContentPage />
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
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <CompanyManagementPage />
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

        <Route
          path="/content-management"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <FaqAnnouncementManagementPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user-management"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <UserManagementPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
