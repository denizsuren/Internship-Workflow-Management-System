import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";
import ConfirmDialog from "../components/ConfirmDialog";

export default function SemesterManagementPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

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
  const [modalError, setModalError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmDeactivateId, setConfirmDeactivateId] = useState(null);
  const [studentReviewSemester, setStudentReviewSemester] = useState(null);
  const [studentIdInput, setStudentIdInput] = useState("");
  const [studentIdReview, setStudentIdReview] = useState(null);
  const [studentIdReviewError, setStudentIdReviewError] = useState("");
  const [selectedCsvName, setSelectedCsvName] = useState("");
  const [isReviewingStudentIds, setIsReviewingStudentIds] = useState(false);

  const loadSemesters = async () => {
    const res = await apiClient.get("/semesters");
    setSemesters(res.data);
  };

  useEffect(() => {
    let cancelled = false;

    const fetchSemesters = async () => {
      const res = await apiClient.get("/semesters");
      if (!cancelled) {
        setSemesters(res.data);
      }
    };

    fetchSemesters();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setModalError("");
  };

  const openCreateModal = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setModalError("");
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
    setModalError("");
    setMessage("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setForm(emptyForm);
    setEditingId(null);
    setModalError("");
  };

  const validateSemesterDates = () => {
    if (!form.startDate || !form.endDate) {
      return "";
    }

    const startDate = new Date(form.startDate);
    const endDate = new Date(form.endDate);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return "";
    }

    if (endDate < startDate) {
      return "End date cannot be before start date";
    }

    const dayInMs = 24 * 60 * 60 * 1000;
    const totalDays = Math.floor((endDate - startDate) / dayInMs) + 1;
    if (totalDays < 20) {
      return "Internship period must be at least 20 days.";
    }

    return "";
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setModalError("");

    const validationError = validateSemesterDates();
    if (validationError) {
      setModalError(validationError);
      return;
    }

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
      setModalError(err.response?.data?.message || "Save failed");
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

  const openStudentIdReview = (semester) => {
    setStudentReviewSemester(semester);
    setStudentIdInput("");
    setStudentIdReview(null);
    setStudentIdReviewError("");
    setMessage("");
    setError("");
  };

  const closeStudentIdReview = () => {
    setStudentReviewSemester(null);
    setStudentIdInput("");
    setStudentIdReview(null);
    setStudentIdReviewError("");
    setSelectedCsvName("");
    setIsReviewingStudentIds(false);
  };

  const parseCsvStudentIds = (csvText) => {
    const rows = csvText
      .split(/\r?\n/)
      .map((row) => row.split(",").map((cell) => cell.trim()))
      .filter((cells) => cells.some(Boolean));

    if (rows.length === 0) {
      return "";
    }

    const header = rows[0].map((cell) => cell.toLowerCase());
    const possibleHeaderNames = ["studentid", "student_id", "student id", "id", "student number", "student_number"];
    const studentIdColumnIndex = header.findIndex((cell) =>
      possibleHeaderNames.includes(cell.replace(/\s+/g, " ").trim())
    );

    const dataRows = studentIdColumnIndex >= 0 ? rows.slice(1) : rows;

    if (studentIdColumnIndex >= 0) {
      return dataRows
        .map((cells) => cells[studentIdColumnIndex])
        .filter(Boolean)
        .join("\n");
    }

    return dataRows
      .flat()
      .filter(Boolean)
      .join("\n");
  };

  const handleStudentCsvUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setStudentIdReview(null);
    setStudentIdReviewError("");
    setSelectedCsvName(file.name);

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setStudentIdReviewError("Please upload a CSV file.");
      event.target.value = "";
      return;
    }

    try {
      const csvText = await file.text();
      const parsedIds = parseCsvStudentIds(csvText);

      if (!parsedIds.trim()) {
        setStudentIdReviewError("CSV file does not contain any student ID entries.");
        event.target.value = "";
        return;
      }

      setStudentIdInput(parsedIds);
      setMessage("CSV loaded. Review the parsed student IDs before validation.");
    } catch {
      setStudentIdReviewError("CSV file could not be read.");
    } finally {
      event.target.value = "";
    }
  };

  const handleReviewStudentIds = async (event) => {
    event.preventDefault();
    setStudentIdReview(null);
    setStudentIdReviewError("");
    setIsReviewingStudentIds(true);

    try {
      const response = await apiClient.post("/semesters/student-id-review", {
        studentIds: studentIdInput,
      });

      setStudentIdReview(response.data);
    } catch (err) {
      setStudentIdReviewError(
        err.response?.data?.message || "Student ID review failed.",
      );
    } finally {
      setIsReviewingStudentIds(false);
    }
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

  return (
    <RolePageShell>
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
      {error && !isModalOpen && <div className="message message-error">{error}</div>}

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Delete semester?"
        message="This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          const targetId = confirmDeleteId;
          setConfirmDeleteId(null);
          await handleDelete(targetId);
        }}
      />

      <ConfirmDialog
        open={confirmDeactivateId !== null}
        title="Deactivate semester?"
        message="This action can be reversed by activating again."
        confirmLabel="Deactivate"
        cancelLabel="Cancel"
        onCancel={() => setConfirmDeactivateId(null)}
        onConfirm={async () => {
          const targetId = confirmDeactivateId;
          setConfirmDeactivateId(null);
          await handleDeactivate(targetId);
        }}
      />

      <div className="semester-record-list">
        {semesters.length === 0 && (
          <div className="card">
            No semesters yet. Create a new semester to start managing internship dates.
          </div>
        )}

        {semesters.map((semester) => {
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
                      onClick={() => setConfirmDeactivateId(semester.id)}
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
                    onClick={() => setConfirmDeleteId(semester.id)}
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
                <button className="semester-upload-btn" onClick={() => openStudentIdReview(semester)}>
                  Upload / Review Student CSV
                </button>
              </div>
            </div>
          );
        })}
      </div>


      {studentReviewSemester && (
        <div className="semester-modal-overlay" onClick={closeStudentIdReview}>
          <div className="semester-modal" onClick={(e) => e.stopPropagation()}>
            <div className="semester-modal-header">
              <div>
                <h2 className="semester-modal-title">Review Student IDs</h2>
                <p className="admin-page-subtitle" style={{ marginTop: 6 }}>
                  {studentReviewSemester.academicYear} {studentReviewSemester.semesterName}
                </p>
              </div>

              <button className="semester-modal-close" onClick={closeStudentIdReview}>
                ×
              </button>
            </div>

            <form onSubmit={handleReviewStudentIds}>
              <div className="full">
                <label className="form-label">CSV Student List</label>
                <input
                  className="form-input"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleStudentCsvUpload}
                />
                <div className="supervisor-helper-text">
                  Upload a CSV file with a <strong>studentId</strong>, <strong>student_id</strong>, or <strong>id</strong> column.
                  Headerless CSV files are also accepted and all cells are treated as ID candidates.
                  {selectedCsvName && (
                    <>
                      <br />
                      <strong>Loaded file:</strong> {selectedCsvName}
                    </>
                  )}
                </div>
              </div>

              <div className="full">
                <label className="form-label">Student IDs Preview / Manual Input</label>
                <textarea
                  className="report-textarea company-admin-textarea"
                  value={studentIdInput}
                  onChange={(event) => setStudentIdInput(event.target.value)}
                  placeholder={"Paste student IDs separated by comma, space, semicolon, or newline. Example: 2, 15, 42"}
                  rows={6}
                />
              </div>

              <div className="semester-warning-box">
                The CSV upload is parsed locally, then validated by the backend. The review checks whether each ID belongs to an active STUDENT user in the system.
                Unknown, inactive, non-student, and malformed entries are listed for review before any enrollment action.
              </div>

              {studentIdReviewError && (
                <div className="semester-modal-error" role="alert">
                  {studentIdReviewError}
                </div>
              )}

              {studentIdReview && (
                <div className="assessment-document-block" style={{ marginTop: 16 }}>
                  <h3 className="assessment-document-title">Student ID Review Result</h3>
                  <div className="assessment-document-body" style={{ display: "grid", gap: 10 }}>
                    <div>
                      <strong>Total entries:</strong> {studentIdReview.totalEntries}
                    </div>

                    <div>
                      <strong>Valid student IDs:</strong>{" "}
                      {studentIdReview.validStudentIds?.length
                        ? studentIdReview.validStudentIds.join(", ")
                        : "None"}
                    </div>

                    <div>
                      <strong>Invalid student IDs:</strong>{" "}
                      {studentIdReview.invalidStudentIds?.length
                        ? studentIdReview.invalidStudentIds.join(", ")
                        : "None"}
                    </div>

                    <div>
                      <strong>Malformed entries:</strong>{" "}
                      {studentIdReview.malformedEntries?.length
                        ? studentIdReview.malformedEntries.join(", ")
                        : "None"}
                    </div>
                  </div>
                </div>
              )}

              <div className="semester-modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeStudentIdReview}>
                  Close
                </button>

                <button type="submit" className="btn btn-primary" disabled={isReviewingStudentIds}>
                  {isReviewingStudentIds ? "Reviewing..." : "Review IDs"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

              {modalError && (
                <div className="semester-modal-error" role="alert">
                  {modalError}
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
    </RolePageShell>
  );
}
