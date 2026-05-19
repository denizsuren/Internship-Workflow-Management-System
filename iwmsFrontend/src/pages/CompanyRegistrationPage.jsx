import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

const emptyForm = {
  companyName: "",
  companyDomain: "",
  companyAddress: "",
  city: "",
  website: "",
  companySector: "",
  internshipAvailability: "",
  supervisorName: "",
  supervisorEmail: "",
  phoneNumber: "",
  qualifiedEngineerDeclared: false,
};

export default function CompanyRegistrationPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await apiClient.post("/company-registrations/public", form);
      setMessage(
          `Registration submitted successfully. ${response.data.companyName} is now pending administrator review.`,
      );
      setForm(emptyForm);
    } catch (err) {
      setError(
          err.response?.data?.message || "Company registration could not be submitted.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <div className="login-page company-public-page">
        <div className="login-left" style={{
          background: "linear-gradient(135deg, #1a0533 0%, #0f0e13 50%, #0d1a3a 100%)",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* Dekoratif çemberler */}
          <div style={{
            position: "absolute", top: -80, right: -80,
            width: 300, height: 300, borderRadius: "50%",
            background: "rgba(124,94,240,0.15)",
            pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute", bottom: 60, left: -60,
            width: 200, height: 200, borderRadius: "50%",
            background: "rgba(56,189,248,0.08)",
            pointerEvents: "none",
          }} />

          <div className="login-brand">
            <div className="login-brand-icon">IW</div>
            <div className="login-brand-text">
              <p className="login-brand-title">IWMS</p>
              <p className="login-brand-subtitle">Company Registration Portal</p>
            </div>
          </div>

          <div className="login-hero">
            {/* İkon */}
            <div
                onClick={() => navigate("/")}
                style={{
                  width: 64, height: 64, borderRadius: 18,
                  background: "rgba(124,94,240,0.25)",
                  border: "1px solid rgba(124,94,240,0.4)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 24,
                  cursor: "pointer",
                }}
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none"
                   stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10"/>
              </svg>
            </div>

            <h1 className="login-hero-title">
              Register Your Company for Internship Workflows
            </h1>
            <p className="login-hero-text">
              Company supervisors can submit their organization details for administrator
              review. Once approved, the company domain becomes usable in supervisor
              verification flows.
            </p>

            {/* Steps */}
            <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { n: "01", title: "Submit Details", desc: "Provide company and supervisor information" },
                { n: "02", title: "Admin Review", desc: "Wait for administrator approval" },
                { n: "03", title: "Go Live", desc: "Use approved domain in supervisor verification" },
              ].map((step) => (
                  <div key={step.n} style={{
                    display: "flex", alignItems: "center", gap: 16,
                    padding: "14px 18px", borderRadius: 14,
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    backdropFilter: "blur(4px)",
                  }}>
          <span style={{
            fontSize: 11, fontWeight: 700, color: "#a78bfa",
            letterSpacing: "0.08em", minWidth: 24,
          }}>{step.n}</span>
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, color: "#fff", fontSize: 14 }}>{step.title}</p>
                      <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.55)", marginTop: 2 }}>{step.desc}</p>
                    </div>
                  </div>
              ))}
            </div>
          </div>

          <div className="login-footer-note">
            Only official company domains are accepted. Public email providers are rejected.
          </div>
        </div>
        <div className="login-right">
          <div className="login-panel company-public-panel">
            <h1 className="login-panel-title">Company Registration</h1>
            <p className="login-panel-subtitle">
              Submit the official company details that will be reviewed by the IWMS
              administrator.
            </p>

            <form onSubmit={handleSubmit} className="company-public-form">
              <div className="company-public-grid">
                <div className="login-form-row">
                  <label className="login-form-label">Company Name</label>
                  <input
                      className="form-input"
                      name="companyName"
                      value={form.companyName}
                      onChange={handleChange}
                      placeholder="Example Technology Inc."
                  />
                </div>

                <div className="login-form-row">
                  <label className="login-form-label">Official Domain</label>
                  <input
                      className="form-input"
                      name="companyDomain"
                      value={form.companyDomain}
                      onChange={handleChange}
                      placeholder="example.com"
                  />
                </div>

                <div className="login-form-row company-public-full">
                  <label className="login-form-label">Company Address</label>
                  <input
                      className="form-input"
                      name="companyAddress"
                      value={form.companyAddress}
                      onChange={handleChange}
                      placeholder="Full company address"
                  />
                </div>

                <div className="login-form-row">
                  <label className="login-form-label">City</label>
                  <input
                      className="form-input"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Ankara"
                  />
                </div>

                <div className="login-form-row">
                  <label className="login-form-label">Website</label>
                  <input
                      className="form-input"
                      name="website"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="https://example.com"
                  />
                </div>

                <div className="login-form-row">
                  <label className="login-form-label">Company Sector</label>
                  <input
                      className="form-input"
                      name="companySector"
                      value={form.companySector}
                      onChange={handleChange}
                      placeholder="Software / Defense / Manufacturing"
                  />
                </div>

                <div className="login-form-row">
                  <label className="login-form-label">Internship Availability</label>
                  <input
                      className="form-input"
                      name="internshipAvailability"
                      value={form.internshipAvailability}
                      onChange={handleChange}
                      placeholder="Summer 2026, 2 positions"
                  />
                </div>

                <div className="login-form-row">
                  <label className="login-form-label">Supervisor Name</label>
                  <input
                      className="form-input"
                      name="supervisorName"
                      value={form.supervisorName}
                      onChange={handleChange}
                      placeholder="Jane Doe"
                  />
                </div>

                <div className="login-form-row">
                  <label className="login-form-label">Supervisor Email</label>
                  <input
                      className="form-input"
                      name="supervisorEmail"
                      type="email"
                      value={form.supervisorEmail}
                      onChange={handleChange}
                      placeholder="jane.doe@example.com"
                  />
                </div>

                <div className="login-form-row company-public-full">
                  <label className="login-form-label">Phone Number</label>
                  <input
                      className="form-input"
                      name="phoneNumber"
                      value={form.phoneNumber}
                      onChange={handleChange}
                      placeholder="+90 312 000 00 00"
                  />
                </div>
              </div>

              <label className="company-public-checkbox">
                <input
                    type="checkbox"
                    name="qualifiedEngineerDeclared"
                    checked={form.qualifiedEngineerDeclared}
                    onChange={handleChange}
                />
                <span>
                We declare that a qualified engineer is present in the company for
                internship supervision.
              </span>
              </label>

              <button
                  className="btn btn-primary login-primary-btn"
                  type="submit"
                  disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit Registration"}
              </button>
            </form>

            {message && <div className="message message-success">{message}</div>}
            {error && <div className="message message-error">{error}</div>}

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
                    e.target.style.borderColor = "#7c5ef0";
                    e.target.style.color = "#7c5ef0";
                    e.target.style.background = "#f5f3ff";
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
                  onClick={() => navigate("/login")}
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
                  }}>
                Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
  );
}
