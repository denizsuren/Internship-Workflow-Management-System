import { Link } from "react-router-dom";

export default function NavigationBar() {
  const user = JSON.parse(localStorage.getItem("iwmsUser") || "null");

  const handleLogout = () => {
    localStorage.removeItem("iwmsUser");
    window.location.href = "/login";
  };

  return (
    <nav
      style={{
        display: "flex",
        gap: "12px",
        padding: "16px",
        borderBottom: "1px solid #ddd",
        marginBottom: "24px",
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <Link to="/">Home</Link>
      <Link to="/login">Login</Link>
      <Link to="/reports">Internship Reports</Link>
      <Link to="/semesters">Semesters</Link>
      <Link to="/supervisor-requests">Supervisor Requests</Link>

      <div
        style={{
          marginLeft: "auto",
          display: "flex",
          gap: "12px",
          alignItems: "center",
        }}
      >
        {user ? (
          <>
            <span>
              {user.fullName} ({user.role})
            </span>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <span>Not logged in</span>
        )}
      </div>
    </nav>
  );
}