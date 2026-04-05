export default function HomePage() {
  const user = JSON.parse(localStorage.getItem("iwmsUser") || "null");

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>IWMS Demo Home</h1>
      <p>Welcome to the Internship Workflow Management System demo.</p>

      {user ? (
        <div>
          <p><strong>Logged in user:</strong> {user.fullName}</p>
          <p><strong>Role:</strong> {user.role}</p>
        </div>
      ) : (
        <p>No active user session.</p>
      )}

      <ul>
        <li>Login / Authentication</li>
        <li>Internship Report CRUD</li>
        <li>Semester CRUD</li>
        <li>Supervisor Request / Token / OTP</li>
      </ul>
    </div>
  );
}