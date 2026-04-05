import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("student@iwms.local");
  const [password, setPassword] = useState("1234");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:8080/api/auth/login", {
        email,
        password,
      });

      login(res.data);

      if (res.data.role === "STUDENT") {
        navigate("/reports");
      } else if (res.data.role === "COORDINATOR" || res.data.role === "ADMIN") {
        navigate("/semesters");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">IWMS Login</h1>
        <p className="page-subtitle">
          Sign in with one of the seeded demo users.
        </p>
      </div>

      <div className="card form-card">
        <form onSubmit={handleLogin} className="form-grid">
          <input
            className="form-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="form-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="btn btn-primary" type="submit">
            Login
          </button>
        </form>

        {error && <div className="message message-error">{error}</div>}
      </div>
    </div>
  );
}