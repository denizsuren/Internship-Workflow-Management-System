import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavigationBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getLinkClass = ({ isActive }) =>
    isActive ? "topbar-link active" : "topbar-link";

  return (
    <nav className="topbar">
      <div className="topbar-links">
        <NavLink to="/" className={getLinkClass}>
          Home
        </NavLink>

        {!user && (
          <NavLink to="/login" className={getLinkClass}>
            Login
          </NavLink>
        )}

        {user?.role === "STUDENT" && (
          <>
            <NavLink to="/reports" className={getLinkClass}>
              Internship Reports
            </NavLink>
            <NavLink to="/supervisor-requests" className={getLinkClass}>
              Supervisor Requests
            </NavLink>
          </>
        )}

        {(user?.role === "ADMIN" || user?.role === "COORDINATOR") && (
          <>
            <NavLink to="/semesters" className={getLinkClass}>
              Semesters
            </NavLink>
            <NavLink to="/supervisor-requests" className={getLinkClass}>
              Supervisor Requests
            </NavLink>
          </>
        )}
      </div>

      <div className="topbar-user">
        {user ? (
          <>
            <span>
              {user.fullName} ({user.role})
            </span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <span>Not logged in</span>
        )}
      </div>
    </nav>
  );
}