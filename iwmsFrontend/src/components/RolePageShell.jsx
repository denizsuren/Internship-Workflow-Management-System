import { useAuth } from "../context/useAuth";
import RoleSidebar from "./RoleSidebar";
import { getShellVariant } from "../utils/roleNavigation.jsx";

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
