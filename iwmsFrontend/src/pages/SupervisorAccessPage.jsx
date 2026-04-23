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
  const [certificationSubmitted, setCertificationSubmitted] = useState(false);
  const [certificationContext, setCertificationContext] = useState(null);
  const [certificationForm, setCertificationForm] = useState({
    internshipResultSummary: "",
    reportEvaluationSummary: "",
    supervisorComments: "",
    certificationMethod: "E_SIGNATURE",
    signedDocumentName: "",
  });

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

  const loadCertificationContext = async (token) => {
    const response = await axios.get("http://localhost:8080/api/supervisor-certification/context", {
      params: { token },
    });

    setCertificationContext(response.data);

    const isAlreadyCertified =
      response.data.reportStatus === "CERTIFIED" ||
      response.data.reportStatus === "APPROVED" ||
      response.data.reportStatus === "REJECTED";

    setCertificationSubmitted(isAlreadyCertified);
    return response.data;
  };

  const handleContinue = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!accessToken.trim()) {
      setError("Please enter the access token sent to your email.");
      return;
    }

    loadCertificationContext(accessToken.trim())
      .then((context) => {
        setStep(3);
        if (context.reportStatus === "CERTIFIED") {
          setMessage("Certification was already submitted for this internship report.");
        } else {
          setMessage("Token already verified. You can continue with certification.");
        }
      })
      .catch((err) => {
        const nextMessage =
          err.response?.data?.message || "Token validation could not be completed.";

        if (nextMessage === "Verify the token and OTP before opening the certification form") {
          setStep(2);
          setMessage("Token captured. Please enter the 6-digit verification code.");
          return;
        }

        setError(nextMessage);
      });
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

      await loadCertificationContext(accessToken.trim());
      setStep(3);
      setMessage("Verification successful. You can now certify the internship documents.");
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCertificationChange = (e) => {
    const { name, value } = e.target;
    setCertificationForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCertificationSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);
      const response = await axios.post("http://localhost:8080/api/supervisor-certification/submit", {
        accessToken,
        ...certificationForm,
      });

      setCertificationContext(response.data);
      setCertificationSubmitted(true);
      setMessage("Certification submitted successfully. The coordinator can now review the internship record.");
    } catch (err) {
      setError(err.response?.data?.message || "Certification submission failed");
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

  const displayStudentName = certificationContext?.studentName || studentName;
  const displayCompanyName = certificationContext?.companyName || companyName;
  const displayInternshipPeriod = certificationContext?.startDate && certificationContext?.endDate
    ? `${certificationContext.startDate} - ${certificationContext.endDate}`
    : internshipPeriod;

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
            <span className="external-step-label">Certification</span>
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
          <>
            {!certificationSubmitted && (
              <div className="external-card">
                <div className="external-card-header">
                  <div className="external-card-icon blue">✓</div>
                  <div>
                    <h2 className="external-card-title">Certification Form</h2>
                    <p className="external-card-subtitle">
                      Complete the internship result and report evaluation documents before final submission.
                    </p>
                  </div>
                </div>

                <div className="external-summary-box">
                  <div className="external-summary-row">
                    <span>Student</span>
                    <strong>{displayStudentName}</strong>
                  </div>

                  <div className="external-summary-row">
                    <span>Company</span>
                    <strong>{displayCompanyName}</strong>
                  </div>

                  <div className="external-summary-row">
                    <span>Internship Period</span>
                    <strong>{displayInternshipPeriod}</strong>
                  </div>
                </div>

                <form onSubmit={handleCertificationSubmit} className="external-form">
                  <textarea
                    className="external-textarea"
                    name="internshipResultSummary"
                    value={certificationForm.internshipResultSummary}
                    onChange={handleCertificationChange}
                    placeholder="Summarize the internship result document."
                  />

                  <textarea
                    className="external-textarea"
                    name="reportEvaluationSummary"
                    value={certificationForm.reportEvaluationSummary}
                    onChange={handleCertificationChange}
                    placeholder="Summarize the internship report evaluation document."
                  />

                  <textarea
                    className="external-textarea"
                    name="supervisorComments"
                    value={certificationForm.supervisorComments}
                    onChange={handleCertificationChange}
                    placeholder="Optional supervisor comments."
                  />

                  <select
                    className="external-select"
                    name="certificationMethod"
                    value={certificationForm.certificationMethod}
                    onChange={handleCertificationChange}
                  >
                    <option value="E_SIGNATURE">Electronic Signature</option>
                    <option value="SIGNED_UPLOAD">Signed / Stamped Upload</option>
                  </select>

                  {certificationForm.certificationMethod === "SIGNED_UPLOAD" && (
                    <input
                      className="external-input external-input-left"
                      name="signedDocumentName"
                      value={certificationForm.signedDocumentName}
                      onChange={handleCertificationChange}
                      placeholder="signed-result-and-evaluation.pdf"
                    />
                  )}

                  <div className="external-hint">
                    Both evaluation documents must be completed. If you choose signed upload,
                    provide the file name of the scanned signed document.
                  </div>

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

            {certificationSubmitted && (
              <div className="external-card external-success-card">
                <div className="external-success-icon">✓</div>

                <h2 className="external-card-title">Certification Submitted</h2>
                <p className="external-card-subtitle centered">
                  The internship certification documents were completed successfully. The coordinator can now continue with final assessment.
                </p>

                <div className="external-summary-box">
                  <div className="external-summary-row">
                    <span>Student</span>
                    <strong>{displayStudentName}</strong>
                  </div>

                  <div className="external-summary-row">
                    <span>Company</span>
                    <strong>{displayCompanyName}</strong>
                  </div>

                  <div className="external-summary-row">
                    <span>Internship Period</span>
                    <strong>{displayInternshipPeriod}</strong>
                  </div>

                  <div className="external-summary-row">
                    <span>Certification Method</span>
                    <strong>{certificationContext?.certificationMethod || certificationForm.certificationMethod}</strong>
                  </div>
                </div>

                <button
                  className="btn btn-primary external-btn"
                  onClick={handleBackToLogin}
                >
                  Back to Login →
                </button>
              </div>
            )}
          </>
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
