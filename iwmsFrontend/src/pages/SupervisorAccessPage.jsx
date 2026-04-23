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
  const [accessContext, setAccessContext] = useState(null);
  const [certificationForm, setCertificationForm] = useState({
    evaluation: "",
    comments: "",
    signature: "",
  });

  const studentName = accessContext?.studentId
    ? `Student #${accessContext.studentId}`
    : searchParams.get("student") || "Verified Student";
  const companyName = accessContext?.companyName || searchParams.get("company") || "Approved Company";
  const internshipPeriod = searchParams.get("period") || "Current Internship Period";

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

  const loadAccessContext = async (token) => {
    const res = await axios.get(`http://localhost:8080/api/supervisor-requests/access/${token}`);
    setAccessContext(res.data);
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

      await loadAccessContext(accessToken);
      setStep(3);
      setMessage("Verification successful. You can now certify the internship.");
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCertificationChange = (e) => {
    setCertificationForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCertificationSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);
      await axios.post(
        `http://localhost:8080/api/supervisor-requests/access/${accessToken}/certify`,
        certificationForm,
      );
      setStep(4);
      setMessage("Certification submitted successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Certification submission failed");
    } finally {
      setLoading(false);
    }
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
          Hacettepe University - Internship Management System
        </p>

        <div className="external-stepper">
          <div className={stepClass(1)}>
            <span className="external-step-circle">{step > 1 ? "OK" : "1"}</span>
            <span className="external-step-label">Token</span>
          </div>

          <div className="external-step-line" />

          <div className={stepClass(2)}>
            <span className="external-step-circle">{step > 2 ? "OK" : "2"}</span>
            <span className="external-step-label">Verification</span>
          </div>

          <div className="external-step-line" />

          <div className={stepClass(3)}>
            <span className="external-step-circle">{step > 3 ? "OK" : "3"}</span>
            <span className="external-step-label">Certification</span>
          </div>

          <div className="external-step-line" />

          <div className={stepClass(4)}>
            <span className="external-step-circle">4</span>
            <span className="external-step-label">Done</span>
          </div>
        </div>

        {step === 1 && (
          <div className="external-card">
            <div className="external-card-header">
              <div className="external-card-icon blue">-&gt;</div>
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
                Continue -&gt;
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="external-card">
            <div className="external-card-header">
              <div className="external-card-icon purple">OTP</div>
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
          </div>
        )}

        {step === 3 && (
          <div className="external-card">
            <div className="external-card-header">
              <div className="external-card-icon blue">Sign</div>
              <div>
                <h2 className="external-card-title">Internship Certification</h2>
                <p className="external-card-subtitle">
                  Fill the minimum certification details for the demo.
                </p>
              </div>
            </div>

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

            <form onSubmit={handleCertificationSubmit} className="external-form">
              <input
                className="external-input"
                name="evaluation"
                value={certificationForm.evaluation}
                onChange={handleCertificationChange}
                placeholder="Successful / Satisfactory / Passed"
              />

              <textarea
                className="report-textarea"
                name="comments"
                value={certificationForm.comments}
                onChange={handleCertificationChange}
                placeholder="Short supervisor evaluation comments"
              />

              <input
                className="external-input"
                name="signature"
                value={certificationForm.signature}
                onChange={handleCertificationChange}
                placeholder="Supervisor full name / signature text"
              />

              <button
                className="btn btn-primary external-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Certification"}
              </button>
            </form>
          </div>
        )}

        {step === 4 && (
          <div className="external-card external-success-card">
            <div className="external-success-icon">OK</div>

            <h2 className="external-card-title">Certification Submitted</h2>
            <p className="external-card-subtitle centered">
              Identity verified and the internship certification has been recorded.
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
              onClick={() => navigate("/login")}
            >
              Return to Login -&gt;
            </button>
          </div>
        )}

        {message && <div className="message message-success">{message}</div>}
        {error && <div className="message message-error">{error}</div>}

        <div className="external-footer-note">
          This portal is designed for secure, one-time access. No account registration is
          required.
        </div>
      </div>
    </div>
  );
}
