export function getShellVariant(role) {
  return role === "STUDENT" ? "student" : "admin";
}

export function getReadableRole(role) {
  switch (role) {
    case "STUDENT":
      return "Student";
    case "COORDINATOR":
      return "Internship Coordinator";
    case "ADMIN":
      return "Administrator";
    case "ADVISOR":
      return "Academic Advisor";
    case "SUPERVISOR":
      return "Company Supervisor";
    default:
      return "User";
  }
}

export function getRoleNavigation(role) {
  switch (role) {
    case "STUDENT":
      return [
        { label: "Dashboard", path: "/" },
        { label: "Company Registration", path: "/companies" },
        { label: "Internship Report", path: "/reports" },
        { label: "Supervisor Request", path: "/supervisor-requests" },
      ];

    case "COORDINATOR":
      return [
        { label: "Dashboard", path: "/" },
        { label: "Company Review", path: "/companies" },
        { label: "Semester Management", path: "/semesters" },
        { label: "Supervisor Requests", path: "/supervisor-requests" },
        { label: "Assess Internships", path: "/assessments" },
      ];

    case "ADMIN":
      return [
        { label: "Dashboard", path: "/" },
        { label: "Company Review", path: "/companies" },
        { label: "Semester Management", path: "/semesters" },
        { label: "Supervisor Requests", path: "/supervisor-requests" },
        { label: "Company Registrations", path: "/companies" },
        { label: "Assess Internships", path: "/assessments" },
      ];

    case "ADVISOR":
      return [{ label: "Dashboard", path: "/" }];

    case "SUPERVISOR":
      return [{ label: "Dashboard", path: "/" }];

    default:
      return [{ label: "Dashboard", path: "/" }];
  }
}
