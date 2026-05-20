import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/ThemeContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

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
      <div className="login-left" style={{
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Arka plan resmi */}
        <img
          src="/hacettepe.jpg"
          alt=""
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 0,
          }}
        />
        {/* Dumanlı overlay */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(135deg, rgba(15,30,120,0.85) 0%, rgba(10,10,40,0.80) 100%)",
          zIndex: 1,
        }} />

        {/* Brand */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div className="login-brand">
            <div className="login-brand-icon" style={{
              width: 42, height: 42, borderRadius: 12,
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.25)",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              overflow: "hidden", gap: 1,
            }}>
              <svg width="20" height="12" viewBox="0 0 26 15" fill="none">
                <rect x="11" y="0" width="4" height="10" rx="2" fill="white"/>
                <rect x="6" y="0" width="14" height="3.5" rx="1.75" fill="white" opacity="0.7"/>
                <rect x="6" y="6.5" width="14" height="3.5" rx="1.75" fill="white" opacity="0.7"/>
                <circle cx="21" cy="2" r="2" fill="white" opacity="0.4"/>
              </svg>
              <span style={{
                fontSize: 7, fontWeight: 900, color: "white",
                letterSpacing: "0.08em", lineHeight: 1,
              }}>
                IWMS
              </span>
            </div>
            <div className="login-brand-text">
              <p className="login-brand-title">IWMS</p>
              <p className="login-brand-subtitle">Hacettepe University</p>
            </div>
          </div>
        </div>

        {/* Hero */}
        <div className="login-hero" style={{ position: "relative", zIndex: 2 }}>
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

        {/* Footer */}
        <div className="login-footer-note" style={{ position: "relative", zIndex: 2 }}>
          © 2026 Hacettepe University · Computer Engineering Department
        </div>
      </div>

      <div className="login-right" style={{ position: "relative" }}>
        {/* Theme toggle */}
        <div style={{ position: "absolute", top: 20, right: 20 }}>
          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            style={{
              width: 36, height: 36, borderRadius: 8,
              border: "1px solid #e5e7eb",
              background: "#ffffff",
              cursor: "pointer", fontSize: 16,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>

        <div className="login-panel">
          <h1 className="login-panel-title">Log In</h1>
          <p className="login-panel-subtitle">
            Students and staff can log in with seeded demo accounts for the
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
              Log In
            </button>

            <div className="login-alert-slot" aria-live="polite">
              {error && (
                <div className="login-error-alert" role="alert">
                  <span className="login-error-icon" aria-hidden="true">
                    !
                  </span>
                  <span>{error}</span>
                </div>
              )}
            </div>
          </form>

          <div className="login-helper-box">
            <strong>Demo accounts:</strong> Use <code>student@iwms.local</code>,{" "}
            <code>coordinator@iwms.local</code>, or{" "}
            <code>admin@iwms.local</code> with password <code>1234</code>.
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginTop: 16,
          }}>
            <button
              type="button"
              onClick={() => navigate("/supervisor-access")}
              style={{
                padding: "12px 16px",
                borderRadius: 12,
                border: "1.5px solid #d1d5db",
                background: "#ffffff",
                color: "#374151",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
                transition: "all 0.15s",
                width: "100%",
              }}
              onMouseEnter={e => {
                e.target.style.borderColor = "#4338ca";
                e.target.style.color = "#4338ca";
                e.target.style.background = "#eef2ff";
              }}
              onMouseLeave={e => {
                e.target.style.borderColor = "#d1d5db";
                e.target.style.color = "#374151";
                e.target.style.background = "#ffffff";
              }}
            >
              Supervisor Access
            </button>

            <button
              type="button"
              onClick={() => navigate("/company-registration")}
              style={{
                padding: "12px 16px",
                borderRadius: 12,
                border: "1.5px solid #d1d5db",
                background: "#ffffff",
                color: "#374151",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
                transition: "all 0.15s",
                width: "100%",
              }}
              onMouseEnter={e => {
                e.target.style.borderColor = "#4338ca";
                e.target.style.color = "#4338ca";
                e.target.style.background = "#eef2ff";
              }}
              onMouseLeave={e => {
                e.target.style.borderColor = "#d1d5db";
                e.target.style.color = "#374151";
                e.target.style.background = "#ffffff";
              }}
            >
              Register Company
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
