import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";

const tabs = ["CERTIFIED", "APPROVED", "REJECTED", "ALL"];

const parseIsoDate = (value) => {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(Date.UTC(year, month - 1, day));
};

const countWorkingDays = (startValue, endValue) => {
  const startDate = parseIsoDate(startValue);
  const endDate = parseIsoDate(endValue);

  if (!startDate || !endDate) {
    return null;
  }

  if (endDate < startDate) {
    return 0;
  }

  let workingDays = 0;
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const day = currentDate.getUTCDay();

    if (day !== 0 && day !== 6) {
      workingDays += 1;
    }

    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  return workingDays;
};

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

  const handleAssess = async () => {
    if (!selectedReport) return;

    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      await apiClient.post(`/reports/${selectedReport.id}/assess`, {
        decision,
        feedback,
      });

      setMessage(
          `Internship for ${selectedReport.companyName} was ${
              decision === "APPROVED" ? "approved" : "rejected"
          } successfully.`,
      );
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

  const buildComplianceChecks = (report) => {
    if (!report) {
      return [];
    }

    const internshipDays = countWorkingDays(report.startDate, report.endDate);

    return [
      {
        label: "Report submission completed",
        passed: Boolean(report.submitted),
        detail: report.submitted ? "Student submitted the internship report." : "Report has not been submitted.",
      },
      {
        label: "Minimum internship duration met",
        passed: internshipDays !== null && internshipDays >= 20,
        detail: internshipDays !== null ? `${internshipDays} working days recorded.` : "Internship dates are missing.",
      },
      {
        label: "Attendance threshold met",
        passed: typeof report.attendanceRate === "number" && report.attendanceRate >= 80,
        detail: typeof report.attendanceRate === "number"
          ? `${report.attendanceRate}% attendance recorded.`
          : "Attendance information is missing.",
      },
      {
        label: "Supervisor certification completed",
        passed: report.certificationStatus === "CERTIFIED" || report.status === "CERTIFIED"
          || report.status === "APPROVED" || report.status === "REJECTED",
        detail: report.certifiedByEmail
          ? `Certified by ${report.certifiedByEmail}.`
          : "Certification record is incomplete.",
      },
      {
        label: "Supervisor summary provided",
        passed: Boolean(report.internshipResultSummary || report.supervisorEvaluation),
        detail: report.internshipResultSummary || report.supervisorEvaluation
          ? "Summary information is available for review."
          : "Supervisor summary is missing.",
      },
      {
        label: "Signature evidence available",
        passed: report.certificationMethod !== "SIGNED_UPLOAD" || Boolean(report.signedDocumentName),
        detail: report.certificationMethod === "SIGNED_UPLOAD"
          ? (report.signedDocumentName || "Signed upload method selected, but no document name was provided.")
          : (report.certificationMethod || "No certification method recorded."),
      },
    ];
  };

  const getComplianceSummary = (report) => {
    const checks = buildComplianceChecks(report);
    const passedCount = checks.filter((check) => check.passed).length;
    const totalCount = checks.length;

    return {
      checks,
      passedCount,
      totalCount,
      ready: totalCount > 0 && passedCount === totalCount,
    };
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

  const selectedCompliance = useMemo(() => getComplianceSummary(selectedReport), [selectedReport]);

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
            <div style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "14px 18px", borderRadius: 14,
              background: "#eff6ff", border: "1px solid #bfdbfe",
              color: "#1d4ed8", fontSize: 14, marginBottom: 20,
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              Only reports with <strong style={{ margin: "0 4px" }}>CERTIFIED</strong> status appear here. Complete the supervisor certification flow first.
            </div>
        )}

        <div className="assessment-grid">
          <section className="assessment-list-card">
            <div style={{
              display: "flex", gap: 4, flexWrap: "wrap",
              borderBottom: "1px solid #e5e7eb", marginBottom: 16, paddingBottom: 0,
            }}>
              {[
                { key: "CERTIFIED", label: "Certified",  color: "#0f766e", bg: "#ecfeff" },
                { key: "APPROVED",  label: "Approved",   color: "#16a34a", bg: "#ecfdf5" },
                { key: "REJECTED",  label: "Rejected",   color: "#dc2626", bg: "#fef2f2" },
                { key: "ALL",       label: "All",        color: "#4f46e5", bg: "#eef2ff" },
              ].map((tab) => (
                  <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      style={{
                        padding: "10px 16px",
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontWeight: 700,
                        fontSize: 14,
                        color: activeTab === tab.key ? tab.color : "#64748b",
                        borderBottom: activeTab === tab.key ? `3px solid ${tab.color}` : "3px solid transparent",
                        marginBottom: -1,
                        transition: "all 0.15s",
                        display: "flex", alignItems: "center", gap: 6,
                      }}
                  >
                    {tab.label}
                    <span style={{
                      fontSize: 11, fontWeight: 700,
                      padding: "2px 7px", borderRadius: 999,
                      background: activeTab === tab.key ? tab.bg : "#f1f5f9",
                      color: activeTab === tab.key ? tab.color : "#94a3b8",
                    }}>
        {counts[tab.key]}
      </span>
                  </button>
              ))}
            </div>
            <div className="assessment-list">
              {filteredReports.length === 0 && (
                  <div style={{
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    padding: "48px 20px", textAlign: "center", gap: 10,
                  }}>
                    <div style={{ fontSize: 36, opacity: 0.4 }}>📋</div>
                    <div style={{ fontWeight: 600, color: "#374151", fontSize: 15 }}>
                      No reports in this view
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8", maxWidth: 260, lineHeight: 1.6 }}>
                      {activeTab === "CERTIFIED" && "Reports appear here once they reach CERTIFIED status."}
                      {activeTab === "APPROVED" && "No approved reports yet. Assess a certified report to see it here."}
                      {activeTab === "REJECTED" && "No rejected reports."}
                      {activeTab === "ALL" && "No reports have reached the assessment stage yet."}
                    </div>
                  </div>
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
                    <h3 className="assessment-document-title">Compliance Summary</h3>
                    <div className="assessment-document-body" style={{ display: "grid", gap: 12 }}>
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        flexWrap: "wrap",
                      }}>
                        <strong>
                          {selectedCompliance.ready
                            ? "All tracked compliance checks are satisfied."
                            : "Some compliance checks still need attention."}
                        </strong>
                        <span className={selectedCompliance.ready ? "badge badge-approved" : "badge badge-pending"}>
                          {selectedCompliance.passedCount}/{selectedCompliance.totalCount} checks passed
                        </span>
                      </div>

                      <div style={{ display: "grid", gap: 10 }}>
                        {selectedCompliance.checks.map((check) => (
                          <div
                            key={check.label}
                            style={{
                              border: `1px solid ${check.passed ? "#bbf7d0" : "#fde68a"}`,
                              background: check.passed ? "#f0fdf4" : "#fffbeb",
                              borderRadius: 12,
                              padding: "12px 14px",
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                              <strong>{check.label}</strong>
                              <span className={check.passed ? "badge badge-approved" : "badge badge-pending"}>
                                {check.passed ? "PASS" : "CHECK"}
                              </span>
                            </div>
                            <div style={{ marginTop: 6, fontSize: 14, color: "#475569" }}>
                              {check.detail}
                            </div>
                          </div>
                        ))}
                      </div>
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
                              type="submit"
                              className="btn btn-primary"
                              disabled={isSubmitting}
                          >
                            {isSubmitting ? "Saving..." : "Submit Decision"}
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
