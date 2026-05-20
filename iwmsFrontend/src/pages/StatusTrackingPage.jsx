import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";
import StatusTimeline from "../components/StatusTimeline";
import {
  buildReportTimeline,
  buildSupervisorRequestTimeline,
} from "../utils/timeline";

export default function StatusTrackingPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const studentId = user?.userId || 2;

  const [reports, setReports] = useState([]);
  const [supervisorRequests, setSupervisorRequests] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchStatusData = async () => {
      setError("");

      try {
        const [reportsResult, requestsResult] = await Promise.allSettled([
          apiClient.get("/reports"),
          apiClient.get("/supervisor-requests"),
        ]);

        if (reportsResult.status === "rejected") {
          throw reportsResult.reason;
        }

        if (!cancelled) {
          setReports(reportsResult.value.data);
          setSupervisorRequests(
            requestsResult.status === "fulfilled" ? requestsResult.value.data : [],
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Status data could not be loaded");
        }
      }
    };

    fetchStatusData();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedReport = useMemo(() => {
    return reports.find((report) => report.id === selectedReportId) || reports[0] || null;
  }, [reports, selectedReportId]);

  const studentSupervisorRequests = useMemo(() => {
    return supervisorRequests.filter((request) => request.studentId === studentId);
  }, [studentId, supervisorRequests]);

  const relatedSupervisorRequest = useMemo(() => {
    if (!selectedReport || studentSupervisorRequests.length === 0) {
      return null;
    }

    const normalize = (value) => (value || "").trim().toLowerCase();
    const directMatch = studentSupervisorRequests.find(
      (request) => request.reportId === selectedReport.id,
    );

    if (directMatch) {
      return directMatch;
    }

    const companyMatch = [...studentSupervisorRequests]
      .filter(
        (request) => !request.reportId
          && normalize(request.companyName) === normalize(selectedReport.companyName),
      )
      .sort((left, right) => {
        return new Date(right.createdAt || 0).getTime() - new Date(left.createdAt || 0).getTime();
      })[0];

    if (companyMatch) {
      return companyMatch;
    }

    return null;
  }, [selectedReport, studentSupervisorRequests]);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const getTrackingStageStatus = (report) => {
    if (!report) {
      return "DRAFT";
    }

    if (report.status === "APPROVED" || report.status === "REJECTED") {
      return report.status;
    }

    if (report.status === "CERTIFIED" || report.certificationStatus === "CERTIFIED") {
      return "CERTIFIED";
    }

    if (report.submitted || report.status === "PENDING") {
      return "SUBMITTED";
    }

    return "DRAFT";
  };

  const getReportStatusBadgeClass = (status) => {
    switch (status) {
      case "PENDING":
      case "SUBMITTED":
        return "badge badge-pending";
      case "CERTIFIED":
        return "badge badge-verified";
      case "APPROVED":
        return "badge badge-approved";
      case "REJECTED":
        return "badge badge-rejected";
      case "DRAFT":
      default:
        return "badge badge-draft";
    }
  };

  const getTrackingStageLabel = (status) => {
    switch (status) {
      case "SUBMITTED":
        return "SUBMITTED";
      case "CERTIFIED":
        return "CERTIFIED";
      case "APPROVED":
        return "APPROVED";
      case "REJECTED":
        return "REJECTED";
      case "DRAFT":
      default:
        return "DRAFT";
    }
  };

  const getSupervisorStatusBadgeClass = (status) => {
    switch (status) {
      case "APPROVED":
      case "COMPLETED":
        return "badge badge-approved";
      case "VERIFIED":
        return "badge badge-verified";
      case "REJECTED":
      case "EXPIRED":
        return "badge badge-rejected";
      case "PENDING":
      default:
        return "badge badge-pending";
    }
  };

  const formatDateTime = (value) => {
    if (!value) return "-";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleString();
  };

  const reportTimelineItems = selectedReport ? buildReportTimeline(selectedReport) : [];
  const supervisorTimelineItems = relatedSupervisorRequest
    ? buildSupervisorRequestTimeline(relatedSupervisorRequest)
    : [];
  const selectedTrackingStage = selectedReport ? getTrackingStageStatus(selectedReport) : "DRAFT";

  return (
    <RolePageShell>
      <div className="student-topbar">
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>Status Tracking</strong>
          </div>
          <h1 className="admin-page-title">Internship Status & History</h1>
          <p className="admin-page-subtitle">
            Track your internship report, supervisor verification, and assessment history in one place.
          </p>
        </div>

        <div className="student-topbar-actions">
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      {error && <div className="message message-error">{error}</div>}

      {reports.length === 0 && !error && (
        <div className="report-card">
          <h2 className="report-card-title">No Status History Yet</h2>
          <p className="dashboard-card-text">
            Create an internship report first. Once a draft, submission, supervisor verification,
            or assessment event exists, it will appear here.
          </p>
        </div>
      )}

      {reports.length > 0 && (
        <>
          <div className="report-card">
            <h2 className="report-drafts-title">Your Reports</h2>

            <div className="report-draft-list">
              {reports.map((report) => {
                const selected = selectedReport?.id === report.id;
                const trackingStage = getTrackingStageStatus(report);

                return (
                  <div
                    className={`report-draft-card report-draft-card-clickable ${
                      selected ? "selected" : ""
                    }`}
                    key={report.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open history for ${report.companyName || "internship report"}`}
                    onClick={() => setSelectedReportId(report.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedReportId(report.id);
                      }
                    }}
                  >
                    <div className="report-draft-main">
                      <div className="report-draft-company">
                        {report.companyName || "Untitled internship report"}
                      </div>
                      <div className="report-draft-meta">
                        <div>
                          <strong>Dates:</strong> {report.startDate || "-"} - {report.endDate || "-"}
                        </div>
                        <div>
                          <strong>Attendance:</strong>{" "}
                          {report.attendanceRate !== null && report.attendanceRate !== undefined
                            ? `${report.attendanceRate}%`
                            : "-"}
                        </div>
                        <div>
                          <strong>Workflow Stage:</strong>{" "}
                          <span className={getReportStatusBadgeClass(trackingStage)}>
                            {getTrackingStageLabel(trackingStage)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="report-draft-actions">
                      <button
                        type="button"
                        className={selected ? "btn btn-primary" : "btn btn-secondary"}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedReportId(report.id);
                        }}
                      >
                        View History
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedReport && (
            <div className="report-card">
              <div className="report-draft-card">
                <div className="report-draft-main">
                  <div className="report-draft-company">
                    {selectedReport.companyName || "Selected report"}
                  </div>
                  <div className="report-draft-meta">
                    Current internship state aligned with the documented workflow.
                  </div>
                </div>

                <span className={getReportStatusBadgeClass(selectedTrackingStage)}>
                  {getTrackingStageLabel(selectedTrackingStage)}
                </span>
              </div>

              <div className="report-form-grid" style={{ marginTop: 18 }}>
                <div>
                  <label className="report-field-label">Internship Dates</label>
                  <input
                    className="form-input"
                    readOnly
                    value={`${selectedReport.startDate || "-"} - ${selectedReport.endDate || "-"}`}
                  />
                </div>

                <div>
                  <label className="report-field-label">Attendance</label>
                  <input
                    className="form-input"
                    readOnly
                    value={
                      selectedReport.attendanceRate !== null
                        && selectedReport.attendanceRate !== undefined
                        ? `${selectedReport.attendanceRate}%`
                        : "-"
                    }
                  />
                </div>

                <div>
                  <label className="report-field-label">Workflow Stage</label>
                  <input
                    className="form-input"
                    readOnly
                    value={getTrackingStageLabel(selectedTrackingStage)}
                  />
                </div>

                <div>
                  <label className="report-field-label">Submission</label>
                  <input
                    className="form-input"
                    readOnly
                    value={selectedReport.submitted ? "Submitted" : "Draft"}
                  />
                </div>

                <div>
                  <label className="report-field-label">Supervisor Certification</label>
                  <input
                    className="form-input"
                    readOnly
                    value={selectedReport.certificationStatus || "NOT_REQUESTED"}
                  />
                </div>

                <div>
                  <label className="report-field-label">Certified At</label>
                  <input
                    className="form-input"
                    readOnly
                    value={formatDateTime(selectedReport.certifiedAt)}
                  />
                </div>

                <div>
                  <label className="report-field-label">Assessment</label>
                  <input
                    className="form-input"
                    readOnly
                    value={
                      selectedReport.assessedAt
                        ? `${getTrackingStageLabel(selectedTrackingStage)} at ${formatDateTime(selectedReport.assessedAt)}`
                        : "Not assessed yet"
                    }
                  />
                </div>

                {selectedReport.assessmentFeedback && (
                  <div className="report-form-grid-full">
                    <label className="report-field-label">Assessment Feedback</label>
                    <textarea
                      className="report-textarea"
                      readOnly
                      value={selectedReport.assessmentFeedback}
                    />
                  </div>
                )}
              </div>

              <StatusTimeline
                title="Report Lifecycle Timeline"
                items={reportTimelineItems}
                emptyMessage="No report lifecycle events have been recorded yet."
              />
            </div>
          )}

          <div className="report-card">
            <h2 className="report-card-title">Supervisor Verification</h2>

            {relatedSupervisorRequest ? (
              <>
                <div className="report-draft-meta">
                  <div>
                    <strong>Company:</strong> {relatedSupervisorRequest.companyName || "-"}
                  </div>
                  <div>
                    <strong>Supervisor Email:</strong>{" "}
                    {relatedSupervisorRequest.supervisorEmail || "-"}
                  </div>
                  <div>
                    <strong>Request Status:</strong>{" "}
                    <span className={getSupervisorStatusBadgeClass(relatedSupervisorRequest.status)}>
                      {relatedSupervisorRequest.status === "APPROVED"
                        ? "TOKEN ISSUED"
                        : relatedSupervisorRequest.status}
                    </span>
                  </div>
                  <div>
                    <strong>Requested At:</strong>{" "}
                    {formatDateTime(relatedSupervisorRequest.createdAt)}
                  </div>
                </div>

                <StatusTimeline
                  title="Supervisor Request Timeline"
                  items={supervisorTimelineItems}
                  emptyMessage="No supervisor verification events have been recorded yet."
                />
              </>
            ) : (
              <div className="status-timeline">
                <div className="status-timeline-empty">
                  No supervisor verification request has been found for this student yet.
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </RolePageShell>
  );
}
