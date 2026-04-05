import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">IWMS Demo Home</h1>
        <p className="page-subtitle">
          Internship Workflow Management System prototype overview.
        </p>
      </div>

      <div className="card">
        <p>Welcome to the Internship Workflow Management System demo.</p>

        {user ? (
          <div>
            <div className="info-row">
              <span className="info-label">Logged in user:</span>
              <span>{user.fullName}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Role:</span>
              <span>{user.role}</span>
            </div>
          </div>
        ) : (
          <p>No active user session.</p>
        )}

        <ul className="hero-list">
          <li>Login / Authentication</li>
          <li>Internship Report CRUD</li>
          <li>Semester CRUD</li>
          <li>Supervisor Request / Token / OTP</li>
        </ul>
      </div>
    </div>
  );
}