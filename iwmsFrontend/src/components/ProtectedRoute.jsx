import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, authReady } = useAuth();

  if (!authReady) {
    return <div className="page-container">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="page-container">
        <div className="card">
          <h2 className="section-title">Access denied</h2>
          <p>You do not have permission to view this page.</p>
          <div className="message message-error">Forbidden (role mismatch).</div>
        </div>
      </div>
    );
  }

  return children;
}