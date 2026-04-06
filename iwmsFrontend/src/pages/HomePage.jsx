import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RolePageShell from "../components/RolePageShell";
import { getReadableRole, getShellVariant } from "../utils/roleNavigation";

export default function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const variant = getShellVariant(user?.role);
  const topbarClass = variant === "student" ? "student-topbar" : "admin-topbar";

  const cards = useMemo(() => {
    switch (user?.role) {
      case "STUDENT":
        return [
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
          {
            title: "System State",
            text: "JWT authentication, role guards, and database-backed forms are active.",
          },
        ];

      case "COORDINATOR":
        return [
          {
            title: "Semester Management",
            text: "Create and manage internship semesters and deadlines.",
            buttonLabel: "Open Semesters",
            onClick: () => navigate("/semesters"),
          },
          {
            title: "Supervisor Requests",
            text: "Approve or reject supervisor verification requests.",
            buttonLabel: "Open Requests",
            onClick: () => navigate("/supervisor-requests"),
          },
          {
            title: "Coordinator Workspace",
            text: "The dedicated coordinator dashboard GUI will be refined next.",
          },
        ];

      case "ADMIN":
        return [
          {
            title: "Semester Management",
            text: "Manage academic periods and submission deadlines.",
            buttonLabel: "Open Semesters",
            onClick: () => navigate("/semesters"),
          },
          {
            title: "Supervisor Requests",
            text: "Monitor and review verification request flows.",
            buttonLabel: "Open Requests",
            onClick: () => navigate("/supervisor-requests"),
          },
          {
            title: "Administration Workspace",
            text: "Additional administration panels will be added in the next GUI round.",
          },
        ];

      case "SUPERVISOR":
        return [
          {
            title: "Company Supervisor Dashboard",
            text: "This role is reserved for the external token + OTP verification flow.",
          },
          {
            title: "Access Restriction",
            text: "Company supervisors cannot access student or coordinator modules.",
          },
          {
            title: "Next Screen",
            text: "GUI-EXT-02 will be connected here after the global layout cleanup.",
          },
        ];

      case "ADVISOR":
        return [
          {
            title: "Academic Advisor Dashboard",
            text: "Advisor-specific screens are not implemented yet, but routing is ready.",
          },
          {
            title: "Access Restriction",
            text: "Advisor users cannot access student, coordinator, or admin-only modules.",
          },
          {
            title: "Next Iteration",
            text: "Advisor-facing workflows can be added without changing the shell structure.",
          },
        ];

      default:
        return [
          {
            title: "IWMS Dashboard",
            text: "Authenticated workspace is ready.",
          },
        ];
    }
  }, [navigate, user?.role]);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <RolePageShell>
      <div className={topbarClass}>
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>Dashboard</strong>
          </div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-subtitle">
            Logged in as {user?.fullName} · {getReadableRole(user?.role)}
          </p>
        </div>

        <div className="student-topbar-actions">
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="dashboard-badge-row">
        <span className="dashboard-role-badge">{getReadableRole(user?.role)}</span>
        <span className="dashboard-role-note">
          Role-based routing and sidebar navigation are now centralized.
        </span>
      </div>

      <div className="dashboard-grid">
        {cards.map((card) => (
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
    </RolePageShell>
  );
}