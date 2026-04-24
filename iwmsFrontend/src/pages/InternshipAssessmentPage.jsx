import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";

const tabs = ["CERTIFIED", "APPROVED", "REJECTED", "ALL"];

export default function InternshipAssessmentPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState("CERTIFIED");
  const [selectedId, setSelectedId] = useState(null);
  const [decision, setDecision] = useState("APPROVED");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function getAssessmentPhaseStatus(report) {
    if (
      report.status === "CERTIFIED" ||
      report.status === "APPROVED" ||
      report.status === "REJECTED"
    ) {
      return report.status;
    }

    if (
      report.status === "PENDING" &&
      report.certificationStatus === "CERTIFIED"
    ) {
      return "CERTIFIED";
    }

    return null;
  }

  const loadReports = async () => {
    try {
      const response = await apiClient.get("/reports");
      const data = (response.data || []).filter((report) => {
        const phaseStatus = getAssessmentPhaseStatus(report);
        return (
          phaseStatus === "CERTIFIED" ||
          phaseStatus === "APPROVED" ||
          phaseStatus === "REJECTED"
        );
      });
      setReports(data);
    } catch (err) {
      setError(err.response?.data?.message || "Assessment records could not be loaded.");
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const filteredReports = useMemo(() => {
    if (activeTab === "ALL") {
      return [...reports].sort(
        (a, b) => new Date(b.assessedAt || b.certifiedAt || b.createdAt || 0) - new Date(a.assessedAt || a.certifiedAt || a.createdAt || 0),
      );
    }

    return reports
      .filter((report) => getAssessmentPhaseStatus(report) === activeTab)
      .sort(
        (a, b) => new Date(b.assessedAt || b.certifiedAt || b.createdAt || 0) - new Date(a.assessedAt || a.certifiedAt || a.createdAt || 0),
      );
  }, [reports, activeTab]);

  useEffect(() => {
    if (filteredReports.length === 0) {
      setSelectedId(null);
      return;
    }

    const exists = filteredReports.some((report) => report.id === selectedId);
    if (!exists) {
      setSelectedId(filteredReports[0].id);
    }
  }, [filteredReports, selectedId]);

  const selectedReport = useMemo(() => {
    return reports.find((report) => report.id === selectedId) || null;
  }, [reports, selectedId]);

  useEffect(() => {
    if (selectedReport?.coordinatorFeedback) {
      setFeedback(selectedReport.coordinatorFeedback);
    } else {
      setFeedback("");
    }
  }, [selectedReport]);

  const counts = useMemo(() => {
    return {
      CERTIFIED: reports.filter((report) => getAssessmentPhaseStatus(report) === "CERTIFIED").length,
      APPROVED: reports.filter((report) => getAssessmentPhaseStatus(report) === "APPROVED").length,
      REJECTED: reports.filter((report) => getAssessmentPhaseStatus(report) === "REJECTED").length,
      ALL: reports.length,
    };
  }, [reports]);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleAssess = async (decisionOverride) => {
    if (!selectedReport) return;

    const nextDecision = decisionOverride || decision;

    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      await apiClient.post(`/reports/${selectedReport.id}/assess`, {
        decision: nextDecision,
        feedback,
      });

      setMessage(
        `Internship for ${selectedReport.companyName} was ${
          nextDecision === "APPROVED" ? "approved" : "rejected"
        } successfully.`,
      );
      setDecision(nextDecision);
      setFeedback("");
      setSelectedId(null);
      await loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Assessment failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = (value) => {
    if (!value) return "Not available";
    return new Date(value).toLocaleString();
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "badge badge-approved";
      case "REJECTED":
        return "badge badge-rejected";
      case "CERTIFIED":
      case "PENDING":
        return "badge badge-pending";
      default:
        return "badge badge-draft";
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

      {message && <div className="message message-success">{message}</div>}
      {error && <div className="message message-error">{error}</div>}

      {reports.length === 0 && (
        <div className="report-info-banner">
          Only reports with <strong>CERTIFIED</strong> status appear here. Complete the
          supervisor certification flow first.
        </div>
      )}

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
                  <div className="assessment-list-title">
                    {report.companyName || "Unknown company"}
                  </div>
                  <div className="assessment-list-subtitle">
                    Student #{report.studentId}
                  </div>
                  <div className="assessment-list-date">
                    {report.certifiedAt
                      ? `Certified ${new Date(report.certifiedAt).toLocaleDateString()}`
                      : `Submitted ${new Date(report.createdAt || 0).toLocaleDateString()}`}
                  </div>
                </div>

                <span className={getStatusBadgeClass(getAssessmentPhaseStatus(report) || report.status)}>
                  {getAssessmentPhaseStatus(report) || report.status}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="assessment-detail-card">
          {!selectedReport && (
            <div className="company-admin-empty">
              Select a report to review assessment details.
            </div>
          )}

          {selectedReport && (
            <>
              <div className="company-admin-detail-header">
                <div>
                  <h2 className="company-admin-detail-title">
                    {selectedReport.companyName}
                  </h2>
                  <p className="company-admin-detail-domain">
                    Student #{selectedReport.studentId}
                  </p>
                </div>

                <span className={getStatusBadgeClass(getAssessmentPhaseStatus(selectedReport) || selectedReport.status)}>
                  {getAssessmentPhaseStatus(selectedReport) || selectedReport.status}
                </span>
              </div>

              <div className="assessment-detail-grid">
                <div className="company-admin-field">
                  <span>Internship Period</span>
                  <strong>
                    {selectedReport.startDate} - {selectedReport.endDate}
                  </strong>
                </div>

                <div className="company-admin-field">
                  <span>Attendance</span>
                  <strong>{selectedReport.attendanceRate}%</strong>
                </div>

                <div className="company-admin-field">
                  <span>Certified By</span>
                  <strong>{selectedReport.certifiedByEmail || "Not available"}</strong>
                </div>

                <div className="company-admin-field">
                  <span>Certified At</span>
                  <strong>{formatDateTime(selectedReport.certifiedAt)}</strong>
                </div>

                <div className="company-admin-field">
                  <span>Certification Method</span>
                  <strong>{selectedReport.certificationMethod || "Not available"}</strong>
                </div>

                <div className="company-admin-field">
                  <span>Signed Document</span>
                  <strong>{selectedReport.signedDocumentName || "Not provided"}</strong>
                </div>
              </div>

              <div className="assessment-document-block">
                <h3 className="assessment-document-title">Internship Result Summary</h3>
                <p className="assessment-document-body">
                  {selectedReport.internshipResultSummary ||
                    selectedReport.supervisorEvaluation ||
                    "No supervisor summary submitted yet."}
                </p>
              </div>

              <div className="assessment-document-block">
                <h3 className="assessment-document-title">Report Evaluation Summary</h3>
                <p className="assessment-document-body">
                  {selectedReport.reportEvaluationSummary ||
                    "No report evaluation submitted yet."}
                </p>
              </div>

              <div className="assessment-document-block">
                <h3 className="assessment-document-title">Supervisor Comments</h3>
                <p className="assessment-document-body">
                  {selectedReport.supervisorComments ||
                    selectedReport.supervisorComment ||
                    "No extra supervisor comments."}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAssess();
                }}
              >
                <div className="assessment-detail-grid">
                  <div>
                    <label className="form-label">Decision</label>
                    <select
                      className="form-input"
                      value={decision}
                      onChange={(e) => setDecision(e.target.value)}
                      disabled={getAssessmentPhaseStatus(selectedReport) !== "CERTIFIED"}
                    >
                      <option value="APPROVED">Approve</option>
                      <option value="REJECTED">Reject</option>
                    </select>
                  </div>
                </div>

                <div className="company-admin-note-block">
                  <label className="form-label">Coordinator Feedback</label>
                  <textarea
                    className="report-textarea company-admin-textarea"
                    value={feedback}
                    onChange={(event) => setFeedback(event.target.value)}
                    placeholder="Write the final coordinator assessment feedback."
                    rows={5}
                    disabled={getAssessmentPhaseStatus(selectedReport) !== "CERTIFIED"}
                  />
                </div>

                {selectedReport.assessedAt && (
                  <div className="assessment-history-box">
                    <strong>Last assessment:</strong>{" "}
                    {selectedReport.assessedByEmail || "Coordinator"} ·{" "}
                    {formatDateTime(selectedReport.assessedAt)}
                  </div>
                )}

                {getAssessmentPhaseStatus(selectedReport) === "CERTIFIED" && (
                  <div className="company-admin-actions">
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => handleAssess("APPROVED")}
                      disabled={isSubmitting}
                    >
                      {isSubmitting && decision === "APPROVED"
                        ? "Saving..."
                        : "Approve Internship"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleAssess("REJECTED")}
                      disabled={isSubmitting}
                    >
                      {isSubmitting && decision === "REJECTED"
                        ? "Saving..."
                        : "Reject Internship"}
                    </button>
                  </div>
                )}
              </form>
            </>
          )}
        </section>
      </div>
    </RolePageShell>
  );
}
