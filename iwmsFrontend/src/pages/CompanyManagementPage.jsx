import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import RolePageShell from "../components/RolePageShell";
import { useAuth } from "../context/AuthContext";
import apiClient from "../api/apiClient";

const tabs = ["PENDING", "APPROVED", "REJECTED", "ALL"];

export default function CompanyManagementPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [registrations, setRegistrations] = useState([]);
  const [activeTab, setActiveTab] = useState("PENDING");
  const [selectedId, setSelectedId] = useState(null);
  const [decisionNote, setDecisionNote] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadRegistrations = async () => {
    try {
      const response = await apiClient.get("/company-registrations");
      setRegistrations(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Company registrations could not be loaded.");
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const filteredRegistrations = useMemo(() => {
    if (activeTab === "ALL") {
      return registrations;
    }

    return registrations.filter((registration) => registration.status === activeTab);
  }, [registrations, activeTab]);

  useEffect(() => {
    if (filteredRegistrations.length === 0) {
      setSelectedId(null);
      return;
    }

    const selectedExists = filteredRegistrations.some((registration) => registration.id === selectedId);
    if (!selectedExists) {
      setSelectedId(filteredRegistrations[0].id);
    }
  }, [filteredRegistrations, selectedId]);

  const selectedRegistration = useMemo(() => {
    return registrations.find((registration) => registration.id === selectedId) || null;
  }, [registrations, selectedId]);

  useEffect(() => {
    setDecisionNote(selectedRegistration?.decisionNote || "");
  }, [selectedRegistration]);

  const pendingCount = useMemo(() => {
    return registrations.filter((registration) => registration.status === "PENDING").length;
  }, [registrations]);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleDecision = async (action) => {
    if (!selectedRegistration) return;

    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await apiClient.post(
        `/company-registrations/${selectedRegistration.id}/${action}`,
        { decisionNote },
      );

      setMessage(
        `${response.data.companyName} was ${action === "approve" ? "approved" : "rejected"} successfully.`,
      );
      await loadRegistrations();
    } catch (err) {
      setError(err.response?.data?.message || "Decision could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RolePageShell>
      <div className="admin-topbar">
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>Company Registrations</strong>
          </div>
          <h1 className="admin-page-title">Company Registration Review</h1>
          <p className="coord-dashboard-subtitle">
            Review pending company submissions and approve the domains that can be used in supervisor verification.
          </p>
        </div>

        <div className="student-topbar-actions">
          <div className="company-admin-summary-chip">
            Pending registrations: <strong>{pendingCount}</strong>
          </div>
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="company-admin-grid">
        <section className="company-admin-list-card">
          <div className="company-admin-tabs">
            {tabs.map((tab) => (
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

          <div className="company-admin-list">
            {filteredRegistrations.length === 0 && (
              <div className="company-admin-empty">No company registrations in this view.</div>
            )}

            {filteredRegistrations.map((registration) => (
              <button
                key={registration.id}
                type="button"
                className={`company-admin-list-item ${
                  registration.id === selectedId ? "selected" : ""
                }`}
                onClick={() => setSelectedId(registration.id)}
              >
                <div>
                  <div className="company-admin-list-title">{registration.companyName}</div>
                  <div className="company-admin-list-subtitle">{registration.companyDomain}</div>
                </div>

                <span className={`company-admin-status status-${registration.status.toLowerCase()}`}>
                  {registration.status}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="company-admin-detail-card">
          {!selectedRegistration && (
            <div className="company-admin-empty">Select a company registration to review its details.</div>
          )}

          {selectedRegistration && (
            <>
              <div className="company-admin-detail-header">
                <div>
                  <h2 className="company-admin-detail-title">{selectedRegistration.companyName}</h2>
                  <p className="company-admin-detail-domain">{selectedRegistration.companyDomain}</p>
                </div>

                <span
                  className={`company-admin-status status-${selectedRegistration.status.toLowerCase()}`}
                >
                  {selectedRegistration.status}
                </span>
              </div>

              <div className="company-admin-detail-grid">
                <div className="company-admin-field">
                  <span>Supervisor</span>
                  <strong>{selectedRegistration.supervisorName}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Supervisor Email</span>
                  <strong>{selectedRegistration.supervisorEmail}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Address</span>
                  <strong>{selectedRegistration.companyAddress}</strong>
                </div>
                <div className="company-admin-field">
                  <span>City</span>
                  <strong>{selectedRegistration.city}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Website</span>
                  <strong>{selectedRegistration.website || "Not provided"}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Phone</span>
                  <strong>{selectedRegistration.phoneNumber || "Not provided"}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Qualified Engineer Declared</span>
                  <strong>{selectedRegistration.qualifiedEngineerDeclared ? "Yes" : "No"}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Submitted</span>
                  <strong>
                    {selectedRegistration.createdAt
                      ? new Date(selectedRegistration.createdAt).toLocaleString()
                      : "Recently"}
                  </strong>
                </div>
                <div className="company-admin-field">
                  <span>Reviewed By</span>
                  <strong>{selectedRegistration.reviewedBy || "Not reviewed yet"}</strong>
                </div>
                <div className="company-admin-field">
                  <span>Reviewed At</span>
                  <strong>
                    {selectedRegistration.reviewedAt
                      ? new Date(selectedRegistration.reviewedAt).toLocaleString()
                      : "Not reviewed yet"}
                  </strong>
                </div>
              </div>

              <div className="company-admin-note-block">
                <label className="form-label">Decision Note</label>
                <textarea
                  className="report-textarea company-admin-textarea"
                  value={decisionNote}
                  onChange={(event) => setDecisionNote(event.target.value)}
                  placeholder="Optional approval / rejection note"
                  rows={5}
                />
              </div>

              {message && <div className="message message-success">{message}</div>}
              {error && <div className="message message-error">{error}</div>}

              {selectedRegistration.status === "PENDING" && (
                <div className="company-admin-actions">
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => handleDecision("approve")}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Saving..." : "Approve Company"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDecision("reject")}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Saving..." : "Reject Company"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </RolePageShell>
  );
}
