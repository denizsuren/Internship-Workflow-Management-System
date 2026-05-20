import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import RolePageShell from "../components/RolePageShell";
import { useAuth } from "../context/useAuth";
import apiClient from "../api/apiClient";

const tabs = ["PENDING", "APPROVED", "REJECTED", "ALL"];

export default function CompanyManagementPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [registrations, setRegistrations] = useState([]);
  const [activeTab, setActiveTab] = useState("PENDING");
  const [selectedId, setSelectedId] = useState(null);
  const [decisionNote, setDecisionNote] = useState("");
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadRegistrations = async () => {
    try {
      const response = await apiClient.get("/company-registrations");
      setRegistrations(response.data || []);
    } catch (err) {
      setNotice({
        type: "error",
        registrationId: null,
        text: err.response?.data?.message || "Company registrations could not be loaded.",
      });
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

  const counts = useMemo(() => {
    return Object.fromEntries(
        tabs.map((tab) => [
          tab,
          tab === "ALL"
              ? registrations.length
              : registrations.filter((registration) => registration.status === tab).length,
        ]),
    );
  }, [registrations]);

  useEffect(() => {
    if (filteredRegistrations.length === 0) {
      setSelectedId(null);
      return;
    }

    const selectedExists = filteredRegistrations.some((registration) => registration.id === selectedId);
    if (!selectedExists) {
      if (notice?.registrationId === selectedId) {
        return;
      }

      setSelectedId(filteredRegistrations[0].id);
    }
  }, [filteredRegistrations, notice, selectedId]);

  const selectedRegistration = useMemo(() => {
    return registrations.find((registration) => registration.id === selectedId) || null;
  }, [registrations, selectedId]);

  const visibleNotice = useMemo(() => {
    if (!notice) {
      return null;
    }

    if (!notice.registrationId || notice.registrationId === selectedRegistration?.id) {
      return notice;
    }

    return null;
  }, [notice, selectedRegistration]);

  useEffect(() => {
    setDecisionNote(selectedRegistration?.decisionNote || "");
  }, [selectedRegistration]);

  const clearNotice = () => {
    setNotice(null);
  };

  const handleTabChange = (nextTab) => {
    clearNotice();
    setActiveTab(nextTab);
  };

  const handleSelectRegistration = (registrationId) => {
    clearNotice();
    setSelectedId(registrationId);
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleDecision = async (action) => {
    if (!selectedRegistration) return;

    setNotice(null);
    setIsSubmitting(true);

    try {
      const response = await apiClient.post(
          `/company-registrations/${selectedRegistration.id}/${action}`,
          { decisionNote },
      );

      setNotice({
        type: "success",
        registrationId: response.data.id,
        text: `${response.data.companyName} was ${action === "approve" ? "approved" : "rejected"} successfully.`,
      });
      setRegistrations((currentRegistrations) =>
          currentRegistrations.map((registration) =>
              registration.id === response.data.id ? response.data : registration,
          ),
      );
    } catch (err) {
      setNotice({
        type: "error",
        registrationId: selectedRegistration.id,
        text: err.response?.data?.message || "Decision could not be saved.",
      });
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
              Pending registrations: <strong>{counts.PENDING}</strong>
            </div>
            <button className="btn btn-secondary" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>

        <div className="company-admin-grid">
          <section className="company-admin-list-card">
            <div style={{
              display: "flex", gap: 4, flexWrap: "wrap",
              borderBottom: "1px solid #e5e7eb", marginBottom: 16,
            }}>
              {[
                { key: "PENDING",  label: "Pending",  color: "#ea580c", bg: "#fff7ed" },
                { key: "APPROVED", label: "Approved", color: "#16a34a", bg: "#ecfdf5" },
                { key: "REJECTED", label: "Rejected", color: "#dc2626", bg: "#fef2f2" },
                { key: "ALL",      label: "All",      color: "#4f46e5", bg: "#eef2ff" },
              ].map((tab) => (
                  <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleTabChange(tab.key)}
                      style={{
                        padding: "10px 16px",
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontWeight: 700,
                        fontSize: 14,
                        color: activeTab === tab.key ? tab.color : "#64748b",
                        borderBottom: activeTab === tab.key ? `3px solid ${tab.color}` : "3px solid transparent",
                        marginBottom: -1,
                        transition: "all 0.15s",
                        display: "flex", alignItems: "center", gap: 6,
                      }}
                  >
                    {tab.label}
                    <span style={{
                      fontSize: 11, fontWeight: 700,
                      padding: "2px 7px", borderRadius: 999,
                      background: activeTab === tab.key ? tab.bg : "#f1f5f9",
                      color: activeTab === tab.key ? tab.color : "#94a3b8",
                    }}>
        {counts[tab.key]}
      </span>
                  </button>
              ))}
            </div>

            <div className="company-admin-list">
              {filteredRegistrations.length === 0 && (
                  <div style={{
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    padding: "48px 20px", textAlign: "center", gap: 10,
                  }}>
                    <div style={{ fontSize: 36, opacity: 0.4 }}>🏢</div>
                    <div style={{ fontWeight: 600, color: "#374151", fontSize: 15 }}>
                      No registrations found
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8", maxWidth: 240, lineHeight: 1.6 }}>
                      {activeTab === "PENDING" && "No pending company registrations."}
                      {activeTab === "APPROVED" && "No approved companies yet."}
                      {activeTab === "REJECTED" && "No rejected registrations."}
                      {activeTab === "ALL" && "No company registrations in the system."}
                    </div>
                  </div>
              )}

              {filteredRegistrations.map((registration) => (
                  <button
                      key={registration.id}
                      type="button"
                      className={`company-admin-list-item ${
                          registration.id === selectedId ? "selected" : ""
                      }`}
                      onClick={() => handleSelectRegistration(registration.id)}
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
                      <span>Company Sector</span>
                      <strong>{selectedRegistration.companySector || "Not provided"}</strong>
                    </div>

                    <div className="company-admin-field">
                      <span>Internship Availability</span>
                      <strong>{selectedRegistration.internshipAvailability || "Not provided"}</strong>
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

                  {visibleNotice && (
                      <div className={`message message-${visibleNotice.type}`}>
                        {visibleNotice.text}
                      </div>
                  )}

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
