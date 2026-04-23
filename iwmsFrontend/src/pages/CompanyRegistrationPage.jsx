import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/useAuth";
import RolePageShell from "../components/RolePageShell";

export default function CompanyRegistrationPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const studentId = user?.userId || 2;
  const [form, setForm] = useState({
    registeredByStudentId: studentId,
    companyName: "",
    companyEmail: "",
    phoneNumber: "",
    address: "",
  });

  const isStudent = user?.role === "STUDENT";

  const loadCompanies = async () => {
    const res = await apiClient.get("/companies");
    setCompanies(res.data);
  };

  useEffect(() => {
    let cancelled = false;

    const fetchCompanies = async () => {
      const res = await apiClient.get("/companies");
      if (!cancelled) {
        setCompanies(res.data);
      }
    };

    fetchCompanies();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiClient.post("/companies", {
        ...form,
        registeredByStudentId: studentId,
      });
      setMessage("Company registration submitted successfully.");
      setForm((prev) => ({
        ...prev,
        companyName: "",
        companyEmail: "",
        phoneNumber: "",
        address: "",
      }));
      loadCompanies();
    } catch (err) {
      setError(err.response?.data?.message || "Company registration failed");
    }
  };

  const handleReview = async (id, action) => {
    setMessage("");
    setError("");

    try {
      await apiClient.post(`/companies/${id}/${action}`);
      setMessage(`Company ${action === "approve" ? "approved" : "rejected"} successfully.`);
      loadCompanies();
    } catch (err) {
      setError(err.response?.data?.message || "Review action failed");
    }
  };

  const myCompanies = useMemo(() => {
    return companies.filter((company) => company.registeredByStudentId === studentId);
  }, [companies, studentId]);

  const pendingCompanies = useMemo(() => {
    return companies.filter((company) => company.status === "PENDING");
  }, [companies]);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "badge badge-approved";
      case "REJECTED":
        return "badge badge-rejected";
      case "PENDING":
      default:
        return "badge badge-pending";
    }
  };

  return (
    <RolePageShell>
      <div className={isStudent ? "student-topbar" : "admin-topbar"}>
        <div>
          <div className="student-breadcrumb">
            IWMS &nbsp;&gt;&nbsp; <strong>Companies</strong>
          </div>
          <h1 className="admin-page-title">
            {isStudent ? "Company Registration" : "Company Approval"}
          </h1>
          <p className="admin-page-subtitle">
            {isStudent
              ? "Register your internship company for admin approval."
              : "Review pending company registrations for the demo flow."}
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

      {isStudent && (
        <div className="report-card">
          <h2 className="report-card-title">Register New Company</h2>

          <form onSubmit={handleSubmit} className="report-form-grid">
            <div>
              <label className="report-field-label">Company Name *</label>
              <input
                className="form-input"
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                placeholder="Company name"
              />
            </div>

            <div>
              <label className="report-field-label">Company Email *</label>
              <input
                className="form-input"
                name="companyEmail"
                type="email"
                value={form.companyEmail}
                onChange={handleChange}
                placeholder="contact@company.com"
              />
            </div>

            <div>
              <label className="report-field-label">Phone Number</label>
              <input
                className="form-input"
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handleChange}
                placeholder="+90 ..."
              />
            </div>

            <div>
              <label className="report-field-label">Address</label>
              <input
                className="form-input"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Ankara"
              />
            </div>

            <div>
              <button className="btn btn-primary" type="submit">
                Submit Registration
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="report-card">
        <h2 className="report-card-title">
          {isStudent ? "My Company Registrations" : "Pending Company Registrations"}
        </h2>

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Email</th>
                <th>Status</th>
                <th>Student</th>
                {!isStudent && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {(isStudent ? myCompanies : pendingCompanies).map((company) => (
                <tr key={company.id}>
                  <td>{company.companyName}</td>
                  <td>{company.companyEmail}</td>
                  <td>
                    <span className={getStatusBadgeClass(company.status)}>
                      {company.status}
                    </span>
                  </td>
                  <td>Student #{company.registeredByStudentId}</td>
                  {!isStudent && (
                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-success"
                          onClick={() => handleReview(company.id, "approve")}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleReview(company.id, "reject")}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}

              {(isStudent ? myCompanies : pendingCompanies).length === 0 && (
                <tr>
                  <td colSpan={isStudent ? 4 : 5}>No companies found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </RolePageShell>
  );
}
