import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getReadableRole,
  getRoleNavigation,
  getShellVariant,
} from "../utils/roleNavigation";

export default function RoleSidebar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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
    <aside className={`${prefix}-sidebar`}>
      <div className={`${prefix}-sidebar-top`}>
        <div className={`${prefix}-sidebar-brand`}>
          <div className={`${prefix}-sidebar-brand-icon`}>I</div>
          <div className={`${prefix}-sidebar-brand-text`}>
            <p className={`${prefix}-sidebar-brand-title`}>IWMS</p>
            <p className={`${prefix}-sidebar-brand-subtitle`}>
              Internship Management
            </p>
          </div>
        </div>

        <div className={`${prefix}-sidebar-nav`}>
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`${prefix}-sidebar-link ${
                isActivePath(item.path) ? "active" : ""
              }`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>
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

