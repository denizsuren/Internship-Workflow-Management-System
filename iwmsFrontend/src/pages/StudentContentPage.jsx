import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import RolePageShell from "../components/RolePageShell";
import { useAuth } from "../context/useAuth";

export default function StudentContentPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [publishedContent, setPublishedContent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadContent = async () => {
      try {
        const response = await apiClient.get("/content/published");
        if (!cancelled) {
          setPublishedContent(response.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Published content could not be loaded.");
        }
      }
    };

    loadContent();

    return () => {
      cancelled = true;
    };
  }, []);

  const announcements = useMemo(() => {
    return publishedContent.filter((item) => item.contentType === "ANNOUNCEMENT");
  }, [publishedContent]);

  const faqs = useMemo(() => {
    return publishedContent.filter((item) => item.contentType === "FAQ");
  }, [publishedContent]);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const formatDate = (value) => {
    if (!value) return "Recently updated";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "Recently updated";
    return `Updated: ${parsed.toLocaleDateString()}`;
  };

  return (
    <RolePageShell>
      <div className="student-topbar">
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>FAQ & Announcements</strong>
          </div>
          <h1 className="admin-page-title">FAQ & Announcements</h1>
          <p className="admin-page-subtitle">
            View all published announcements and frequently asked questions.
          </p>
        </div>

        <div className="student-topbar-actions">
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      {error && <div className="message message-error">{error}</div>}

      <div className="coord-panel-grid" style={{ marginTop: 24 }}>
        <div className="coord-panel">
          <div className="coord-panel-header">
            <h2 className="coord-panel-title">Announcements</h2>
          </div>

          <div className="coord-panel-body">
            <div className="coord-list">
              {announcements.length === 0 && <div>No published announcements yet.</div>}

              {announcements.map((item) => (
                <div className="coord-list-item" key={item.id}>
                  <div className="coord-list-main">
                    <div className="coord-list-title">{item.title}</div>
                    <div className="coord-list-sub">{item.body}</div>
                    <div className="coord-list-meta" style={{ marginTop: 8 }}>
                      {formatDate(item.updatedAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="coord-panel">
          <div className="coord-panel-header">
            <h2 className="coord-panel-title">Frequently Asked Questions</h2>
          </div>

          <div className="coord-panel-body">
            <div className="coord-list">
              {faqs.length === 0 && <div>No published FAQ entries yet.</div>}

              {faqs.map((item) => (
                <div className="coord-list-item" key={item.id}>
                  <div className="coord-list-main">
                    <div className="coord-list-title">{item.title}</div>
                    <div className="coord-list-sub">{item.body}</div>
                    <div className="coord-list-meta" style={{ marginTop: 8 }}>
                      {formatDate(item.updatedAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </RolePageShell>
  );
}
