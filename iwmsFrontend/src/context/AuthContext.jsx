import { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../api/apiClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("iwmsAccessToken");

      if (!token) {
        setAuthReady(true);
        return;
      }

      try {
        const res = await apiClient.get("/auth/me");
        setUser(res.data);
      } catch (err) {
        localStorage.removeItem("iwmsAccessToken");
        localStorage.removeItem("iwmsUser");
        setUser(null);
      } finally {
        setAuthReady(true);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    const loginRes = await apiClient.post("/auth/login", {
      email,
      password,
    });

    const token = loginRes.data.accessToken;
    localStorage.setItem("iwmsAccessToken", token);

    const meRes = await apiClient.get("/auth/me");
    localStorage.setItem("iwmsUser", JSON.stringify(meRes.data));
    setUser(meRes.data);

    return meRes.data;
  };

  const logout = () => {
    localStorage.removeItem("iwmsAccessToken");
    localStorage.removeItem("iwmsUser");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, authReady }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}