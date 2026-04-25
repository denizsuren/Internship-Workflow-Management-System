import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";
import ConfirmDialog from "../components/ConfirmDialog";

const emptyForm = {
  contentType: "ANNOUNCEMENT",
  title: "",
  body: "",
  published: true,
};

export default function FaqAnnouncementManagementPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState("ALL");
  const [editingId, setEditingId] = useState(null);
  const [originalContentForm, setOriginalContentForm] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadItems = async () => {
    try {
      const response = await apiClient.get("/content");
      setItems(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Content could not be loaded.");
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const filteredItems = useMemo(() => {
    if (activeTab === "ALL") return items;
    return items.filter((item) => item.contentType === activeTab);
  }, [items, activeTab]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setInfoMessage("");
  };

  const getComparableContentForm = (source) => ({
    contentType: source.contentType || "ANNOUNCEMENT",
    title: (source.title || "").trim(),
    body: (source.body || "").trim(),
    published: Boolean(source.published),
  });

  const hasContentChanges = () => {
    if (!originalContentForm) return true;

    const currentForm = getComparableContentForm(form);
    return currentForm.contentType !== originalContentForm.contentType
      || currentForm.title !== originalContentForm.title
      || currentForm.body !== originalContentForm.body
      || currentForm.published !== originalContentForm.published;
  };

  const handleEdit = (item) => {
    const editableForm = {
      contentType: item.contentType || "ANNOUNCEMENT",
      title: item.title || "",
      body: item.body || "",
      published: Boolean(item.published),
    };

    setEditingId(item.id);
    setForm(editableForm);
    setOriginalContentForm(getComparableContentForm(editableForm));
    setMessage("");
    setInfoMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setOriginalContentForm(null);
    setForm(emptyForm);
    setInfoMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setInfoMessage("");
    setError("");

    if (editingId && !hasContentChanges()) {
      setInfoMessage("No changes to save.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingId) {
        await apiClient.put(`/content/${editingId}`, form);
        setMessage("Content updated successfully.");
      } else {
        await apiClient.post("/content", form);
        setMessage("Content created successfully.");
      }

      resetForm();
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.message || "Content could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setMessage("");
    setInfoMessage("");
    setError("");

    try {
      await apiClient.delete(`/content/${id}`);
      setMessage("Content deleted successfully.");
      if (editingId === id) {
        resetForm();
      }
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.message || "Content could not be deleted.");
    }
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const getTypeBadgeClass = (type) => {
    return type === "FAQ" ? "badge badge-verified" : "badge badge-pending";
  };

  return (
    <RolePageShell>
      <div className="admin-topbar">
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>FAQ & Announcements</strong>
          </div>
          <h1 className="admin-page-title">FAQ & Announcements</h1>
          <p className="coord-dashboard-subtitle">
            Create, update, publish, and remove FAQ entries and announcements.
          </p>
        </div>

        <div className="student-topbar-actions">
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      {message && <div className="message message-success">{message}</div>}
      {infoMessage && <div className="message message-info">{infoMessage}</div>}
      {error && <div className="message message-error">{error}</div>}

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Delete content item?"
        message="Are you sure you want to delete this item?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        confirmClassName="btn btn-danger"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          const targetId = confirmDeleteId;
          setConfirmDeleteId(null);
          await handleDelete(targetId);
        }}
      />

      <div className="assessment-grid">
        <section className="assessment-detail-card">
          <div className="company-admin-detail-header">
            <div>
              <h2 className="company-admin-detail-title">
                {editingId ? "Edit Content" : "Create New Content"}
              </h2>
              <p className="company-admin-detail-domain">
                Manage system-wide FAQ and announcement entries.
              </p>
            </div>
          </div>

          <form className="content-management-form" onSubmit={handleSubmit}>
            <div className="assessment-detail-grid">
              <div>
                <label className="form-label">Content Type</label>
                <select
                  className="form-input"
                  name="contentType"
                  value={form.contentType}
                  onChange={handleChange}
                >
                  <option value="ANNOUNCEMENT">Announcement</option>
                  <option value="FAQ">FAQ</option>
                </select>
              </div>

              <div>
                <label className="form-label">Published</label>
                <div style={{ paddingTop: 12 }}>
                  <label className="company-public-checkbox">
                    <input
                      type="checkbox"
                      name="published"
                      checked={form.published}
                      onChange={handleChange}
                    />
                    <span>Visible to users immediately</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="company-admin-note-block">
              <label className="form-label">Title</label>
              <input
                className="form-input"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder={
                  form.contentType === "ANNOUNCEMENT"
                    ? "Example: Summer 2026 Deadline"
                    : "Example: What is the minimum duration?"
                }
              />
            </div>

            <div className="company-admin-note-block">
              <label className="form-label">Content</label>
              <textarea
                className="report-textarea company-admin-textarea"
                name="body"
                value={form.body}
                onChange={handleChange}
                rows={6}
                placeholder={
                  form.contentType === "ANNOUNCEMENT"
                    ? "Write the announcement text..."
                    : "Write the FAQ answer..."
                }
              />
            </div>

            <div className="company-admin-actions">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? editingId
                    ? "Updating..."
                    : "Creating..."
                  : editingId
                    ? "Update Content"
                    : "Create Content"}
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
          <div className="company-admin-tabs">
            {["ALL", "ANNOUNCEMENT", "FAQ"].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`company-admin-tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="assessment-list">
            {filteredItems.length === 0 && (
              <div className="company-admin-empty">No content items found.</div>
            )}

            {filteredItems.map((item) => (
              <div className="assessment-list-item" key={item.id}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="assessment-list-title">{item.title}</div>
                  <div className="assessment-list-subtitle">
                    {item.body.length > 140
                      ? `${item.body.slice(0, 140)}...`
                      : item.body}
                  </div>
                  <div className="assessment-list-date">
                    {item.updatedAt
                      ? `Updated ${new Date(item.updatedAt).toLocaleString()}`
                      : "Recently updated"}
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <span className={getTypeBadgeClass(item.contentType)}>
                      {item.contentType}
                    </span>
                    <span
                      className={
                        item.published
                          ? "badge badge-approved"
                          : "badge badge-draft"
                      }
                    >
                      {item.published ? "PUBLISHED" : "DRAFT"}
                    </span>
                  </div>
                </div>

                <div className="company-admin-actions" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setConfirmDeleteId(item.id)}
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
