import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";

export default function InternshipReportPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const emptyForm = {
    studentId: user?.userId || 2,
    companyName: "",
    startDate: "",
    endDate: "",
    attendanceRate: "",
    reportFileName: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [reports, setReports] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState(1);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [extraFields, setExtraFields] = useState({
    department: "",
    supervisorName: "",
    supervisorEmail: "",
    tasks: "",
    skills: "",
    challenges: "",
    totalWorkingDays: "40",
  });

  const loadReports = async () => {
    const res = await apiClient.get("/reports");
    setReports(res.data);
  };

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      studentId: user?.userId || 2,
    }));
  }, [user]);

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

  const handleExtraChange = (e) => {
    setExtraFields({
      ...extraFields,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await apiClient.put(`/reports/${editingId}`, form);
        setMessage("Report draft updated successfully.");
      } else {
        const res = await apiClient.post("/reports", form);
        setEditingId(res.data.id);
        setMessage("Report draft saved successfully.");
      }

      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleSubmit = async () => {
    setError("");
    setMessage("");

    if (!editingId) {
      setError("Please save the draft before submitting.");
      return;
    }

    try {
      await apiClient.post(`/reports/${editingId}/submit`);
      setMessage("Report submitted successfully.");
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Submit failed");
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
    setActiveTab(1);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    setError("");
    setMessage("");

    try {
      await apiClient.delete(`/reports/${id}`);
      setMessage("Report deleted successfully.");

      if (editingId === id) {
        setEditingId(null);
        setForm({
          ...emptyForm,
          studentId: user?.userId || 2,
        });
      }

      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const handleDraftSubmit = async (id) => {
    setError("");
    setMessage("");

    try {
      await apiClient.post(`/reports/${id}/submit`);
      setMessage("Report submitted successfully.");
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Submit failed");
    }
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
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
    <div className="student-workspace">
      <aside className="student-sidebar">
        <div className="student-sidebar-top">
          <div className="student-sidebar-brand">
            <div className="student-sidebar-brand-icon">I</div>
            <div className="student-sidebar-brand-text">
              <p className="student-sidebar-brand-title">IWMS</p>
              <p className="student-sidebar-brand-subtitle">Internship Management</p>
            </div>
          </div>

          <div className="student-sidebar-nav">
            <button className="student-sidebar-link" onClick={() => navigate("/")}>
              Dashboard
            </button>

            <button className="student-sidebar-link active">
              Internship Report
            </button>

            <button className="student-sidebar-link" onClick={() => navigate("/")}>
              Status Tracking
            </button>

            <button
              className="student-sidebar-link"
              onClick={() => navigate("/supervisor-requests")}
            >
              Supervisor Request
            </button>
          </div>
        </div>

        <div className="student-sidebar-user">
          <div className="student-sidebar-user-avatar">
            {(user?.fullName || "U")
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <div className="student-sidebar-user-text">
            <span className="student-sidebar-user-name">{user?.fullName || "User"}</span>
            <span className="student-sidebar-user-role">
              {user?.role || "Student"}
            </span>
          </div>
        </div>
      </aside>

      <main className="student-main">
        <div className="student-topbar">
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>Internship Report</strong>
          </div>

          <div className="student-topbar-actions">
            <button className="btn btn-secondary" onClick={handleSave}>
              Save
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              Submit
            </button>
            <button className="btn btn-secondary" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>

        <div className="report-header">
          <h1>Internship Report</h1>
          <p>Fill out your report; the current prototype saves your core draft fields.</p>
        </div>

        <div className="report-tabs">
          <button
            className={`report-tab ${activeTab === 1 ? "active" : ""}`}
            onClick={() => setActiveTab(1)}
          >
            1. Internship Info
          </button>

          <button
            className={`report-tab ${activeTab === 2 ? "active" : ""}`}
            onClick={() => setActiveTab(2)}
          >
            2. Report Content
          </button>

          <button
            className={`report-tab ${activeTab === 3 ? "active" : ""}`}
            onClick={() => setActiveTab(3)}
          >
            3. Documents & Attendance
          </button>
        </div>

        {activeTab === 1 && (
          <div className="report-card">
            <h2 className="report-card-title">Internship & Company Details</h2>

            <div className="report-form-grid">
              <div>
                <label className="report-field-label">Start Date *</label>
                <input
                  className="form-input"
                  name="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="report-field-label">End Date *</label>
                <input
                  className="form-input"
                  name="endDate"
                  type="date"
                  value={form.endDate}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="report-field-label">Company Name *</label>
                <input
                  className="form-input"
                  name="companyName"
                  placeholder="Enter company name"
                  value={form.companyName}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="report-field-label">Department</label>
                <input
                  className="form-input"
                  name="department"
                  placeholder="Software Development"
                  value={extraFields.department}
                  onChange={handleExtraChange}
                />
              </div>

              <div>
                <label className="report-field-label">Supervisor Name</label>
                <input
                  className="form-input"
                  name="supervisorName"
                  placeholder="Enter supervisor name"
                  value={extraFields.supervisorName}
                  onChange={handleExtraChange}
                />
              </div>

              <div>
                <label className="report-field-label">Supervisor Corporate Email</label>
                <input
                  className="form-input"
                  name="supervisorEmail"
                  placeholder="name@company.com"
                  value={extraFields.supervisorEmail}
                  onChange={handleExtraChange}
                />
              </div>
            </div>

            <div className="report-bottom-actions">
              <button className="btn btn-secondary" disabled>
                ← Previous
              </button>
              <button className="btn btn-primary" onClick={() => setActiveTab(2)}>
                Next →
              </button>
            </div>
          </div>
        )}

        {activeTab === 2 && (
          <div className="report-card">
            <h2 className="report-card-title">Report Content</h2>

            <div className="report-form-grid">
              <div className="report-form-grid-full">
                <label className="report-field-label">Tasks / Responsibilities *</label>
                <textarea
                  className="report-textarea"
                  name="tasks"
                  value={extraFields.tasks}
                  onChange={handleExtraChange}
                  placeholder="Describe your main tasks and responsibilities during the internship."
                />
              </div>

              <div className="report-form-grid-full">
                <label className="report-field-label">Skills Learned</label>
                <textarea
                  className="report-textarea"
                  name="skills"
                  value={extraFields.skills}
                  onChange={handleExtraChange}
                  placeholder="Describe the technical and professional skills you gained."
                />
              </div>

              <div className="report-form-grid-full">
                <label className="report-field-label">Challenges Encountered</label>
                <textarea
                  className="report-textarea"
                  name="challenges"
                  value={extraFields.challenges}
                  onChange={handleExtraChange}
                  placeholder="Describe the main challenges or problems you encountered."
                />
              </div>
            </div>

            <div className="report-bottom-actions">
              <button className="btn btn-secondary" onClick={() => setActiveTab(1)}>
                ← Previous
              </button>
              <button className="btn btn-primary" onClick={() => setActiveTab(3)}>
                Next →
              </button>
            </div>
          </div>
        )}

        {activeTab === 3 && (
          <div className="report-card">
            <h2 className="report-card-title">Documents & Attendance Information</h2>

            <div className="report-form-grid">
              <div>
                <label className="report-field-label">Total Working Days *</label>
                <input
                  className="form-input"
                  name="totalWorkingDays"
                  value={extraFields.totalWorkingDays}
                  onChange={handleExtraChange}
                  placeholder="40"
                />
              </div>

              <div>
                <label className="report-field-label">Attendance Rate (%) *</label>
                <input
                  className="form-input"
                  name="attendanceRate"
                  type="number"
                  value={form.attendanceRate}
                  onChange={handleChange}
                  placeholder="95"
                />
              </div>

              <div className="report-form-grid-full">
                <label className="report-field-label">Signed PDF Report *</label>
                <input
                  className="form-input"
                  name="reportFileName"
                  placeholder="report.pdf"
                  value={form.reportFileName}
                  onChange={handleChange}
                />
              </div>

              <div className="report-form-grid-full">
                <div className="report-upload-box">
                  <div>
                    <strong>Drag and drop PDF file or click to upload</strong>
                    <br />
                    Max 10 MB · PDF only
                    <br />
                    <small>(UI placeholder for the current prototype)</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="report-info-banner">
              <strong>After submission:</strong> your report status will become
              {" "}
              <strong>"PENDING"</strong>. The coordinator will review the submitted
              internship report according to system rules.
            </div>

            <div className="report-bottom-actions">
              <button className="btn btn-secondary" onClick={() => setActiveTab(2)}>
                ← Previous
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                Save & Submit
              </button>
            </div>
          </div>
        )}

        {message && <div className="message message-success">{message}</div>}
        {error && <div className="message message-error">{error}</div>}

        <div className="report-card">
          <h2 className="report-drafts-title">Saved Drafts</h2>

          <div className="report-draft-list">
            {reports.length === 0 && <div>No saved report drafts yet.</div>}

            {reports.map((report) => {
              const locked = report.submitted || report.status === "PENDING";

              return (
                <div className="report-draft-card" key={report.id}>
                  <div className="report-draft-main">
                    <div className="report-draft-company">{report.companyName}</div>

                    <div className="report-draft-meta">
                      <div>
                        <strong>Dates:</strong> {report.startDate} - {report.endDate}
                      </div>
                      <div>
                        <strong>Attendance:</strong> {report.attendanceRate}%
                      </div>
                      <div>
                        <strong>File:</strong> {report.reportFileName || "-"}
                      </div>
                      <div>
                        <strong>Status:</strong>{" "}
                        <span className={getStatusBadgeClass(report.status)}>
                          {report.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="report-draft-actions">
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
                      onClick={() => handleDraftSubmit(report.id)}
                    >
                      Submit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

