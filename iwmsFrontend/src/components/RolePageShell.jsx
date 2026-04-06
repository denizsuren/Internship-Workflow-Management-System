import { useAuth } from "../context/AuthContext";
import RoleSidebar from "./RoleSidebar";
import { getShellVariant } from "../utils/roleNavigation";

export default function RolePageShell({ children }) {
  const { user } = useAuth();

  const variant = getShellVariant(user?.role);
  const workspaceClass =
    variant === "student" ? "student-workspace" : "admin-workspace";
  const mainClass = variant === "student" ? "student-main" : "admin-main";

  return (
    <div className={workspaceClass}>
      <RoleSidebar />
      <main className={mainClass}>{children}</main>
    </div>
  );
}

