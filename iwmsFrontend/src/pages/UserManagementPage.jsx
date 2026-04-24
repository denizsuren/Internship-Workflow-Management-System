import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  role: "STUDENT",
  active: true,
};

export default function UserManagementPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadUsers = async () => {
    try {
      const response = await apiClient.get("/users");
      setUsers(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Users could not be loaded.");
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setForm({
      fullName: user.fullName,
      email: user.email,
      password: "",
      role: user.role,
      active: user.active,
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      if (editingId) {
        await apiClient.put(`/users/${editingId}`, form);
        setMessage("User updated successfully.");
      } else {
        await apiClient.post("/users", form);
        setMessage("User created successfully.");
      }

      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "User could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (id) => {
    setMessage("");
    setError("");

    try {
      await apiClient.post(`/users/${id}/toggle-active`);
      setMessage("User status updated successfully.");
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "User status could not be updated.");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this user?");
    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      await apiClient.delete(`/users/${id}`);
      setMessage("User deleted successfully.");
      if (editingId === id) {
        resetForm();
      }
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "User could not be deleted.");
    }
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case "ADMIN":
        return "badge badge-rejected";
      case "COORDINATOR":
        return "badge badge-verified";
      case "STUDENT":
        return "badge badge-pending";
      case "ADVISOR":
      case "SUPERVISOR":
        return "badge badge-draft";
      default:
        return "badge badge-draft";
    }
  };

  return (
    <RolePageShell>
      <div className="admin-topbar">
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>User Management</strong>
          </div>
          <h1 className="admin-page-title">User Management</h1>
          <p className="coord-dashboard-subtitle">
            Create, update, activate, deactivate, and remove internal user accounts.
          </p>
        </div>

        <div className="student-topbar-actions">
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      {message && <div className="message message-success">{message}</div>}
      {error && <div className="message message-error">{error}</div>}

      <div className="assessment-grid">
        <section className="assessment-detail-card">
          <div className="company-admin-detail-header">
            <div>
              <h2 className="company-admin-detail-title">
                {editingId ? "Edit User" : "Create New User"}
              </h2>
              <p className="company-admin-detail-domain">
                Manage internal system user accounts and role assignments.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="assessment-detail-grid">
              <div>
                <label className="form-label">Full Name</label>
                <input
                  className="form-input"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Example: Ayşe Yılmaz"
                />
              </div>

              <div>
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@iwms.local"
                />
              </div>

              <div>
                <label className="form-label">
                  Password {editingId ? "(leave blank to keep current)" : ""}
                </label>
                <input
                  className="form-input"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={editingId ? "Optional password update" : "Enter password"}
                />
              </div>

              <div>
                <label className="form-label">Role</label>
                <select
                  className="form-input"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                >
                  <option value="STUDENT">Student</option>
                  <option value="COORDINATOR">Coordinator</option>
                  <option value="ADMIN">Admin</option>
                  <option value="ADVISOR">Advisor</option>
                  <option value="SUPERVISOR">Supervisor</option>
                </select>
              </div>
            </div>

            <div className="company-admin-note-block">
              <label className="company-public-checkbox">
                <input
                  type="checkbox"
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                />
                <span>User is active</span>
              </label>
            </div>

            <div className="company-admin-actions">
              <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? editingId
                    ? "Updating..."
                    : "Creating..."
                  : editingId
                    ? "Update User"
                    : "Create User"}
              </button>

              <button
                className="btn btn-secondary"
                type="button"
                onClick={resetForm}
              >
                Clear Form
              </button>
            </div>
          </form>
        </section>

        <section className="assessment-list-card">
          <div className="company-admin-detail-header">
            <div>
              <h2 className="company-admin-detail-title">Existing Users</h2>
              <p className="company-admin-detail-domain">
                Total users: {users.length}
              </p>
            </div>
          </div>

          <div className="assessment-list">
            {users.length === 0 && (
              <div className="company-admin-empty">No users found.</div>
            )}

            {users.map((user) => (
              <div className="assessment-list-item" key={user.id}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="assessment-list-title">{user.fullName}</div>
                  <div className="assessment-list-subtitle">{user.email}</div>
                  <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span className={getRoleBadgeClass(user.role)}>{user.role}</span>
                    <span className={user.active ? "badge badge-approved" : "badge badge-draft"}>
                      {user.active ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </div>
                </div>

                <div className="company-admin-actions" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleEdit(user)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleToggleActive(user.id)}
                  >
                    {user.active ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDelete(user.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </RolePageShell>
  );
}