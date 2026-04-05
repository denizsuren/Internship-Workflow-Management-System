import { BrowserRouter, Routes, Route } from "react-router-dom";
import NavigationBar from "./components/NavigationBar";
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
          <Route path="/reports" element={<InternshipReportPage />} />
          <Route path="/semesters" element={<SemesterManagementPage />} />
          <Route path="/supervisor-requests" element={<SupervisorRequestPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;