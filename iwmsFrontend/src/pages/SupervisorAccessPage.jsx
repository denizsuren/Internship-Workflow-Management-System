import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

export default function SupervisorAccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [accessToken, setAccessToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const studentName = searchParams.get("student") || "Verified Student";
  const companyName = searchParams.get("company") || "Approved Company";
  const internshipPeriod =
    searchParams.get("period") || "Current Internship Period";

  useEffect(() => {
    const tokenFromUrl = searchParams.get("token");
    if (tokenFromUrl) {
      setAccessToken(tokenFromUrl);
    }
  }, [searchParams]);

  const handleContinue = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!accessToken.trim()) {
      setError("Please enter the access token sent to your email.");
      return;
    }

    setStep(2);
    setMessage("Token captured. Please enter the 6-digit verification code.");
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!otpCode.trim()) {
      setError("Please enter the OTP code.");
      return;
    }

    try {
      setLoading(true);

      await axios.post("http://localhost:8080/api/supervisor-requests/verify", {
        accessToken,
        otpCode,
      });

      setStep(3);
      setMessage("Verification successful. External supervisor access approved.");
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  const handleResendPlaceholder = () => {
    setError("");
    setMessage(
      "Resend verification code is not implemented in the current prototype. Use the OTP issued during coordinator approval.",
    );
  };

  const stepClass = (targetStep) => {
    if (step > targetStep) return "external-step done";
    if (step === targetStep) return "external-step active";
    return "external-step";
  };

  return (
    <div className="external-access-page">
      <div className="external-access-panel">
        <div className="external-access-logo">I</div>

        <h1 className="external-access-title">Supervisor Access Portal</h1>
        <p className="external-access-subtitle">
          Hacettepe University — Internship Management System
        </p>

        <div className="external-stepper">
          <div className={stepClass(1)}>
            <span className="external-step-circle">{step > 1 ? "✓" : "1"}</span>
            <span className="external-step-label">Token</span>
          </div>

          <div className="external-step-line" />

          <div className={stepClass(2)}>
            <span className="external-step-circle">{step > 2 ? "✓" : "2"}</span>
            <span className="external-step-label">Verification</span>
          </div>

          <div className="external-step-line" />

          <div className={stepClass(3)}>
            <span className="external-step-circle">3</span>
            <span className="external-step-label">Access</span>
          </div>
        </div>

        {step === 1 && (
          <div className="external-card">
            <div className="external-card-header">
              <div className="external-card-icon blue">↗</div>
              <div>
                <h2 className="external-card-title">Token Entry</h2>
                <p className="external-card-subtitle">
                  The token found in your invitation email link
                </p>
              </div>
            </div>

            <form onSubmit={handleContinue} className="external-form">
              <input
                className="external-input"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder="XXXX-XXXXX-XXXX"
              />

              <div className="external-hint">
                Use the access token delivered by the coordinator approval flow.
              </div>

              <button className="btn btn-primary external-btn" type="submit">
                Continue →
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="external-card">
            <div className="external-card-header">
              <div className="external-card-icon purple">🛡</div>
              <div>
                <h2 className="external-card-title">Verification Code</h2>
                <p className="external-card-subtitle">
                  6-digit code sent to your email
                </p>
              </div>
            </div>

            <form onSubmit={handleVerify} className="external-form">
              <input
                className="external-input"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="000000"
              />

              <div className="external-hint">
                Enter the one-time password issued together with the token.
              </div>

              <button
                className="btn btn-primary external-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify"}
              </button>
            </form>

            <div className="external-secondary-actions">
              <button
                type="button"
                className="external-link-button"
                onClick={handleResendPlaceholder}
              >
                Resend Verification Code
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="external-card external-success-card">
            <div className="external-success-icon">✓</div>

            <h2 className="external-card-title">Access Approved</h2>
            <p className="external-card-subtitle centered">
              Identity verified. You may now begin filling out the internship
              documents.
            </p>

            <div className="external-summary-box">
              <div className="external-summary-row">
                <span>Student</span>
                <strong>{studentName}</strong>
              </div>

              <div className="external-summary-row">
                <span>Company</span>
                <strong>{companyName}</strong>
              </div>

              <div className="external-summary-row">
                <span>Internship Period</span>
                <strong>{internshipPeriod}</strong>
              </div>
            </div>

            <button
              className="btn btn-primary external-btn"
              onClick={handleBackToLogin}
            >
              Go to Dashboard →
            </button>
          </div>
        )}

        {message && <div className="message message-success">{message}</div>}
        {error && <div className="message message-error">{error}</div>}

        <div className="external-footer-note">
          This portal is designed for secure, one-time access. No account
          registration is required.
        </div>
      </div>
    </div>
  );
}

