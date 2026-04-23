import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import RolePageShell from "../components/RolePageShell";
import { useAuth } from "../context/AuthContext";
import apiClient from "../api/apiClient";

const tabs = ["CERTIFIED", "APPROVED", "REJECTED", "ALL"];

export default function InternshipAssessmentPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState("CERTIFIED");
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadReports = async () => {
    try {
      const response = await apiClient.get("/reports");
      setReports(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Assessment records could not be loaded.");
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const filteredReports = useMemo(() => {
    if (activeTab === "ALL") {
      return [...reports].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return reports
      .filter((report) => report.status === activeTab)
      .sort((a, b) => new Date(b.certifiedAt || b.createdAt || 0) - new Date(a.certifiedAt || a.createdAt || 0));
  }, [reports, activeTab]);

  useEffect(() => {
    if (filteredReports.length === 0) {
      setSelectedId(null);
      return;
    }

    const selectedExists = filteredReports.some((report) => report.id === selectedId);
    if (!selectedExists) {
      setSelectedId(filteredReports[0].id);
    }
  }, [filteredReports, selectedId]);

  const selectedReport = useMemo(() => {
    return reports.find((report) => report.id === selectedId) || null;
  }, [reports, selectedId]);

  useEffect(() => {
    setFeedback(selectedReport?.assessmentFeedback || "");
  }, [selectedReport]);

  const counts = useMemo(() => {
    return {
      CERTIFIED: reports.filter((report) => report.status === "CERTIFIED").length,
      APPROVED: reports.filter((report) => report.status === "APPROVED").length,
      REJECTED: reports.filter((report) => report.status === "REJECTED").length,
      ALL: reports.length,
    };
  }, [reports]);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleDecision = async (decision) => {
    if (!selectedReport) return;

    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await apiClient.post(`/reports/${selectedReport.id}/assessment`, {
        decision,
        feedback,
      });

      setMessage(
        `Report for ${response.data.companyName} was ${decision === "APPROVED" ? "approved" : "rejected"} successfully.`,
      );
      await loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Assessment decision could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = (value) => {
    if (!value) return "Not available";
    return new Date(value).toLocaleString();
  };

  return (
    <RolePageShell>
      <div className="admin-topbar">
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>Internship Assessments</strong>
          </div>
          <h1 className="admin-page-title">Internship Assessment</h1>
          <p className="coord-dashboard-subtitle">
            Review certified internship reports, record final decisions, and provide coordinator feedback.
          </p>
        </div>

        <div className="student-topbar-actions">
          <div className="company-admin-summary-chip">
            Ready for assessment: <strong>{counts.CERTIFIED}</strong>
          </div>
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="assessment-grid">
        <section className="assessment-list-card">
          <div className="company-admin-tabs">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`company-admin-tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab} ({counts[tab]})
              </button>
            ))}
          </div>

          <div className="assessment-list">
            {filteredReports.length === 0 && (
              <div className="company-admin-empty">No internship reports in this view.</div>
            )}

            {filteredReports.map((report) => (
              <button
                key={report.id}
                type="button"
                className={`assessment-list-item ${report.id === selectedId ? "selected" : ""}`}
                onClick={() => setSelectedId(report.id)}
              >
                <div>
                  <div className="assessment-list-title">{report.companyName || "Unknown company"}</div>
                  <div className="assessment-list-subtitle">Student #{report.studentId}</div>
                  <div className="assessment-list-date">
                    {report.certifiedAt
                      ? `Certified ${new Date(report.certifiedAt).toLocaleDateString()}`
                      : `Submitted ${new Date(report.createdAt || 0).toLocaleDateString()}`}
                  </div>
                </div>

                <span className={`company-admin-status status-${report.status.toLowerCase()}`}>
                  {report.status}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="assessment-detail-card">
          {!selectedReport && (
            <div className="company-admin-empty">Select a report to review assessment details.</div>
          )}

          {selectedReport && (
            <>
              <div className="company-admin-detail-header">
                <div>
                  <h2 className="company-admin-detail-title">{selectedReport.companyName}</h2>
                  <p className="company-admin-detail-domain">Student #{selectedReport.studentId}</p>
                </div>

                <span className={`company-admin-status status-${selectedReport.status.toLowerCase()}`}>
                  {selectedReport.status}
                </span>
              </div>

              <div className="assessment-detail-grid">
                <div className="company-admin-field">
                  <span>Internship Period</span>
                  <strong>{selectedReport.startDate} - {selectedReport.endDate}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Attendance</span>
                  <strong>{selectedReport.attendanceRate}%</strong>
                </div>
                <div className="company-admin-field">
                  <span>Certified By</span>
                  <strong>{selectedReport.certifiedByEmail || "Not certified yet"}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Certified At</span>
                  <strong>{formatDateTime(selectedReport.certifiedAt)}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Certification Method</span>
                  <strong>{selectedReport.certificationMethod || "Not certified yet"}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Signed Document</span>
                  <strong>{selectedReport.signedDocumentName || "Not provided"}</strong>
                </div>
              </div>

              <div className="assessment-document-block">
                <h3 className="assessment-document-title">Internship Result Summary</h3>
                <p className="assessment-document-body">
                  {selectedReport.internshipResultSummary || "No supervisor summary submitted yet."}
                </p>
              </div>

              <div className="assessment-document-block">
                <h3 className="assessment-document-title">Report Evaluation Summary</h3>
                <p className="assessment-document-body">
                  {selectedReport.reportEvaluationSummary || "No report evaluation submitted yet."}
                </p>
              </div>

              <div className="assessment-document-block">
                <h3 className="assessment-document-title">Supervisor Comments</h3>
                <p className="assessment-document-body">
                  {selectedReport.supervisorComments || "No extra supervisor comments."}
                </p>
              </div>

              <div className="company-admin-note-block">
                <label className="form-label">Coordinator Feedback</label>
                <textarea
                  className="report-textarea company-admin-textarea"
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  placeholder="Write the final coordinator assessment feedback."
                  rows={5}
                  disabled={selectedReport.status !== "CERTIFIED"}
                />
              </div>

              {selectedReport.assessedAt && (
                <div className="assessment-history-box">
                  <strong>Last assessment:</strong> {selectedReport.assessedByEmail} ·{" "}
                  {formatDateTime(selectedReport.assessedAt)}
                </div>
              )}

              {message && <div className="message message-success">{message}</div>}
              {error && <div className="message message-error">{error}</div>}

              {selectedReport.status === "CERTIFIED" && (
                <div className="company-admin-actions">
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => handleDecision("APPROVED")}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Saving..." : "Approve Internship"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDecision("REJECTED")}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Saving..." : "Reject Internship"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </RolePageShell>
  );
}
