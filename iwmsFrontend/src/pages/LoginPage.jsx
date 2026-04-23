import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("student@iwms.local");
  const [password, setPassword] = useState("1234");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div>
          <div className="login-brand">
            <div className="login-brand-icon">I</div>
            <div className="login-brand-text">
              <p className="login-brand-title">IWMS</p>
              <p className="login-brand-subtitle">Hacettepe University</p>
            </div>
          </div>
        </div>

        <div className="login-hero">
          <h1 className="login-hero-title">
            Manage Your Internship Processes Effortlessly
          </h1>

          <p className="login-hero-text">
            Track applications, report submissions, semester settings,
            supervisor approvals, and validation workflows from a single
            platform.
          </p>

          <div className="login-stats">
            <div className="login-stat-card">
              <p className="login-stat-value">284</p>
              <p className="login-stat-label">Active Internship Records</p>
            </div>

            <div className="login-stat-card">
              <p className="login-stat-value">132</p>
              <p className="login-stat-label">Approved Companies</p>
            </div>

            <div className="login-stat-card">
              <p className="login-stat-value">2025–2026</p>
              <p className="login-stat-label">Current Academic Cycle</p>
            </div>

            <div className="login-stat-card">
              <p className="login-stat-value">4+</p>
              <p className="login-stat-label">Primary User Roles</p>
            </div>
          </div>
        </div>

        <div className="login-footer-note">
          © 2026 Hacettepe University · Computer Engineering Department
        </div>
      </div>

      <div className="login-right">
        <div className="login-panel">
          <h1 className="login-panel-title">Sign In</h1>
          <p className="login-panel-subtitle">
            Students and staff can sign in with seeded demo accounts for the
            current prototype.
          </p>

          <form onSubmit={handleLogin}>
            <div className="login-form-row">
              <label className="login-form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                placeholder="example@iwms.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="login-form-row">
              <label className="login-form-label">Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="login-checkbox-row">
              <label className="login-checkbox-left">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="login-link-btn"
                onClick={() =>
                  setError(
                    "Password recovery is not implemented in the current prototype.",
                  )
                }
              >
                Forgot Password?
              </button>
            </div>

            <button className="btn btn-primary login-primary-btn" type="submit">
              Sign In
            </button>
          </form>

          {error && <div className="message message-error">{error}</div>}

          <div className="login-helper-box">
            <strong>Demo accounts:</strong> Use <code>student@iwms.local</code>,{" "}
            <code>coordinator@iwms.local</code>, or{" "}
            <code>admin@iwms.local</code> with password <code>1234</code>.
          </div>

          <div className="login-portal-link-wrap">
            <button
              type="button"
              className="btn btn-secondary login-portal-link-btn"
              onClick={() => navigate("/supervisor-access")}
            >
              Company Supervisor? Use Access Portal
            </button>

            <button
              type="button"
              className="btn btn-secondary login-portal-link-btn"
              onClick={() => navigate("/company-registration")}
            >
              New Company? Register Here
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
}
