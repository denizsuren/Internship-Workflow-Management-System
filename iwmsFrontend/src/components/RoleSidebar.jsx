import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/ThemeContext";
import {
  getReadableRole,
  getRoleNavigation,
  getShellVariant,
} from "../utils/roleNavigation.jsx";

export default function RoleSidebar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const variant = getShellVariant(user?.role);
  const prefix = variant === "student" ? "student" : "admin";
  const navItems = getRoleNavigation(user?.role);

  const initials = (user?.fullName || "User")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const isActivePath = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
      <aside className={`${prefix}-sidebar`} style={{
        display: "flex",
        flexDirection: "column",
      }}>
        <div className={`${prefix}-sidebar-top`} style={{ flex: 1 }}>
          <div className={`${prefix}-sidebar-brand`}>
            <div className={`${prefix}-sidebar-brand-icon`} style={{
              width: 38, height: 38, borderRadius: 10,
              background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, overflow: "hidden", position: "relative",
            }}>
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                {/* I harfi — kalın dikey çizgi */}
                <rect x="11" y="4" width="4" height="18" rx="2" fill="white"/>
                {/* Üst yatay çizgi */}
                <rect x="6" y="4" width="14" height="3.5" rx="1.75" fill="white" opacity="0.7"/>
                {/* Alt yatay çizgi */}
                <rect x="6" y="18.5" width="14" height="3.5" rx="1.75" fill="white" opacity="0.7"/>
                {/* Sağ üst köşe aksanı — dinamizm */}
                <circle cx="21" cy="6" r="2.5" fill="white" opacity="0.4"/>
              </svg>
            </div>
            <div className={`${prefix}-sidebar-brand-text`}>
              <p className={`${prefix}-sidebar-brand-title`}>IWMS</p>
              <p className={`${prefix}-sidebar-brand-subtitle`}>
                Internship Management
              </p>
            </div>
          </div>
          <div className={`${prefix}-sidebar-nav`}>
            {navItems.map((item) => {
              return (
                  <button
                      key={item.path}
                      className={`${prefix}-sidebar-link ${isActivePath(item.path) ? "active" : ""}`}
                      onClick={() => navigate(item.path)}>
        <span style={{ display: "flex", alignItems: "center", width: 16, height: 16, flexShrink: 0 }}>
          {item.icon}
        </span>
                    {item.label}
                  </button>
              );
            })}
          </div>


        </div>
        <div style={{
          padding: "10px 18px",
          background: theme === "dark" ? "rgba(167,139,250,0.08)" : "rgba(91,63,212,0.05)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
  <span style={{
    fontSize: 12,
    color: "var(--text-muted)",
    fontStyle: "italic",
    letterSpacing: "0.02em",
  }}>
    {theme === "dark" ? "Dark mode" : "Light mode"}
  </span>
          <button
              onClick={toggleTheme}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                border: "none",
                background: "transparent",
                cursor: "pointer",
                fontSize: 15,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
        <div className={`${prefix}-sidebar-user`}>
          <div className={`${prefix}-sidebar-user-avatar`}>{initials}</div>

          <div className={`${prefix}-sidebar-user-text`}>
          <span className={`${prefix}-sidebar-user-name`}>
            {user?.fullName || "User"}
          </span>
            <span className={`${prefix}-sidebar-user-role`}>
            {getReadableRole(user?.role)}
          </span>
          </div>
        </div>
      </aside>
  );
}
