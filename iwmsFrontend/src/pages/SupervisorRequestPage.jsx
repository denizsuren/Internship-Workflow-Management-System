import { useEffect, useState } from "react";
import axios from "axios";

export default function SupervisorRequestPage() {
  const [studentId, setStudentId] = useState(2);
  const [supervisorEmail, setSupervisorEmail] = useState("");
  const [requests, setRequests] = useState([]);
  const [verifyToken, setVerifyToken] = useState("");
  const [verifyOtp, setVerifyOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadRequests = async () => {
    const res = await axios.get("http://localhost:8080/api/supervisor-requests");
    setRequests(res.data);
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await axios.post("http://localhost:8080/api/supervisor-requests", {
        studentId,
        supervisorEmail,
      });
      setMessage("Supervisor request created successfully.");
      setSupervisorEmail("");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Create request failed");
    }
  };

  const handleApprove = async (id) => {
    setMessage("");
    setError("");

    try {
      const res = await axios.post(
        `http://localhost:8080/api/supervisor-requests/${id}/approve`
      );
      setMessage(
        `Request approved. Token: ${res.data.accessToken} | OTP: ${res.data.otpCode}`
      );
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Approve failed");
    }
  };

  const handleReject = async (id) => {
    setMessage("");
    setError("");

    try {
      await axios.post(`http://localhost:8080/api/supervisor-requests/${id}/reject`);
      setMessage("Request rejected successfully.");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Reject failed");
    }
  };

  const handleDelete = async (id) => {
    setMessage("");
    setError("");

    try {
      await axios.delete(`http://localhost:8080/api/supervisor-requests/${id}`);
      setMessage("Request deleted successfully.");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Delete failed");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await axios.post("http://localhost:8080/api/supervisor-requests/verify", {
        accessToken: verifyToken,
        otpCode: verifyOtp,
      });
      setMessage("Supervisor access verified successfully.");
      setVerifyToken("");
      setVerifyOtp("");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Verification failed");
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "badge badge-approved";
      case "REJECTED":
        return "badge badge-rejected";
      case "VERIFIED":
        return "badge badge-verified";
      case "PENDING":
      default:
        return "badge badge-pending";
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Supervisor Requests</h1>
        <p className="page-subtitle">
          Request supervisor access, approve requests, and verify token + OTP.
        </p>
      </div>

      <div className="card form-card">
        <h2 className="section-title">Create Supervisor Request</h2>

        <form onSubmit={handleCreateRequest} className="form-grid">
          <input
            className="form-input"
            type="number"
            value={studentId}
            onChange={(e) => setStudentId(Number(e.target.value))}
            placeholder="Student ID"
          />

          <input
            className="form-input"
            type="email"
            value={supervisorEmail}
            onChange={(e) => setSupervisorEmail(e.target.value)}
            placeholder="Supervisor Corporate Email"
          />

          <button className="btn btn-primary" type="submit">
            Create Supervisor Request
          </button>
        </form>
      </div>

      <div className="card form-card">
        <h2 className="section-title">Verify Supervisor Access</h2>

        <form onSubmit={handleVerify} className="form-grid">
          <input
            className="form-input"
            value={verifyToken}
            onChange={(e) => setVerifyToken(e.target.value)}
            placeholder="Access Token"
          />

          <input
            className="form-input"
            value={verifyOtp}
            onChange={(e) => setVerifyOtp(e.target.value)}
            placeholder="OTP Code"
          />

          <button className="btn btn-success" type="submit">
            Verify Access
          </button>
        </form>

        {message && (
          <div className="message message-success" style={{ whiteSpace: "pre-wrap" }}>
            {message}
          </div>
        )}
        {error && <div className="message message-error">{error}</div>}
      </div>

      <div className="card">
        <h2 className="section-title">Existing Supervisor Requests</h2>

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student ID</th>
                <th>Email</th>
                <th>Status</th>
                <th>Token</th>
                <th>OTP</th>
                <th>Verified</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => {
                const cannotApprove =
                  request.status === "APPROVED" ||
                  request.status === "VERIFIED" ||
                  request.status === "REJECTED";

                const cannotReject =
                  request.status === "REJECTED" || request.status === "VERIFIED";

                const cannotDelete = request.status === "VERIFIED";

                return (
                  <tr key={request.id}>
                    <td>{request.id}</td>
                    <td>{request.studentId}</td>
                    <td>{request.supervisorEmail}</td>
                    <td>
                      <span className={getStatusBadgeClass(request.status)}>
                        {request.status}
                      </span>
                    </td>
                    <td>{request.accessToken || "-"}</td>
                    <td>{request.otpCode || "-"}</td>
                    <td>{String(request.verified)}</td>
                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-success"
                          disabled={cannotApprove}
                          onClick={() => handleApprove(request.id)}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-secondary"
                          disabled={cannotReject}
                          onClick={() => handleReject(request.id)}
                        >
                          Reject
                        </button>
                        <button
                          className="btn btn-danger"
                          disabled={cannotDelete}
                          onClick={() => handleDelete(request.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {requests.length === 0 && (
                <tr>
                  <td colSpan="8">No supervisor requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

