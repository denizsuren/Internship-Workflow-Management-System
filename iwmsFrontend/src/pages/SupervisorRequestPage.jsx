import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";
import StatusTimeline from "../components/StatusTimeline";
import { buildSupervisorRequestTimeline } from "../utils/timeline";

export default function SupervisorRequestPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const studentId = user?.userId || 2;

  const [companyName, setCompanyName] = useState("");
  const [supervisorEmail, setSupervisorEmail] = useState("");
  const [requests, setRequests] = useState([]);
  const [verifyToken, setVerifyToken] = useState("");
  const [verifyOtp, setVerifyOtp] = useState("");
  const [debugCredentials, setDebugCredentials] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [createMessage, setCreateMessage] = useState("");
  const [createError, setCreateError] = useState("");
  const [verifyMessage, setVerifyMessage] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [activeCoordinatorTab, setActiveCoordinatorTab] = useState("PENDING");

  const loadRequests = async () => {
    const res = await apiClient.get("/supervisor-requests");
    setRequests(res.data);
  };

  useEffect(() => {
    let cancelled = false;

    const fetchRequests = async () => {
      const res = await apiClient.get("/supervisor-requests");
      if (!cancelled) {
        setRequests(res.data);
      }
    };

    fetchRequests();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setCreateMessage("");
    setCreateError("");

    try {
      await apiClient.post("/supervisor-requests", {
        studentId,
        companyName,
        supervisorEmail,
      });

      setMessage("Supervisor request created successfully.");
      setCompanyName("");
      setSupervisorEmail("");
      loadRequests();
    } catch (err) {
      setCreateError(err.response?.data?.message || "Create request failed");
    }
  };

  const handleApprove = async (id) => {
    setMessage("");
    setError("");

    try {
      const res = await apiClient.post(`/supervisor-requests/${id}/approve`);
      setDebugCredentials(res.data);
      setMessage("Request approved and demo credentials generated.");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Approve failed");
    }
  };

  const handleReject = async (id) => {
    setMessage("");
    setError("");

    try {
      await apiClient.post(`/supervisor-requests/${id}/reject`);
      setMessage("Request rejected successfully.");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Reject failed");
    }
  };

  const handleCancelRequest = async (id) => {
    setMessage("");
    setError("");

    try {
      await apiClient.delete(`/supervisor-requests/${id}`);
      setMessage("Request canceled successfully.");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Cancel request failed");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setVerifyMessage("");
    setVerifyError("");

    try {
      await apiClient.post("/supervisor-requests/verify", {
        accessToken: verifyToken,
        otpCode: verifyOtp,
      });
      setVerifyMessage("Supervisor access verified successfully.");
      setVerifyToken("");
      setVerifyOtp("");
      loadRequests();
    } catch (err) {
      setVerifyError(err.response?.data?.message || "Verification failed");
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "badge badge-approved";
      case "REJECTED":
      case "EXPIRED":
        return "badge badge-rejected";
      case "VERIFIED":
        return "badge badge-verified";
      case "COMPLETED":
        return "badge badge-approved";
      case "PENDING":
      default:
        return "badge badge-pending";
    }
  };

  const getStatusBannerClass = (status) => {
    switch (status) {
      case "APPROVED":
      case "COMPLETED":
        return "supervisor-status-banner approved";
      case "VERIFIED":
        return "supervisor-status-banner verified";
      case "REJECTED":
      case "EXPIRED":
        return "supervisor-status-banner rejected";
      case "PENDING":
      default:
        return "supervisor-status-banner pending";
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case "APPROVED":
        return "Token sent. The supervisor can now use the issued token and OTP to continue.";
      case "VERIFIED":
        return "Supervisor verification completed. Certification form is now accessible.";
      case "COMPLETED":
        return "Supervisor certification was submitted. The internship is now ready for coordinator assessment.";
      case "EXPIRED":
        return "The issued token expired before completion. Create a new request for another demo run.";
      case "REJECTED":
        return "This request was rejected or canceled. You can create a new request if needed.";
      case "PENDING":
      default:
        return "Request created. The internship coordinator has not reviewed this request yet.";
    }
  };

  const studentRequests = useMemo(() => {
    return requests.filter((request) => request.studentId === studentId);
  }, [requests, studentId]);

  const filteredCoordinatorRequests = useMemo(() => {
    return requests.filter((request) => request.status === activeCoordinatorTab);
  }, [requests, activeCoordinatorTab]);

  const tabCounts = useMemo(() => {
    return {
      PENDING: requests.filter((r) => r.status === "PENDING").length,
      APPROVED: requests.filter((r) => r.status === "APPROVED").length,
      VERIFIED: requests.filter((r) => r.status === "VERIFIED").length,
      COMPLETED: requests.filter((r) => r.status === "COMPLETED").length,
      REJECTED: requests.filter((r) => r.status === "REJECTED").length,
      EXPIRED: requests.filter((r) => r.status === "EXPIRED").length,
    };
  }, [requests]);

  const getStudentDisplay = (request) => {
    return {
      name: `Student #${request.studentId}`,
      code: `IWMS-${String(request.studentId).padStart(4, "0")}`,
    };
  };

  const buildDebugCredentials = (request) => {
    if (!request?.accessToken) return null;

    return {
      requestId: request.id,
      studentId: request.studentId,
      companyName: request.companyName,
      supervisorEmail: request.supervisorEmail,
      accessToken: request.accessToken,
      otpCode: request.otpCode,
      tokenExpiresAt: request.tokenExpiresAt,
      status: request.status,
    };
  };

  const handleShowCredentials = (request) => {
    const credentials = buildDebugCredentials(request);
    setDebugCredentials(credentials);

    if (credentials) {
      setMessage("Demo credentials loaded for the selected supervisor request.");
      setError("");
    }
  };

  const formatDate = (value) => {
    if (!value) return "Recently";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Recently";
    return date.toLocaleString();
  };

  const getLatestRequestActivity = (request) => {
    const timeline = buildSupervisorRequestTimeline(request);
    return timeline[timeline.length - 1]?.label || "No activity recorded yet.";
  };

  if (user?.role === "STUDENT") {
    return (
        <RolePageShell>
          <div className="student-topbar">
            <div className="student-breadcrumb">
              IWMS &nbsp;&gt;&nbsp; <strong>Supervisor Request</strong>
            </div>

            <div className="student-topbar-actions">
              <button className="btn btn-secondary" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          </div>

          <div className="report-header">
            <h1>Supervisor Verification Request</h1>
            <p>
              Enter your company supervisor&apos;s corporate email to create and manage the
              verification request.
            </p>
          </div>

          {message && <div className="message message-success">{message}</div>}
          {error && <div className="message message-error">{error}</div>}

          <div className="supervisor-page-stack">
            <div className="supervisor-guide-box">
              <h2 className="supervisor-guide-title">How the Process Works</h2>

              <ul className="supervisor-guide-list">
                <li className="supervisor-guide-item">
                  <span className="supervisor-guide-step">1</span>
                  <span>Register the company and then enter the supervisor&apos;s corporate email.</span>
                </li>
                <li className="supervisor-guide-item">
                  <span className="supervisor-guide-step">2</span>
                  <span>The internship coordinator reviews and approves the request.</span>
                </li>
                <li className="supervisor-guide-item">
                  <span className="supervisor-guide-step">3</span>
                  <span>The system issues a single-use token link and an OTP code.</span>
                </li>
                <li className="supervisor-guide-item">
                  <span className="supervisor-guide-step">4</span>
                  <span>The supervisor verifies access and submits the certification form.</span>
                </li>
                <li className="supervisor-guide-item">
                  <span className="supervisor-guide-step">5</span>
                  <span>The report becomes ready for coordinator assessment.</span>
                </li>
              </ul>
            </div>

            {studentRequests.map((request) => (
                <div className="supervisor-request-card" key={request.id}>
                  <div className="supervisor-request-card-header">
                    <div>
                      <h2 className="supervisor-request-card-title">Existing Request</h2>
                      <p className="supervisor-request-card-subtitle">
                        Active request information and current verification status.
                      </p>
                    </div>

                    <span className={getStatusBadgeClass(request.status)}>
                  {request.status === "APPROVED" ? "Token Issued" : request.status}
                </span>
                  </div>

                  <div className="supervisor-request-grid">
                    <div className="supervisor-request-meta">
                      <span className="supervisor-request-meta-label">Company</span>
                      <span className="supervisor-request-meta-value">
                    {request.companyName || "-"}
                  </span>
                    </div>

                    <div className="supervisor-request-meta">
                      <span className="supervisor-request-meta-label">Supervisor Email</span>
                      <span className="supervisor-request-meta-value">
                    {request.supervisorEmail}
                  </span>
                    </div>

                    <div className="supervisor-request-meta">
                      <span className="supervisor-request-meta-label">Request Date</span>
                      <span className="supervisor-request-meta-value">
                    {formatDate(request.createdAt)}
                  </span>
                    </div>
                  </div>

                  <div className={getStatusBannerClass(request.status)}>
                    {getStatusMessage(request.status)}
                  </div>

                  <StatusTimeline
                      title="Request Timeline"
                      items={buildSupervisorRequestTimeline(request)}
                      emptyMessage="This request has not recorded any timeline events yet."
                  />

                  <div className="supervisor-request-actions">
                    {request.status !== "VERIFIED"
                        && request.status !== "REJECTED"
                        && request.status !== "COMPLETED"
                        && request.status !== "EXPIRED" && (
                            <button
                                className="btn btn-danger"
                                onClick={() => handleCancelRequest(request.id)}
                            >
                              Cancel Request
                            </button>
                        )}
                  </div>
                </div>
            ))}

            <div className="supervisor-request-card supervisor-create-card">
              <div className="supervisor-request-card-header">
                <div>
                  <h2 className="supervisor-request-card-title">Create New Request</h2>
                  <p className="supervisor-request-card-subtitle">
                    Start a new supervisor verification request for your internship company.
                  </p>
                </div>
              </div>

              <form onSubmit={handleCreateRequest} className="form-grid">
                <div>
                  <label className="form-label">Company Name *</label>
                  <input
                      className="form-input"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your internship company"
                  />
                </div>

                <div>
                  <label className="form-label">Supervisor Corporate Email Address *</label>
                  <input
                      className="form-input"
                      type="email"
                      value={supervisorEmail}
                      onChange={(e) => setSupervisorEmail(e.target.value)}
                      placeholder="supervisor@yourcompany.com"
                  />
                  <div className="supervisor-helper-text">
                    Example: <strong>name@company.com</strong>
                  </div>
                  {createError && (
                      <div className="supervisor-helper-text supervisor-helper-text-error">
                        {createError}
                      </div>
                  )}
                  {createMessage && (
                      <div className="supervisor-helper-text supervisor-helper-text-success">
                        {createMessage}
                      </div>
                  )}
                </div>

                <div>
                  <button className="btn btn-primary" type="submit">
                    Send Request
                  </button>
                </div>
              </form>

              <div className="supervisor-helper-text">
                Only corporate business emails are accepted. Personal domains such as Gmail,
                Yahoo, or Outlook will be rejected by the backend validation rules.
              </div>
            </div>

            <div className="supervisor-request-card supervisor-verify-card">
              <div className="supervisor-request-card-header">
                <div>
                  <h2 className="supervisor-request-card-title">Prototype Verification Tool</h2>
                  <p className="supervisor-request-card-subtitle">
                    Used in the current prototype to test the token + OTP verification flow directly.
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerify} className="form-grid">
                <div>
                  <label className="form-label">Access Token</label>
                  <input
                      className="form-input"
                      value={verifyToken}
                      onChange={(e) => setVerifyToken(e.target.value)}
                      placeholder="Paste access token"
                  />
                </div>

                <div>
                  <label className="form-label">OTP Code</label>
                  <input
                      className="form-input"
                      value={verifyOtp}
                      onChange={(e) => setVerifyOtp(e.target.value)}
                      placeholder="Enter OTP"
                  />
                </div>

                <div>
                  <button className="btn btn-success" type="submit">
                    Verify Access
                  </button>
                </div>
              </form>

              {verifyError && <div className="message message-error">{verifyError}</div>}
              {verifyMessage && <div className="message message-success">{verifyMessage}</div>}
            </div>

            {debugCredentials && (
                <div className="supervisor-request-card">
                  <div className="supervisor-request-card-header">
                    <div>
                      <h2 className="supervisor-request-card-title">Demo Debug Credentials</h2>
                      <p className="supervisor-request-card-subtitle">
                        Temporary output for the demo until email delivery is implemented.
                      </p>
                    </div>
                  </div>

                  <div className="report-form-grid">
                    <div>
                      <label className="report-field-label">Request</label>
                      <input
                          className="form-input"
                          readOnly
                          value={`#${debugCredentials.requestId || "-"} - Student #${debugCredentials.studentId || "-"}`}
                      />
                    </div>

                    <div>
                      <label className="report-field-label">Current Status</label>
                      <input className="form-input" readOnly value={debugCredentials.status || ""} />
                    </div>

                    <div>
                      <label className="report-field-label">Access Token</label>
                      <input className="form-input" readOnly value={debugCredentials.accessToken || ""} />
                    </div>

                    <div>
                      <label className="report-field-label">OTP Code</label>
                      <input className="form-input" readOnly value={debugCredentials.otpCode || ""} />
                    </div>

                    <div className="report-form-grid-full">
                      <label className="report-field-label">Supervisor Portal Link</label>
                      <input
                          className="form-input"
                          readOnly
                          value={`http://localhost:5173/supervisor-access?token=${debugCredentials.accessToken || ""}`}
                      />
                    </div>

                    <div>
                      <label className="report-field-label">Expires At</label>
                      <input
                          className="form-input"
                          readOnly
                          value={debugCredentials.tokenExpiresAt || ""}
                      />
                    </div>
                  </div>
                </div>
            )}
          </div>
        </RolePageShell>
    );
  }

  return (
      <RolePageShell>
        <div className="admin-topbar">
          <div>
            <div className="student-breadcrumb">
              IWMS &nbsp;&gt;&nbsp; <strong>Supervisor Requests</strong>
            </div>
            <h1 className="admin-page-title">Supervisor Verification Requests</h1>
            <p className="admin-page-subtitle">
              Approve supervisor access requests. Approved requests receive a token + OTP flow.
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

        {debugCredentials && (
            <div className="report-card">
              <h2 className="report-card-title">Demo Debug Credentials</h2>
              <p className="admin-page-subtitle">
                Use these temporary credentials to complete the supervisor portal flow for the
                approved request.
              </p>

              <div className="report-form-grid">
                <div>
                  <label className="report-field-label">Student</label>
                  <input
                      className="form-input"
                      readOnly
                      value={`Student #${debugCredentials.studentId || "-"}`}
                  />
                </div>

                <div>
                  <label className="report-field-label">Supervisor Email</label>
                  <input
                      className="form-input"
                      readOnly
                      value={debugCredentials.supervisorEmail || ""}
                  />
                </div>

                <div>
                  <label className="report-field-label">Access Token</label>
                  <input className="form-input" readOnly value={debugCredentials.accessToken || ""} />
                </div>

                <div>
                  <label className="report-field-label">OTP Code</label>
                  <input className="form-input" readOnly value={debugCredentials.otpCode || ""} />
                </div>

                <div className="report-form-grid-full">
                  <label className="report-field-label">Supervisor Portal Link</label>
                  <input
                      className="form-input"
                      readOnly
                      value={`http://localhost:5173/supervisor-access?token=${debugCredentials.accessToken || ""}`}
                  />
                </div>

                <div>
                  <label className="report-field-label">Expires At</label>
                  <input
                      className="form-input"
                      readOnly
                      value={debugCredentials.tokenExpiresAt || ""}
                  />
                </div>
              </div>
            </div>
        )}

        <div className="request-tabs" style={{ marginBottom: 0, padding: "0 4px" }}>
          {[
            { key: "PENDING",   label: "Pending",      color: "#ea580c", bg: "#fff7ed" },
            { key: "APPROVED",  label: "Token Issued",  color: "#2563eb", bg: "#eff6ff" },
            { key: "VERIFIED",  label: "Verified",      color: "#0f766e", bg: "#ecfeff" },
            { key: "COMPLETED", label: "Completed",     color: "#16a34a", bg: "#ecfdf5" },
            { key: "REJECTED",  label: "Rejected",      color: "#dc2626", bg: "#fef2f2" },
            { key: "EXPIRED",   label: "Expired",       color: "#6b7280", bg: "#f3f4f6" },
          ].map((tab) => (
              <button
                  key={tab.key}
                  className={`request-tab ${activeCoordinatorTab === tab.key ? "active" : ""}`}
                  onClick={() => setActiveCoordinatorTab(tab.key)}
                  style={activeCoordinatorTab === tab.key ? {
                    color: tab.color,
                    borderBottomColor: tab.color,
                  } : {}}
              >
                {tab.label}
                <span style={{
                  marginLeft: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "2px 7px",
                  borderRadius: 999,
                  background: activeCoordinatorTab === tab.key ? tab.bg : "transparent",
                  color: activeCoordinatorTab === tab.key ? tab.color : "inherit",
                }}>
        {tabCounts[tab.key]}
      </span>
              </button>
          ))}
        </div>

        <div className="coordinator-request-table-card" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTop: "none" }}>
          <div className="coordinator-request-table-header" style={{ paddingBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div>
                <h2 style={{ margin: 0 }}>Supervisor Requests</h2>
                <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: 14 }}>
                  Review student-initiated requests and decide whether the verification flow should proceed.
                </p>
              </div>
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "8px 14px", borderRadius: 999,
                background: "#eff6ff", color: "#2563eb",
                fontSize: 13, fontWeight: 700,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                {requests.length} total requests
              </div>
            </div>
          </div>

          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
              <tr>
                <th>Student</th>
                <th>Company & Supervisor</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
              </thead>
              <tbody>
              {filteredCoordinatorRequests.map((request) => {
                const studentDisplay = getStudentDisplay(request);
                const canApprove = request.status === "PENDING";
                const canReject = request.status === "PENDING" || request.status === "APPROVED";
                const canRevealCredentials = Boolean(request.accessToken);

                return (
                    <tr key={request.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: "50%",
                            background: "#eff6ff", color: "#2563eb",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 12, fontWeight: 800, flexShrink: 0,
                          }}>
                            {String(request.studentId).slice(-2)}
                          </div>
                          <div>
                            <div className="coordinator-student-name">{studentDisplay.name}</div>
                            <div className="coordinator-student-sub">{studentDisplay.code}</div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="coordinator-company-box">
                  <span className="coordinator-company-title">
                    {request.companyName || "Supervisor Verification Request"}
                  </span>
                          <span className="coordinator-company-email">
                    {request.supervisorEmail}
                  </span>
                        </div>
                      </td>

                      <td>
                <span className={getStatusBadgeClass(request.status)}>
                  {request.status === "APPROVED" ? "Token Issued" : request.status}
                </span>
                        <div className="coordinator-student-sub" style={{ marginTop: 4, fontSize: 12 }}>
                          {getLatestRequestActivity(request)}
                        </div>
                      </td>

                      <td style={{ fontSize: 13, color: "#64748b" }}>
                        {formatDate(request.createdAt)}
                      </td>

                      <td>
                        <div className="actions">
                          <button className="btn btn-success" disabled={!canApprove} onClick={() => handleApprove(request.id)}>
                            ✓ Approve
                          </button>
                          <button className="btn btn-danger" disabled={!canReject} onClick={() => handleReject(request.id)}>
                            ✕ Reject
                          </button>
                          <button className="btn btn-secondary" disabled={!canRevealCredentials} onClick={() => handleShowCredentials(request)}>
                            🔑 Credentials
                          </button>
                        </div>
                      </td>
                    </tr>
                );
              })}

              {filteredCoordinatorRequests.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "40px 20px", color: "#94a3b8" }}>
                      <div style={{ fontSize: 32, marginBottom: 10 }}>📭</div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>No requests found</div>
                      <div style={{ fontSize: 13 }}>No requests in the {activeCoordinatorTab.toLowerCase()} tab.</div>
                    </td>
                  </tr>
              )}
              </tbody>
            </table>
          </div>
        </div>











      </RolePageShell>
  );
}
