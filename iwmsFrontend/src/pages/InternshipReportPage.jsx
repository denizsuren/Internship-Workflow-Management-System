import { useEffect, useState } from "react";
import axios from "axios";

export default function InternshipReportPage() {
  const emptyForm = {
    studentId: 2,
    companyName: "",
    startDate: "",
    endDate: "",
    attendanceRate: "",
    reportFileName: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [reports, setReports] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReports = async () => {
    const res = await axios.get("http://localhost:8080/api/reports");
    setReports(res.data);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]:
        e.target.name === "attendanceRate"
          ? e.target.value === ""
            ? ""
            : Number(e.target.value)
          : e.target.value,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await axios.put(`http://localhost:8080/api/reports/${editingId}`, form);
        setMessage("Report updated successfully.");
      } else {
        await axios.post("http://localhost:8080/api/reports", form);
        setMessage("Draft created successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      loadReports();
    } catch (err) {
      setError(err.response?.data?.error || "Save failed");
    }
  };

  const handleEdit = (report) => {
    if (report.submitted || report.status === "PENDING") return;

    setForm({
      studentId: report.studentId,
      companyName: report.companyName || "",
      startDate: report.startDate || "",
      endDate: report.endDate || "",
      attendanceRate: report.attendanceRate || "",
      reportFileName: report.reportFileName || "",
    });
    setEditingId(report.id);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    setError("");
    setMessage("");

    try {
      await axios.delete(`http://localhost:8080/api/reports/${id}`);
      setMessage("Report deleted successfully.");

      if (editingId === id) {
        setForm(emptyForm);
        setEditingId(null);
      }

      loadReports();
    } catch (err) {
      setError(err.response?.data?.error || "Delete failed");
    }
  };

  const handleSubmitReport = async (id) => {
    setError("");
    setMessage("");

    try {
      await axios.post(`http://localhost:8080/api/reports/${id}/submit`);
      setMessage("Report submitted successfully.");
      loadReports();
    } catch (err) {
      setError(err.response?.data?.error || "Submit failed");
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "PENDING":
        return "badge badge-pending";
      case "APPROVED":
        return "badge badge-approved";
      case "REJECTED":
        return "badge badge-rejected";
      case "DRAFT":
      default:
        return "badge badge-draft";
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Internship Reports</h1>
        <p className="page-subtitle">
          Create, update, submit, and track internship report drafts.
        </p>
      </div>

      <div className="card form-card">
        <h2 className="section-title">
          {editingId ? "Edit Draft" : "Create New Draft"}
        </h2>

        <form onSubmit={handleSave} className="form-grid">
          <input
            className="form-input"
            name="companyName"
            placeholder="Company Name"
            value={form.companyName}
            onChange={handleChange}
          />

          <input
            className="form-input"
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={handleChange}
          />

          <input
            className="form-input"
            name="endDate"
            type="date"
            value={form.endDate}
            onChange={handleChange}
          />

          <input
            className="form-input"
            name="attendanceRate"
            type="number"
            placeholder="Attendance Rate"
            value={form.attendanceRate}
            onChange={handleChange}
          />

          <input
            className="form-input"
            name="reportFileName"
            placeholder="Report File Name"
            value={form.reportFileName}
            onChange={handleChange}
          />

          <button className="btn btn-primary" type="submit">
            {editingId ? "Update Draft" : "Create Draft"}
          </button>
        </form>

        {message && <div className="message message-success">{message}</div>}
        {error && <div className="message message-error">{error}</div>}
      </div>

      <div className="card">
        <h2 className="section-title">Existing Reports</h2>

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Company</th>
                <th>Dates</th>
                <th>Attendance</th>
                <th>File</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => {
                const locked = report.submitted || report.status === "PENDING";

                return (
                  <tr key={report.id}>
                    <td>{report.id}</td>
                    <td>{report.companyName}</td>
                    <td>
                      {report.startDate} - {report.endDate}
                    </td>
                    <td>{report.attendanceRate}%</td>
                    <td>{report.reportFileName}</td>
                    <td>
                      <span className={getStatusBadgeClass(report.status)}>
                        {report.status}
                      </span>
                    </td>
                    <td>{String(report.submitted)}</td>
                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-secondary"
                          disabled={locked}
                          onClick={() => handleEdit(report)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          disabled={locked}
                          onClick={() => handleDelete(report.id)}
                        >
                          Delete
                        </button>
                        <button
                          className="btn btn-success"
                          disabled={locked}
                          onClick={() => handleSubmitReport(report.id)}
                        >
                          Submit
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {reports.length === 0 && (
                <tr>
                  <td colSpan="8">No reports found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

