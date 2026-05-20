import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusTimeline from "../components/StatusTimeline";
import { buildReportTimeline } from "../utils/timeline";

export default function InternshipReportPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const studentId = user?.userId || 2;

  const emptyForm = {
    studentId,
    companyName: "",
    startDate: "",
    endDate: "",
    attendanceRate: "",
    reportFileName: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [reports, setReports] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [originalDraftForm, setOriginalDraftForm] = useState(null);
  const [reportFile, setReportFile] = useState(null);
  const [activeTab, setActiveTab] = useState(1);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmSubmitId, setConfirmSubmitId] = useState(null);
  const [temporarySubmitDraftId, setTemporarySubmitDraftId] = useState(null);

  const [extraFields, setExtraFields] = useState({
    department: "",
    supervisorName: "",
    supervisorEmail: "",
    tasks: "",
    skills: "",
    challenges: "",
    totalWorkingDays: "",
  });

  const loadReports = async () => {
    const res = await apiClient.get("/reports");
    setReports(res.data);
  };

  useEffect(() => {
    let cancelled = false;

    const fetchReports = async () => {
      const res = await apiClient.get("/reports");
      if (!cancelled) {
        setReports(res.data);
      }
    };

    fetchReports();

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (selectedReportId && !reports.some((report) => report.id === selectedReportId)) {
      setSelectedReportId(null);
    }
  }, [reports, selectedReportId]);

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

  const handleReportFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;

    setReportFile(selectedFile);
    setForm({
      ...form,
      reportFileName: selectedFile ? selectedFile.name : "",
    });
  };

  const buildReportPayload = () => ({
    studentId,
    companyName: form.companyName,
    startDate: form.startDate,
    endDate: form.endDate,
    attendanceRate: form.attendanceRate === "" ? null : Number(form.attendanceRate),
    reportFileName: form.reportFileName,
  });

  const buildReportFormData = (payload) => {
    const formData = new FormData();
    formData.append(
      "report",
      new Blob([JSON.stringify(payload)], { type: "application/json" })
    );

    if (reportFile) {
      formData.append("reportFile", reportFile);
    }

    return formData;
  };

  const getComparableForm = (source) => ({
    companyName: source.companyName || "",
    startDate: source.startDate || "",
    endDate: source.endDate || "",
    attendanceRate: source.attendanceRate === "" || source.attendanceRate === null || source.attendanceRate === undefined
      ? ""
      : Number(source.attendanceRate),
    reportFileName: source.reportFileName || "",
  });

  const hasDraftChanges = () => {
    if (!originalDraftForm) return true;
    if (reportFile) return true;

    return JSON.stringify(getComparableForm(form)) !== JSON.stringify(originalDraftForm);
  };

  const resetExtraFields = () => {
    setExtraFields({
      department: "",
      supervisorName: "",
      supervisorEmail: "",
      tasks: "",
      skills: "",
      challenges: "",
      totalWorkingDays: "",
    });
  };

  const resetDraftEditor = () => {
    setEditingId(null);
    setOriginalDraftForm(null);
    setTemporarySubmitDraftId(null);
    setReportFile(null);
    setForm({
      ...emptyForm,
      studentId,
    });
    resetExtraFields();
    setActiveTab(1);
  };

  const validateReportForm = ({ requirePdf }) => {
    const attendanceRate = form.attendanceRate === "" ? null : Number(form.attendanceRate);

    if (attendanceRate === null || Number.isNaN(attendanceRate)) {
      return "Attendance rate is required";
    }

    if (attendanceRate < 0 || attendanceRate > 100) {
      return "Attendance rate must be between 0 and 100";
    }

    if (requirePdf && !form.reportFileName.trim()) {
      return "Signed PDF report is required";
    }

    if (requirePdf && !form.reportFileName.trim().toLowerCase().endsWith(".pdf")) {
      return "Report file must be a PDF";
    }

    if (reportFile && reportFile.size === 0) {
      return "Signed PDF report upload cannot be empty";
    }

    return "";
  };

  const handleSave = async () => {
    setError("");
    setMessage("");

    const validationError = validateReportForm({ requirePdf: false });
    if (validationError) {
      setError(validationError);
      return null;
    }

    if (editingId && !hasDraftChanges()) {
      setMessage("No changes to save.");
      return editingId;
    }

    const payload = buildReportPayload();
    const requestBody = reportFile ? buildReportFormData(payload) : payload;

    try {
      if (editingId) {
        await apiClient.put(`/reports/${editingId}`, requestBody);
        setOriginalDraftForm(getComparableForm(payload));
        setReportFile(null);
        setMessage("Report draft updated successfully.");
        await loadReports();
        return editingId;
      } else {
        const res = await apiClient.post("/reports", requestBody);
        setEditingId(res.data.id);
        setOriginalDraftForm(getComparableForm(res.data));
        setReportFile(null);
        setMessage("Report draft saved successfully.");
        await loadReports();
        return res.data.id;
      }
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
      return null;
    }
  };

  const handleSubmit = async () => {
    setError("");
    setMessage("");

    const validationError = validateReportForm({ requirePdf: true });
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = buildReportPayload();
    let reportId = editingId;
    let createdDuringSubmit = false;

    try {
      if (reportId) {
        if (hasDraftChanges()) {
          const requestBody = reportFile ? buildReportFormData(payload) : payload;
          const updateRes = await apiClient.put(`/reports/${reportId}`, requestBody);
          setOriginalDraftForm(getComparableForm(updateRes.data));
          setReportFile(null);
        }
      } else {
        const requestBody = reportFile ? buildReportFormData(payload) : payload;
        const createRes = await apiClient.post("/reports", requestBody);
        reportId = createRes.data.id;
        setEditingId(reportId);
        setOriginalDraftForm(getComparableForm(createRes.data));
        setReportFile(null);
        createdDuringSubmit = true;
      }

      await apiClient.post(`/reports/${reportId}/submit`);
      setMessage("Report submitted successfully.");
      resetDraftEditor();
      await loadReports();
    } catch (err) {
      if (createdDuringSubmit && reportId) {
        try {
          await apiClient.delete(`/reports/${reportId}`);
          resetDraftEditor();
          await loadReports();
        } catch {
          // If cleanup fails, leave the created draft available for manual recovery.
        }
      }
      setError(err.response?.data?.message || "Submit failed");
    }
  };
  const handleSaveAndSubmit = async () => {
    setError("");
    setMessage("");

    const validationError = validateReportForm({ requirePdf: true });
    if (validationError) {
      setError(validationError);
      return;
    }

    let targetId = editingId;

    if (!targetId || hasDraftChanges()) {
      targetId = await handleSave();
      if (!targetId) {
        return;
      }
    }

    setTemporarySubmitDraftId(!editingId ? targetId : null);
    setConfirmSubmitId(targetId);
  };

  const handleEdit = (report) => {
    if (report.submitted || report.status === "PENDING") return;

    const draftForm = {
      studentId: report.studentId || studentId,
      companyName: report.companyName || "",
      startDate: report.startDate || "",
      endDate: report.endDate || "",
      attendanceRate: report.attendanceRate || "",
      reportFileName: report.reportFileName || "",
    };

    setForm(draftForm);
    setOriginalDraftForm(getComparableForm(draftForm));
    setReportFile(null);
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
        setOriginalDraftForm(null);
        setForm({
          ...emptyForm,
          studentId,
        });
      }

      if (selectedReportId === id) {
        setSelectedReportId(null);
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
      if (editingId === id) {
        resetDraftEditor();
      }
      await loadReports();
    } catch (err) {
      if (temporarySubmitDraftId === id) {
        try {
          await apiClient.delete(`/reports/${id}`);
          resetDraftEditor();
          await loadReports();
        } catch {
          // If cleanup fails, keep the draft so the user can recover it manually.
        }
      }
      setError(err.response?.data?.message || "Submit failed");
    }
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleSelectReport = (reportId) => {
    setSelectedReportId(reportId);
  };

  const isInteractiveTarget = (target) => {
    return Boolean(target?.closest?.("button, input, textarea, select, a"));
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "PENDING":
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

  return (
    <RolePageShell>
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
        <p>
          Fill out your report, submit it for supervisor verification, and track the certification-aware workflow from one place.
        </p>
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
              <label className="report-field-label">
                Supervisor Corporate Email
              </label>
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
              <label className="report-field-label">
                Tasks / Responsibilities *
              </label>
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
              <label className="report-field-label">
                Challenges Encountered
              </label>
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
            <button
              className="btn btn-secondary"
              onClick={() => setActiveTab(1)}
            >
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
          <h2 className="report-card-title">
            Documents & Attendance Information
          </h2>

          <div className="report-form-grid">
            <div>
              <label className="report-field-label">Total Working Days *</label>
              <input
                className="form-input"
                name="totalWorkingDays"
                value={extraFields.totalWorkingDays}
                onChange={handleExtraChange}
                placeholder="30"
              />
            </div>

            <div>
              <label className="report-field-label">
                Attendance Rate (%) *
              </label>
              <input
                className="form-input"
                name="attendanceRate"
                type="number"
                min={0}
                max={100}
                value={form.attendanceRate}
                onChange={handleChange}
                placeholder="95"
              />
            </div>

            <div className="report-form-grid-full">
              <label className="report-field-label">Signed PDF Report *</label>
              <input
                className="form-input"
                name="reportFile"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleReportFileChange}
              />
            </div>

            <div className="report-form-grid-full">
              <div className="report-upload-box">
                <div>
                  <strong>{form.reportFileName || "No PDF selected"}</strong>
                  <br />
                  Max 10 MB · PDF only
                </div>
              </div>
            </div>
          </div>

          <div className="report-info-banner">
            <strong>After submission:</strong> your report status will become{" "}
            <strong>"PENDING"</strong>. After the supervisor completes certification, the
            status becomes <strong>"CERTIFIED"</strong> and the report becomes ready for
            coordinator assessment. Submitted reports can no longer be edited or deleted.
          </div>

          <div className="report-bottom-actions">
            <button
              className="btn btn-secondary"
              onClick={() => setActiveTab(2)}
            >
              ← Previous
            </button>
            <button className="btn btn-primary" onClick={handleSaveAndSubmit}>
              Save & Submit
            </button>
          </div>
        </div>
      )}

      {message && <div className="message message-success">{message}</div>}
      {error && <div className="message message-error">{error}</div>}

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Delete draft?"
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
        open={confirmSubmitId !== null}
        title="Submit report?"
        message="Submitting locks editing and deleting this report."
        confirmLabel="Submit"
        confirmClassName="btn btn-success"
        cancelLabel="Cancel"
        onCancel={() => setConfirmSubmitId(null)}
        onConfirm={async () => {
          const targetId = confirmSubmitId;
          setConfirmSubmitId(null);
          await handleDraftSubmit(targetId);
        }}
      />

      <div className="report-card">
        <h2 className="report-drafts-title">Saved Drafts</h2>

        <div className="report-draft-list">
          {reports.length === 0 && <div>No saved report drafts yet.</div>}

          {reports.map((report) => {
            const locked = report.submitted || report.status === "PENDING";
            const selected = selectedReportId === report.id;

            return (
              <div
                className={`report-draft-card report-draft-card-clickable ${
                  selected ? "selected" : ""
                }`}
                key={report.id}
                role="button"
                tabIndex={0}
                aria-label={`View history for ${report.companyName || "internship report"}`}
                onClick={(event) => {
                  if (isInteractiveTarget(event.target)) return;
                  handleSelectReport(report.id);
                }}
                onKeyDown={(event) => {
                  if (isInteractiveTarget(event.target)) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleSelectReport(report.id);
                  }
                }}
              >
                <div className="report-draft-main">
                  <div className="report-draft-company">
                    {report.companyName}
                  </div>

                  <div className="report-draft-meta">
                    <div>
                      <strong>Dates:</strong> {report.startDate} -{" "}
                      {report.endDate}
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
                    {report.certifiedAt && (
                      <div>
                        <strong>Certified At:</strong> {new Date(report.certifiedAt).toLocaleString()}
                      </div>
                    )}
                    {report.certificationMethod && (
                      <div>
                        <strong>Certification Method:</strong> {report.certificationMethod}
                      </div>
                    )}
                    {report.certifiedByEmail && (
                      <div>
                        <strong>Certified By:</strong> {report.certifiedByEmail}
                      </div>
                    )}
                    {report.assessmentFeedback && (
                      <div>
                        <strong>Assessment Feedback:</strong> {report.assessmentFeedback}
                      </div>
                    )}
                    {report.assessedByEmail && (
                      <div>
                        <strong>Assessed By:</strong> {report.assessedByEmail}
                      </div>
                    )}
                    {report.assessedAt && (
                      <div>
                        <strong>Assessed At:</strong> {new Date(report.assessedAt).toLocaleString()}
                      </div>
                    )}
                  </div>

                  {selected && (
                    <StatusTimeline
                      title="Lifecycle Timeline"
                      items={buildReportTimeline(report)}
                      emptyMessage="No status history has been recorded for this report yet."
                    />
                  )}
                </div>

                <div
                  className="report-draft-actions"
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    className={selected ? "btn btn-primary" : "btn btn-secondary"}
                    onClick={() => handleSelectReport(report.id)}
                  >
                    View History
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={locked}
                    onClick={() => handleEdit(report)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={locked}
                    onClick={() => setConfirmDeleteId(report.id)}
                  >
                    Delete
                  </button>

                  <button
                    type="button"
                    className="btn btn-success"
                    disabled={locked}
                    onClick={() => setConfirmSubmitId(report.id)}
                  >
                    Submit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </RolePageShell>
  );
}
