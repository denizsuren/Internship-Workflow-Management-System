import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StatusTrackingPage from "../StatusTrackingPage";
import apiClient from "../../api/apiClient";

vi.mock("../../api/apiClient", () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock("../../context/useAuth", () => ({
  useAuth: () => ({
    user: { userId: 10, role: "STUDENT" },
    logout: vi.fn(),
  }),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("../../components/RolePageShell", () => ({
  default: ({ children }) => <div data-testid="role-page-shell">{children}</div>,
}));

describe("StatusTrackingPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders empty state when student has no reports", async () => {
    apiClient.get.mockImplementation((path) => {
      if (path === "/reports") return Promise.resolve({ data: [] });
      if (path === "/supervisor-requests") return Promise.resolve({ data: [] });
      return Promise.reject(new Error(`Unexpected path ${path}`));
    });

    render(<StatusTrackingPage />);

    expect(await screen.findByText("No Status History Yet")).toBeInTheDocument();
    expect(screen.getByText(/Create an internship report first/i)).toBeInTheDocument();
  });

  it("loads reports and displays selected report status history", async () => {
    apiClient.get.mockImplementation((path) => {
      if (path === "/reports") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              studentId: 10,
              companyName: "ASELSAN",
              startDate: "2025-07-01",
              endDate: "2025-07-30",
              attendanceRate: 100,
              status: "PENDING",
              certificationStatus: "PENDING",
              submitted: true,
              statusHistory:
                "2026-05-19T10:00:00 - Report draft created\n2026-05-19T11:00:00 - Report submitted and waiting for supervisor certification",
            },
          ],
        });
      }

      if (path === "/supervisor-requests") {
        return Promise.resolve({ data: [] });
      }

      return Promise.reject(new Error(`Unexpected path ${path}`));
    });

    render(<StatusTrackingPage />);

    expect((await screen.findAllByText("ASELSAN")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("SUBMITTED").length).toBeGreaterThan(0);
    expect(screen.getByText("Report draft created")).toBeInTheDocument();
    expect(
      screen.getByText("Report submitted and waiting for supervisor certification")
    ).toBeInTheDocument();
  });

  it("lets user choose a different report from the list", async () => {
    const user = userEvent.setup();

    apiClient.get.mockImplementation((path) => {
      if (path === "/reports") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              studentId: 10,
              companyName: "ASELSAN",
              startDate: "2025-07-01",
              endDate: "2025-07-30",
              attendanceRate: 100,
              status: "PENDING",
              certificationStatus: "PENDING",
              submitted: true,
              statusHistory: "2026-05-19T10:00:00 - ASELSAN history",
            },
            {
              id: 2,
              studentId: 10,
              companyName: "HAVELSAN",
              startDate: "2025-08-01",
              endDate: "2025-08-30",
              attendanceRate: 95,
              status: "CERTIFIED",
              certificationStatus: "CERTIFIED",
              submitted: true,
              statusHistory: "2026-05-19T11:00:00 - HAVELSAN history",
            },
          ],
        });
      }

      if (path === "/supervisor-requests") {
        return Promise.resolve({ data: [] });
      }

      return Promise.reject(new Error(`Unexpected path ${path}`));
    });

    render(<StatusTrackingPage />);

    expect((await screen.findAllByText("ASELSAN")).length).toBeGreaterThan(0);
    expect(screen.getByText("ASELSAN history")).toBeInTheDocument();

    const buttons = screen.getAllByRole("button", { name: /View History/i });
    await user.click(buttons[1]);

    expect(await screen.findByText("HAVELSAN history")).toBeInTheDocument();
  });

  it("opens report history when the report card is clicked", async () => {
    const user = userEvent.setup();

    apiClient.get.mockImplementation((path) => {
      if (path === "/reports") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              studentId: 10,
              companyName: "ASELSAN",
              startDate: "2025-07-01",
              endDate: "2025-07-30",
              attendanceRate: 100,
              status: "PENDING",
              certificationStatus: "PENDING",
              submitted: true,
              statusHistory: "2026-05-19T10:00:00 - ASELSAN history",
            },
            {
              id: 2,
              studentId: 10,
              companyName: "HAVELSAN",
              startDate: "2025-08-01",
              endDate: "2025-08-30",
              attendanceRate: 95,
              status: "CERTIFIED",
              certificationStatus: "CERTIFIED",
              submitted: true,
              statusHistory: "2026-05-19T11:00:00 - HAVELSAN history",
            },
          ],
        });
      }

      if (path === "/supervisor-requests") {
        return Promise.resolve({ data: [] });
      }

      return Promise.reject(new Error(`Unexpected path ${path}`));
    });

    render(<StatusTrackingPage />);

    expect(await screen.findByText("ASELSAN history")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Open history for HAVELSAN/i }));

    expect(await screen.findByText("HAVELSAN history")).toBeInTheDocument();
  });

  it("shows error message when report data cannot be loaded", async () => {
    apiClient.get.mockImplementation((path) => {
      if (path === "/reports") {
        return Promise.reject({
          response: { data: { message: "Reports failed" } },
        });
      }

      if (path === "/supervisor-requests") {
        return Promise.resolve({ data: [] });
      }

      return Promise.reject(new Error(`Unexpected path ${path}`));
    });

    render(<StatusTrackingPage />);

    expect(await screen.findByText("Reports failed")).toBeInTheDocument();
  });

  it("still renders reports if supervisor request loading fails", async () => {
    apiClient.get.mockImplementation((path) => {
      if (path === "/reports") {
        return Promise.resolve({
          data: [
            {
              id: 1,
              studentId: 10,
              companyName: "ASELSAN",
              status: "DRAFT",
              certificationStatus: "NOT_REQUESTED",
              submitted: false,
              statusHistory: "2026-05-19T10:00:00 - Report draft created",
            },
          ],
        });
      }

      if (path === "/supervisor-requests") {
        return Promise.reject(new Error("Supervisor requests failed"));
      }

      return Promise.reject(new Error(`Unexpected path ${path}`));
    });

    render(<StatusTrackingPage />);

    expect((await screen.findAllByText("ASELSAN")).length).toBeGreaterThan(0);
    expect(screen.queryByText("Supervisor requests failed")).not.toBeInTheDocument();
  });
});
