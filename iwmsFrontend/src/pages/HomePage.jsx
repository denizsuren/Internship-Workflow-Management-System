import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";
import { getReadableRole, getShellVariant } from "../utils/roleNavigation.jsx";
import apiClient from "../api/apiClient";

export default function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const variant = getShellVariant(user?.role);
  const topbarClass = variant === "student" ? "student-topbar" : "admin-topbar";

  const [reports, setReports] = useState([]);
  const [supervisorRequests, setSupervisorRequests] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [publishedContent, setPublishedContent] = useState([]);
  const isCoordinatorLike =
      user?.role === "COORDINATOR" || user?.role === "ADMIN";
  const isStudent = user?.role === "STUDENT";

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!user) return;

      try {
        if (isCoordinatorLike) {
          const [reportsRes, requestsRes, semestersRes, contentRes] =
              await Promise.all([
                apiClient.get("/reports"),
                apiClient.get("/supervisor-requests"),
                apiClient.get("/semesters"),
                apiClient.get("/content/published"),
              ]);

          setReports(reportsRes.data || []);
          setSupervisorRequests(requestsRes.data || []);
          setSemesters(semestersRes.data || []);
          setPublishedContent(contentRes.data || []);
        } else if (isStudent) {
          const [reportsRes, requestsRes, contentRes] = await Promise.all([
            apiClient.get("/reports"),
            apiClient.get("/supervisor-requests"),
            apiClient.get("/content/published"),
          ]);

          setReports(reportsRes.data || []);
          setSupervisorRequests(requestsRes.data || []);
          setPublishedContent(contentRes.data || []);
        }
      } catch (err) {
        console.error("Dashboard data could not be loaded", err);
      }
    };

    loadDashboardData();
  }, [user, isCoordinatorLike, isStudent]);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "PENDING":
        return "badge badge-pending";
      case "CERTIFIED":
        return "badge badge-verified";
      case "APPROVED":
      case "COMPLETED":
        return "badge badge-approved";
      case "REJECTED":
      case "EXPIRED":
        return "badge badge-rejected";
      case "VERIFIED":
        return "badge badge-verified";
      case "DRAFT":
      default:
        return "badge badge-draft";
    }
  };

  const activeSemester = useMemo(() => {
    return semesters.find((semester) => semester.status === "ACTIVE");
  }, [semesters]);

  const pendingAssessments = useMemo(() => {
    return reports.filter(
        (report) =>
            report.status === "CERTIFIED" ||
            (report.status === "PENDING" &&
                report.certificationStatus === "CERTIFIED"),
    ).length;
  }, [reports]);

  const pendingSupervisorRequests = useMemo(() => {
    return supervisorRequests.filter((request) => request.status === "PENDING")
        .length;
  }, [supervisorRequests]);

  const completedThisSemester = useMemo(() => {
    return reports.filter((report) => report.status === "APPROVED").length;
  }, [reports]);

  const recentReports = useMemo(() => {
    return reports
        .filter(
            (report) =>
                report.status === "CERTIFIED" ||
                (report.status === "PENDING" &&
                    report.certificationStatus === "CERTIFIED"),
        )
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 3);
  }, [reports]);

  const recentPendingRequests = useMemo(() => {
    return supervisorRequests
        .filter((request) => request.status === "PENDING")
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 2);
  }, [supervisorRequests]);
  const publishedAnnouncements = useMemo(() => {
    return publishedContent
        .filter((item) => item.contentType === "ANNOUNCEMENT")
        .slice(0, 2);
  }, [publishedContent]);

  const publishedFaqs = useMemo(() => {
    return publishedContent
        .filter((item) => item.contentType === "FAQ")
        .slice(0, 2);
  }, [publishedContent]);
  const studentCards = [
    {
      title: "Company Registration",
      text: "Register a new internship company and track approval status.",
      buttonLabel: "Open Companies",
      onClick: () => navigate("/company-registration"),
    },
    {
      title: "Internship Report",
      text: "Create, edit, save, and submit your internship report.",
      buttonLabel: "Open Report",
      onClick: () => navigate("/reports"),
    },
    {
      title: "Supervisor Request",
      text: "Create and track supervisor verification requests.",
      buttonLabel: "Open Requests",
      onClick: () => navigate("/supervisor-requests"),
    },
  ];

  if (isCoordinatorLike) {
    return (
        <RolePageShell>
          <div className={topbarClass}>
            <div>
              <div className="student-breadcrumb">
                IWMS &nbsp;&gt;&nbsp; <strong>Dashboard</strong>
              </div>
              <h1 className="admin-page-title">
                {user?.role === "ADMIN"
                    ? "Admin Dashboard"
                    : "Coordinator Dashboard"}
              </h1>
              <p className="coord-dashboard-subtitle">
                Active{" "}
                {activeSemester
                    ? `${activeSemester.semesterName} ${activeSemester.academicYear}`
                    : "semester not set"}{" "}
                - Overview and pending actions.
              </p>
            </div>

            <div className="student-topbar-actions">
              <button className="btn btn-secondary" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          </div>

          <div className="coord-summary-grid">
            <div className="coord-summary-card" onClick={() => navigate("/assessments")} style={{ cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <div className="coord-summary-icon orange">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#ea580c" }}>Pending</span>
              </div>
              <div className="coord-summary-value">{pendingAssessments}</div>
              <p className="coord-summary-label">Pending Assessments</p>
            </div>

            <div className="coord-summary-card" onClick={() => navigate("/supervisor-requests")} style={{ cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <div className="coord-summary-icon blue">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
                  </svg>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#2563eb" }}>Queue</span>
              </div>
              <div className="coord-summary-value">{pendingSupervisorRequests}</div>
              <p className="coord-summary-label">Pending Supervisor Requests</p>
            </div>

            <div className="coord-summary-card" onClick={() => navigate("/assessments")} style={{ cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <div className="coord-summary-icon green">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#16a34a" }}>Done</span>
              </div>
              <div className="coord-summary-value">{completedThisSemester}</div>
              <p className="coord-summary-label">Completed This Semester</p>
            </div>
          </div>


          <div className="coord-panel-grid">
            <div className="coord-panel">
              <div className="coord-panel-header">
                <h2 className="coord-panel-title">Assessment Queue</h2>{" "}
                <button
                    className="coord-panel-link"
                    onClick={() => navigate("/assessments")}
                >
                  {"Review all ->"}
                </button>
              </div>

              <div className="coord-panel-body">
                <div className="coord-list">
                  {recentReports.length === 0 && (
                      <div>No recent reports found.</div>
                  )}

                  {recentReports.map((report) => (
                      <div className="coord-list-item" key={report.id}>
                        <div className="coord-list-main">
                          <div className="coord-list-title">
                            Student #{report.studentId}
                          </div>
                          <div className="coord-list-sub">
                            {report.companyName || "Unknown company"} -{" "}
                            {report.certificationStatus || "NOT_REQUESTED"}
                          </div>
                        </div>

                        <div>
                      <span className={getStatusBadgeClass(report.status)}>
                        {report.status === "REJECTED"
                            ? "Revision Required"
                            : report.status}
                      </span>
                        </div>
                      </div>
                  ))}
                </div>

                <div className="dashboard-placeholder-note">
                  Certification-aware status tracking is active. Reports marked as
                  CERTIFIED are ready for the upcoming coordinator assessment
                  flow.
                </div>

                <div className="coord-panel-footer">
                  <button
                      className="btn btn-primary coord-review-btn"
                      onClick={() => navigate("/assessments")}
                  >
                    Open Assessments →
                  </button>
                </div>
              </div>
            </div>

            <div className="coord-panel">
              <div className="coord-panel-header">
                <h2 className="coord-panel-title">Pending Supervisor Requests</h2>
                <button
                    className="coord-panel-link"
                    onClick={() => navigate("/supervisor-requests")}
                >
                  {"View all ->"}
                </button>
              </div>

              <div className="coord-panel-body">
                <div className="coord-list">
                  {recentPendingRequests.length === 0 && (
                      <div>No pending supervisor requests.</div>
                  )}

                  {recentPendingRequests.map((request) => (
                      <div className="coord-list-item" key={request.id}>
                        <div className="coord-list-main">
                          <div className="coord-list-title">
                            Student #{request.studentId}
                          </div>
                          <div className="coord-list-sub">
                            {request.supervisorEmail}
                          </div>
                        </div>

                        <div className="coord-list-meta">
                          {request.createdAt
                              ? new Date(request.createdAt).toLocaleDateString()
                              : "Recently"}
                        </div>
                      </div>
                  ))}
                </div>

                <div className="coord-panel-footer">
                  <button
                      className="btn btn-primary coord-review-btn"
                      onClick={() => navigate("/supervisor-requests")}
                  >
                    {"Review Requests ->"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </RolePageShell>
    );
  }

  if (isStudent) {
    return (
        <RolePageShell>
          <div className={topbarClass}>
            <div>
              <div className="student-breadcrumb">
                IWMS &nbsp;&gt;&nbsp; <strong>Dashboard</strong>
              </div>
              <h1 className="admin-page-title">Student Dashboard</h1>
              <p className="admin-page-subtitle">
                Logged in as {user?.fullName} - {getReadableRole(user?.role)}
              </p>
            </div>

            <div className="student-topbar-actions">
              <button className="btn btn-secondary" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          </div>

          <div className="dashboard-badge-row">
          <span className="dashboard-role-badge">
            {getReadableRole(user?.role)}
          </span>
            <span className="dashboard-role-note">
            Your workspace is ready for company registration, report submission,
            and supervisor verification requests.
          </span>
          </div>

          <div className="dashboard-grid">
            {studentCards.map((card) => (
                <div className="dashboard-card" key={card.title}>
                  <h3 className="dashboard-card-title">{card.title}</h3>
                  <p className="dashboard-card-text">{card.text}</p>

                  {card.buttonLabel && (
                      <div className="dashboard-card-actions">
                        <button className="btn btn-primary" onClick={card.onClick}>
                          {card.buttonLabel}
                        </button>
                      </div>
                  )}
                </div>
            ))}
          </div>


          <div className="coord-panel-grid" style={{ marginTop: 24 }}>
            <div className="coord-panel">
              <div className="coord-panel-header">
                <h2 className="coord-panel-title">Latest Announcements</h2>
                <button
                  className="coord-panel-link"
                  onClick={() => navigate("/help-content")}
                >
                  {"View all ->"}
                </button>
              </div>

              <div className="coord-panel-body">
                <div className="coord-list">
                  {publishedAnnouncements.length === 0 && (
                      <div>No published announcements yet.</div>
                  )}

                  {publishedAnnouncements.map((item) => (
                      <div className="coord-list-item" key={item.id}>
                        <div className="coord-list-main">
                          <div className="coord-list-title">{item.title}</div>
                          <div className="coord-list-sub">{item.body}</div>
                        </div>
                      </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="coord-panel">
              <div className="coord-panel-header">
                <h2 className="coord-panel-title">Frequently Asked Questions</h2>
                <button
                  className="coord-panel-link"
                  onClick={() => navigate("/help-content")}
                >
                  {"View all ->"}
                </button>
              </div>

              <div className="coord-panel-body">
                <div className="coord-list">
                  {publishedFaqs.length === 0 && (
                      <div>No published FAQ entries yet.</div>
                  )}

                  {publishedFaqs.map((item) => (
                      <div className="coord-list-item" key={item.id}>
                        <div className="coord-list-main">
                          <div className="coord-list-title">{item.title}</div>
                          <div className="coord-list-sub">{item.body}</div>
                        </div>
                      </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </RolePageShell>
    );
  }

  return (
      <RolePageShell>
        <div className={topbarClass}>
          <div>
            <div className="student-breadcrumb">
              IWMS &nbsp;&gt;&nbsp; <strong>Dashboard</strong>
            </div>
            <h1 className="admin-page-title">Dashboard</h1>
            <p className="admin-page-subtitle">
              Logged in as {user?.fullName} - {getReadableRole(user?.role)}
            </p>
          </div>

          <div className="student-topbar-actions">
            <button className="btn btn-secondary" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3 className="dashboard-card-title">Workspace Ready</h3>
            <p className="dashboard-card-text">
              This role is authenticated, but a dedicated dashboard screen has not
              been designed yet.
            </p>
          </div>

          <div className="dashboard-card">
            <h3 className="dashboard-card-title">Access Restriction</h3>
            <p className="dashboard-card-text">
              Role-based routing is active. You cannot enter screens that are
              outside your role scope.
            </p>
          </div>

          <div className="dashboard-card">
            <h3 className="dashboard-card-title">Next Step</h3>
            <p className="dashboard-card-text">
              The remaining dedicated GUI screens can be attached without changing
              the central shell.
            </p>
          </div>
        </div>
      </RolePageShell>
  );
}
