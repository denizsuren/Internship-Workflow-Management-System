import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";

export default function SemesterManagementPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const emptyForm = {
    semesterName: "",
    academicYear: "",
    startDate: "",
    endDate: "",
    submissionDeadline: "",
    status: "ACTIVE",
  };

  const [form, setForm] = useState(emptyForm);
  const [semesters, setSemesters] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadSemesters = async () => {
    const res = await apiClient.get("/semesters");
    setSemesters(res.data);
  };

  useEffect(() => {
    loadSemesters();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateModal = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setMessage("");
    setIsModalOpen(true);
  };

  const openEditModal = (semester) => {
    setForm({
      semesterName: semester.semesterName || "",
      academicYear: semester.academicYear || "",
      startDate: semester.startDate || "",
      endDate: semester.endDate || "",
      submissionDeadline: semester.submissionDeadline || "",
      status: semester.status || "ACTIVE",
    });
    setEditingId(semester.id);
    setError("");
    setMessage("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      if (editingId) {
        await apiClient.put(`/semesters/${editingId}`, form);
        setMessage("Semester updated successfully.");
      } else {
        await apiClient.post("/semesters", form);
        setMessage("Semester created successfully.");
      }

      closeModal();
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleDeactivate = async (id) => {
    setMessage("");
    setError("");

    try {
      await apiClient.post(`/semesters/${id}/deactivate`);
      setMessage("Semester deactivated successfully.");
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.message || "Deactivate failed");
    }
  };

  const handleActivate = async (semester) => {
    setMessage("");
    setError("");

    try {
      await apiClient.put(`/semesters/${semester.id}`, {
        semesterName: semester.semesterName,
        academicYear: semester.academicYear,
        startDate: semester.startDate,
        endDate: semester.endDate,
        submissionDeadline: semester.submissionDeadline,
        status: "ACTIVE",
      });

      setMessage("Semester activated successfully.");
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.message || "Activate failed");
    }
  };

  const handleDelete = async (id) => {
    setMessage("");
    setError("");

    try {
      await apiClient.delete(`/semesters/${id}`);
      setMessage("Semester deleted successfully.");
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const handleUploadStudentList = () => {
    setMessage("");
    setError("");
    setMessage("Student list upload is a UI placeholder in the current prototype.");
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "ACTIVE":
        return "badge badge-active";
      case "INACTIVE":
        return "badge badge-inactive";
      case "COMPLETED":
        return "badge badge-completed";
      default:
        return "badge badge-draft";
    }
  };

  const activeSemester = semesters.find((semester) => semester.status === "ACTIVE");

  const pseudoEnrollment = (semester) => {
    return 160 + ((semester.id || 1) * 37) % 140;
  };

  const createdDateText = (createdAt) => {
    if (!createdAt) return "Created recently";
    const parsed = new Date(createdAt);
    if (Number.isNaN(parsed.getTime())) return "Created recently";
    return `Created: ${parsed.toLocaleDateString()}`;
  };

  const showActiveWarning = form.status === "ACTIVE";

  const activeCount = useMemo(
    () => semesters.filter((semester) => semester.status === "ACTIVE").length,
    [semesters]
  );

  return (
    <div className="admin-workspace">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <div className="admin-sidebar-brand">
            <div className="admin-sidebar-brand-icon">I</div>
            <div className="admin-sidebar-brand-text">
              <p className="admin-sidebar-brand-title">IWMS</p>
              <p className="admin-sidebar-brand-subtitle">Internship Management</p>
            </div>
          </div>

          <div className="admin-sidebar-nav">
            <button className="admin-sidebar-link" onClick={() => navigate("/")}>
              Dashboard
            </button>

            <button className="admin-sidebar-link" onClick={() => navigate("/")}>
              User Management
            </button>

            <button className="admin-sidebar-link" onClick={() => navigate("/")}>
              Company Approvals
            </button>

            <button className="admin-sidebar-link active">
              Semester Management
            </button>

            <button className="admin-sidebar-link" onClick={() => navigate("/")}>
              FAQ & Announcements
            </button>
          </div>
        </div>

        <div className="admin-sidebar-user">
          <div className="admin-sidebar-user-avatar">
            {(user?.fullName || "U")
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <div className="admin-sidebar-user-text">
            <span className="admin-sidebar-user-name">{user?.fullName || "User"}</span>
            <span className="admin-sidebar-user-role">{user?.role || "Administrator"}</span>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <div className="student-breadcrumb">
              IWMS &nbsp;&gt;&nbsp; <strong>Semester Management</strong>
            </div>
            <h1 className="admin-page-title">Semester Management</h1>
            <p className="admin-page-subtitle">
              Define, configure, and manage internship semesters.
            </p>
          </div>

          <div className="student-topbar-actions">
            <button className="btn btn-primary" onClick={openCreateModal}>
              + New Semester
            </button>

            <button className="btn btn-secondary" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>

        <div className="semester-banner">
          <strong>Rule engine active:</strong> Minimum 20 business days · 1st year restriction ·
          80% attendance rule · no repeat company rule
        </div>

        {message && <div className="message message-success">{message}</div>}
        {error && <div className="message message-error">{error}</div>}

        <div className="semester-record-list">
          {semesters.length === 0 && (
            <div className="card">No semesters found.</div>
          )}

          {semesters.map((semester) => {
            const isActive = semester.status === "ACTIVE";
            const canActivate = semester.status !== "ACTIVE";
            const canDeactivate = semester.status === "ACTIVE";

            return (
              <div className="semester-record-card" key={semester.id}>
                <div className="semester-record-header">
                  <div>
                    <div className="semester-record-title-wrap">
                      <div className="semester-record-dot" />
                      <h2 className="semester-record-title">
                        {semester.academicYear} {semester.semesterName}
                      </h2>
                      <span className={getStatusBadgeClass(semester.status)}>
                        {semester.status}
                      </span>
                    </div>

                    <div className="semester-record-created">
                      {createdDateText(semester.createdAt)}
                    </div>
                  </div>

                  <div className="semester-record-actions">
                    <button
                      className="icon-btn"
                      onClick={() => openEditModal(semester)}
                    >
                      Edit
                    </button>

                    {canDeactivate && (
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleDeactivate(semester.id)}
                      >
                        Deactivate
                      </button>
                    )}

                    {canActivate && (
                      <button
                        className="btn btn-primary"
                        onClick={() => handleActivate(semester)}
                      >
                        Activate
                      </button>
                    )}

                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(semester.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="semester-record-meta">
                  <div className="semester-record-meta-item">
                    <span className="semester-record-meta-label">Internship Start</span>
                    <span className="semester-record-meta-value">{semester.startDate}</span>
                  </div>

                  <div className="semester-record-meta-item">
                    <span className="semester-record-meta-label">Internship End</span>
                    <span className="semester-record-meta-value">{semester.endDate}</span>
                  </div>

                  <div className="semester-record-meta-item">
                    <span className="semester-record-meta-label">Report Deadline</span>
                    <span className="semester-record-meta-value">
                      {semester.submissionDeadline}
                    </span>
                  </div>

                  <div className="semester-record-meta-item">
                    <span className="semester-record-meta-label">Enrolled Students</span>
                    <span className="semester-record-meta-value">
                      {pseudoEnrollment(semester)}
                    </span>
                  </div>
                </div>

                <div className="semester-record-footer">
                  <button className="semester-upload-btn" onClick={handleUploadStudentList}>
                    Upload Student List (CSV)
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {isModalOpen && (
          <div className="semester-modal-overlay" onClick={closeModal}>
            <div className="semester-modal" onClick={(e) => e.stopPropagation()}>
              <div className="semester-modal-header">
                <h2 className="semester-modal-title">
                  {editingId ? "Edit Semester" : "Create New Semester"}
                </h2>

                <button className="semester-modal-close" onClick={closeModal}>
                  ×
                </button>
              </div>

              <form onSubmit={handleSave}>
                <div className="semester-modal-grid">
                  <div>
                    <label className="form-label">Semester Name *</label>
                    <input
                      className="form-input"
                      name="semesterName"
                      placeholder="Spring Semester"
                      value={form.semesterName}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label className="form-label">Academic Year *</label>
                    <input
                      className="form-input"
                      name="academicYear"
                      placeholder="2025-2026"
                      value={form.academicYear}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="full">
                    <label className="form-label">Start Date</label>
                    <input
                      className="form-input"
                      name="startDate"
                      type="date"
                      value={form.startDate}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="full">
                    <label className="form-label">End Date</label>
                    <input
                      className="form-input"
                      name="endDate"
                      type="date"
                      value={form.endDate}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="full">
                    <label className="form-label">Report Submission Deadline</label>
                    <input
                      className="form-input"
                      name="submissionDeadline"
                      type="date"
                      value={form.submissionDeadline}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="full">
                    <label className="form-label">Semester Status</label>
                    <select
                      className="form-select"
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                </div>

                {showActiveWarning && (
                  <div className="semester-warning-box">
                    Only one semester can be active at a time. Activating this semester may
                    require the current active semester to be deactivated according to the
                    existing backend rules.
                    {activeSemester && (
                      <>
                        <br />
                        <strong>Current active semester:</strong> {activeSemester.academicYear}{" "}
                        {activeSemester.semesterName}
                      </>
                    )}
                  </div>
                )}

                <div className="semester-modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>

                  <button type="submit" className="btn btn-primary">
                    {editingId ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

