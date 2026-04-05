import { useEffect, useState } from "react";
import axios from "axios";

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
    const res = await axios.get("http://localhost:8080/api/semesters");
    setSemesters(res.data);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
        await axios.put(`http://localhost:8080/api/semesters/${editingId}`, form);
        setMessage("Semester updated");
      } else {
        await axios.post("http://localhost:8080/api/semesters", form);
        setMessage("Semester created");
      }

      setForm(emptyForm);
      setEditingId(null);
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.error || "Save failed");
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
      await axios.post(`http://localhost:8080/api/semesters/${id}/deactivate`);
      setMessage("Semester deactivated");
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.error || "Deactivate failed");
    }
  };

  const handleDelete = async (id) => {
    setMessage("");
    setError("");

    try {
      await axios.delete(`http://localhost:8080/api/semesters/${id}`);
      setMessage("Semester deleted");
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      loadSemesters();
    } catch (err) {
      setError(err.response?.data?.error || "Delete failed");
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>Semester Management Page</h1>

      <form
        onSubmit={handleSave}
        style={{
          display: "grid",
          gap: "10px",
          maxWidth: "420px",
          marginBottom: "30px",
        }}
      >
        <input
          name="semesterName"
          placeholder="Semester Name"
          value={form.semesterName}
          onChange={handleChange}
        />

        <input
          name="academicYear"
          placeholder="Academic Year"
          value={form.academicYear}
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
          name="submissionDeadline"
          type="date"
          value={form.submissionDeadline}
          onChange={handleChange}
        />

        <select name="status" value={form.status} onChange={handleChange}>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>

        <button type="submit">
          {editingId ? "Update Semester" : "Create Semester"}
        </button>
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Existing Semesters</h2>

      <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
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
          {semesters.map((semester) => (
            <tr key={semester.id}>
              <td>{semester.id}</td>
              <td>{semester.semesterName}</td>
              <td>{semester.academicYear}</td>
              <td>{semester.startDate} - {semester.endDate}</td>
              <td>{semester.submissionDeadline}</td>
              <td>{semester.status}</td>
              <td>
                <button onClick={() => handleEdit(semester)}>Edit</button>{" "}
                <button onClick={() => handleDeactivate(semester.id)}>Deactivate</button>{" "}
                <button onClick={() => handleDelete(semester.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}