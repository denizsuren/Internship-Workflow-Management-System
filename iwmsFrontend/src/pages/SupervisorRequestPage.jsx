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
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
      setMessage("Supervisor request created");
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
      await axios.post(`http://localhost:8080/api/supervisor-requests/${id}/approve`);
      setMessage("Request approved and token/OTP generated");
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
      setMessage("Request rejected");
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
      setMessage("Request deleted");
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
      setMessage("Supervisor access verified");
      setVerifyToken("");
      setVerifyOtp("");
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Verification failed");
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>Supervisor Request Page</h1>

      <form
        onSubmit={handleCreateRequest}
        style={{
          display: "grid",
          gap: "10px",
          maxWidth: "420px",
          marginBottom: "30px",
        }}
      >
        <input
          type="number"
          value={studentId}
          onChange={(e) => setStudentId(Number(e.target.value))}
          placeholder="Student ID"
        />

        <input
          type="email"
          value={supervisorEmail}
          onChange={(e) => setSupervisorEmail(e.target.value)}
          placeholder="Supervisor Corporate Email"
        />

        <button type="submit">Create Supervisor Request</button>
      </form>

      <form
        onSubmit={handleVerify}
        style={{
          display: "grid",
          gap: "10px",
          maxWidth: "420px",
          marginBottom: "30px",
        }}
      >
        <input
          value={verifyToken}
          onChange={(e) => setVerifyToken(e.target.value)}
          placeholder="Access Token"
        />

        <input
          value={verifyOtp}
          onChange={(e) => setVerifyOtp(e.target.value)}
          placeholder="OTP Code"
        />

        <button type="submit">Verify Access</button>
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Existing Supervisor Requests</h2>

      <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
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
          {requests.map((request) => (
            <tr key={request.id}>
              <td>{request.id}</td>
              <td>{request.studentId}</td>
              <td>{request.supervisorEmail}</td>
              <td>{request.status}</td>
              <td>{request.accessToken || "-"}</td>
              <td>{request.otpCode || "-"}</td>
              <td>{String(request.verified)}</td>
              <td>
                <button onClick={() => handleApprove(request.id)}>Approve</button>{" "}
                <button onClick={() => handleReject(request.id)}>Reject</button>{" "}
                <button onClick={() => handleDelete(request.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}