import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

export default function SemesterManagementPage() {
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

      setForm(emptyForm);
      setEditingId(null);
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleEdit = (semester) => {
    setForm({
      semesterName: semester.semesterName || "",
      academicYear: semester.academicYear || "",
      startDate: semester.startDate || "",
      endDate: semester.endDate || "",
      submissionDeadline: semester.submissionDeadline || "",
      status: semester.status || "ACTIVE",
    });
    setEditingId(semester.id);
    setMessage("");
    setError("");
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

  const handleDelete = async (id) => {
    setMessage("");
    setError("");

    try {
      await apiClient.delete(`/semesters/${id}`);
      setMessage("Semester deleted successfully.");

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }

      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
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

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Semester Management</h1>
        <p className="page-subtitle">
          Create, edit, deactivate, and manage internship semesters.
        </p>
      </div>

      <div className="card form-card">
        <h2 className="section-title">
          {editingId ? "Edit Semester" : "Create New Semester"}
        </h2>

        <form onSubmit={handleSave} className="form-grid">
          <input
            className="form-input"
            name="semesterName"
            placeholder="Semester Name"
            value={form.semesterName}
            onChange={handleChange}
          />

          <input
            className="form-input"
            name="academicYear"
            placeholder="Academic Year"
            value={form.academicYear}
            onChange={handleChange}
          />

          <div className="form-field">
            <label className="form-label" htmlFor="semester-start-date">
              Semester Start Date
            </label>
            <input
              id="semester-start-date"
              className="form-input"
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="semester-end-date">
              Semester End Date
            </label>
            <input
              id="semester-end-date"
              className="form-input"
              name="endDate"
              type="date"
              value={form.endDate}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="submission-deadline">
              Report Submission Deadline
            </label>
            <input
              id="submission-deadline"
              className="form-input"
              name="submissionDeadline"
              type="date"
              value={form.submissionDeadline}
              onChange={handleChange}
            />
          </div>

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

          <button className="btn btn-primary" type="submit">
            {editingId ? "Update Semester" : "Create Semester"}
          </button>
        </form>

        {message && <div className="message message-success">{message}</div>}
        {error && <div className="message message-error">{error}</div>}
      </div>

      <div className="card">
        <h2 className="section-title">Existing Semesters</h2>

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Academic Year</th>
                <th>Dates</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {semesters.map((semester) => {
                const cannotDeactivate =
                  semester.status === "INACTIVE" ||
                  semester.status === "COMPLETED";

                return (
                  <tr key={semester.id}>
                    <td>{semester.id}</td>
                    <td>{semester.semesterName}</td>
                    <td>{semester.academicYear}</td>
                    <td>
                      {semester.startDate} - {semester.endDate}
                    </td>
                    <td>{semester.submissionDeadline}</td>
                    <td>
                      <span className={getStatusBadgeClass(semester.status)}>
                        {semester.status}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleEdit(semester)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-success"
                          disabled={cannotDeactivate}
                          onClick={() => handleDeactivate(semester.id)}
                        >
                          Deactivate
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(semester.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {semesters.length === 0 && (
                <tr>
                  <td colSpan="7">No semesters found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
