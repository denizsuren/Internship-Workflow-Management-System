import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";

export default function InternshipAssessmentPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [decision, setDecision] = useState("APPROVED");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadReports = async () => {
      const res = await apiClient.get("/reports/pending-assessments");
      if (cancelled) return;

      setReports(res.data);
      setSelectedReport((current) => current ?? res.data[0] ?? null);
    };

    loadReports();

    return () => {
      cancelled = true;
    };
  }, []);

  const loadReports = async () => {
    const res = await apiClient.get("/reports/pending-assessments");
    setReports(res.data);
    setSelectedReport((current) => current ?? res.data[0] ?? null);
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleAssess = async (e) => {
    e.preventDefault();
    if (!selectedReport) return;

    setMessage("");
    setError("");

    try {
      await apiClient.post(`/reports/${selectedReport.id}/assess`, {
        decision,
        feedback,
      });
      setMessage("Internship assessment saved successfully.");
      setFeedback("");
      setSelectedReport(null);
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Assessment failed");
    }
  };

  return (
    <RolePageShell>
      <div className="admin-topbar">
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>Assess Internships</strong>
          </div>
          <h1 className="admin-page-title">Internship Assessment</h1>
          <p className="admin-page-subtitle">
            Review submitted reports together with supervisor certifications.
          </p>
        </div>

        <div className="student-topbar-actions">
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      {message && <div className="message message-success">{message}</div>}
      {error && <div className="message message-error">{error}</div>}
      {reports.length === 0 && (
        <div className="report-info-banner">
          Only reports with <strong>PENDING</strong> status and completed supervisor
          certification appear here. If this list is empty, complete the supervisor token
          verification and certification flow first.
        </div>
      )}

      <div className="coord-panel-grid">
        <div className="report-card">
          <h2 className="report-card-title">Pending Assessments</h2>

          <div className="report-draft-list">
            {reports.length === 0 && <div>No pending assessments ready for review.</div>}

            {reports.map((report) => (
              <div className="report-draft-card" key={report.id}>
                <div className="report-draft-main">
                  <div className="report-draft-company">{report.companyName}</div>
                  <div className="report-draft-meta">
                    <div>
                      <strong>Student:</strong> #{report.studentId}
                    </div>
                    <div>
                      <strong>Certification:</strong> {report.certificationStatus}
                    </div>
                    <div>
                      <strong>Supervisor Eval:</strong> {report.supervisorEvaluation || "-"}
                    </div>
                  </div>
                </div>

                <div className="report-draft-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => setSelectedReport(report)}
                  >
                    Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="report-card">
          <h2 className="report-card-title">Assessment Form</h2>

          {!selectedReport && (
            <div>Select a pending internship to review its report and certification.</div>
          )}

          {selectedReport && (
            <form onSubmit={handleAssess} className="report-form-grid">
              <div className="report-form-grid-full">
                <div className="report-info-banner">
                  <strong>Report:</strong> {selectedReport.companyName} <br />
                  <strong>Dates:</strong> {selectedReport.startDate} - {selectedReport.endDate} <br />
                  <strong>Report File:</strong> {selectedReport.reportFileName || "-"} <br />
                  <strong>Supervisor Evaluation:</strong> {selectedReport.supervisorEvaluation || "-"} <br />
                  <strong>Supervisor Comments:</strong> {selectedReport.supervisorComment || "-"} <br />
                  <strong>Supervisor Signature:</strong> {selectedReport.supervisorSignature || "-"}
                </div>
              </div>

              <div>
                <label className="report-field-label">Decision</label>
                <select
                  className="form-input"
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                >
                  <option value="APPROVED">Approve</option>
                  <option value="REJECTED">Reject</option>
                </select>
              </div>

              <div className="report-form-grid-full">
                <label className="report-field-label">Coordinator Feedback</label>
                <textarea
                  className="report-textarea"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Short assessment feedback"
                />
              </div>

              <div>
                <button className="btn btn-success" type="submit">
                  Save Assessment
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </RolePageShell>
  );
}
