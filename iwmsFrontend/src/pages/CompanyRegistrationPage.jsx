import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

const emptyForm = {
  companyName: "",
  companyDomain: "",
  companyAddress: "",
  city: "",
  website: "",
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
      <div className="login-left">
        <div className="login-brand">
          <div className="login-brand-icon">I</div>
          <div className="login-brand-text">
            <p className="login-brand-title">IWMS</p>
            <p className="login-brand-subtitle">Company Registration Portal</p>
          </div>
        </div>

        <div className="login-hero">
          <h1 className="login-hero-title">
            Register Your Company for Internship Workflows
          </h1>
          <p className="login-hero-text">
            Company supervisors can submit their organization details for administrator
            review. Once approved, the company domain becomes usable in supervisor
            verification flows.
          </p>

          <div className="company-public-highlights">
            <div className="login-stat-card">
              <p className="login-stat-value">Step 1</p>
              <p className="login-stat-label">Provide company and supervisor details</p>
            </div>

            <div className="login-stat-card">
              <p className="login-stat-value">Step 2</p>
              <p className="login-stat-label">Wait for administrator approval</p>
            </div>

            <div className="login-stat-card">
              <p className="login-stat-value">Step 3</p>
              <p className="login-stat-label">
                Use approved domain in supervisor verification
              </p>
            </div>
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

          <div className="company-public-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/supervisor-access")}
            >
              Go to Supervisor Access
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/login")}
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}