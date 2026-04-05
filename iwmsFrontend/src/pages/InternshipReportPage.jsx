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
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
        setMessage("Report updated");
      } else {
        await axios.post("http://localhost:8080/api/reports", form);
        setMessage("Draft created");
      }

      setForm(emptyForm);
      setEditingId(null);
      loadReports();
    } catch (err) {
      setError(err.response?.data?.error || "Save failed");
    }
  };

  const handleEdit = (report) => {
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
      setMessage("Report deleted");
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
      setMessage("Report submitted");
      loadReports();
    } catch (err) {
      setError(err.response?.data?.error || "Submit failed");
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>Internship Report Page</h1>

      <form
        onSubmit={handleSave}
        style={{
          display: "grid",
          gap: "10px",
          maxWidth: "400px",
          marginBottom: "30px",
        }}
      >
        <input
          name="companyName"
          placeholder="Company Name"
          value={form.companyName}
          onChange={handleChange}
        />

        <input
          name="startDate"
          type="date"
          value={form.startDate}
          onChange={handleChange}
        />

        <input
          name="endDate"
          type="date"
          value={form.endDate}
          onChange={handleChange}
        />

        <input
          name="attendanceRate"
          type="number"
          placeholder="Attendance Rate"
          value={form.attendanceRate}
          onChange={handleChange}
        />

        <input
          name="reportFileName"
          placeholder="Report File Name"
          value={form.reportFileName}
          onChange={handleChange}
        />

        <button type="submit">
          {editingId ? "Update Draft" : "Create Draft"}
        </button>
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Existing Reports</h2>

      <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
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
          {reports.map((report) => (
            <tr key={report.id}>
              <td>{report.id}</td>
              <td>{report.companyName}</td>
              <td>{report.startDate} - {report.endDate}</td>
              <td>{report.attendanceRate}</td>
              <td>{report.reportFileName}</td>
              <td>{report.status}</td>
              <td>{String(report.submitted)}</td>
              <td>
                <button onClick={() => handleEdit(report)}>Edit</button>{" "}
                <button onClick={() => handleDelete(report.id)}>Delete</button>{" "}
                <button onClick={() => handleSubmitReport(report.id)}>Submit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}