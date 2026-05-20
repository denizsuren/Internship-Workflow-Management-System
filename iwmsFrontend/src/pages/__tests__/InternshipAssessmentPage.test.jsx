import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InternshipAssessmentPage from "../InternshipAssessmentPage";
import apiClient from "../../api/apiClient";

vi.mock("../../api/apiClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock("../../context/useAuth", () => ({
  useAuth: () => ({
    logout: vi.fn(),
  }),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("../../components/RolePageShell", () => ({
  default: ({ children }) => <div data-testid="role-page-shell">{children}</div>,
}));

const certifiedReport = {
  id: 1,
  studentId: 10,
  companyName: "ASELSAN",
  startDate: "2025-07-01",
  endDate: "2025-07-30",
  attendanceRate: 100,
  status: "CERTIFIED",
  certificationStatus: "CERTIFIED",
  submitted: true,
  certifiedByEmail: "mentor@aselsan.com",
  certifiedAt: "2026-05-19T10:00:00",
  createdAt: "2026-05-19T09:00:00",
  internshipResultSummary: "Student completed the internship.",
  supervisorEvaluation: "Student completed the internship.",
  supervisorSignature: "Mentor Signature",
  certificationMethod: "E_SIGNATURE",
};

function getAssessmentDetailCard() {
  const detailCard = document.querySelector(".assessment-detail-card");
  expect(detailCard).toBeTruthy();
  return detailCard;
}

async function findEditableFeedbackInput(detailCard) {
  await waitFor(() => {
    const editableTextbox = within(detailCard)
      .getAllByRole("textbox")
      .find((element) => !element.readOnly && !element.disabled);

    expect(editableTextbox).toBeTruthy();
  });

  return within(detailCard)
    .getAllByRole("textbox")
    .find((element) => !element.readOnly && !element.disabled);
}

async function findPrimaryActionButton(detailCard) {
  await waitFor(() => {
    const primaryButtons = Array.from(detailCard.querySelectorAll("button.btn-primary"));
    expect(primaryButtons.length).toBeGreaterThan(0);
  });

  const primaryButtons = Array.from(detailCard.querySelectorAll("button.btn-primary"));
  return primaryButtons[primaryButtons.length - 1];
}

describe("InternshipAssessmentPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads and displays only assessment-stage reports", async () => {
    apiClient.get.mockResolvedValue({
      data: [
        certifiedReport,
        {
          id: 2,
          studentId: 11,
          companyName: "Draft Company",
          status: "DRAFT",
          certificationStatus: "NOT_REQUESTED",
          submitted: false,
        },
      ],
    });

    render(<InternshipAssessmentPage />);

    expect(await screen.findByText("ASELSAN")).toBeInTheDocument();
    expect(screen.queryByText("Draft Company")).not.toBeInTheDocument();
    expect(screen.getAllByText("CERTIFIED").length).toBeGreaterThan(0);
  });

  it("shows internship duration as working days in compliance checks", async () => {
    apiClient.get.mockResolvedValue({
      data: [
        {
          ...certifiedReport,
          startDate: "2026-07-01",
          endDate: "2026-07-28",
        },
      ],
    });

    render(<InternshipAssessmentPage />);

    expect(await screen.findByText("20 working days recorded.")).toBeInTheDocument();
    expect(screen.queryByText(/calendar days recorded/i)).not.toBeInTheDocument();
  });

  it("shows empty assessment guidance when there are no certified reports", async () => {
    apiClient.get.mockResolvedValue({ data: [] });

    render(<InternshipAssessmentPage />);

    expect(
      await screen.findByText(/Only reports with/i)
    ).toBeInTheDocument();

    expect(screen.getAllByText(/CERTIFIED/i).length).toBeGreaterThan(0);
    expect(screen.getByText("No reports in this view")).toBeInTheDocument();
  });

  it("submits an approve assessment request", async () => {
    const user = userEvent.setup();

    apiClient.get.mockResolvedValue({ data: [certifiedReport] });
    apiClient.post.mockResolvedValue({ data: {} });

    render(<InternshipAssessmentPage />);

    expect(await screen.findByText("ASELSAN")).toBeInTheDocument();

    const detailCard = getAssessmentDetailCard();
    const feedbackInput = await findEditableFeedbackInput(detailCard);

    await user.clear(feedbackInput);
    await user.type(feedbackInput, "Approved after final review.");

    const submitButton = await findPrimaryActionButton(detailCard);
    await user.click(submitButton);

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith("/reports/1/assess", {
        decision: "APPROVED",
        feedback: "Approved after final review.",
      });
    });
  });

  it("shows backend error when assessment request fails", async () => {
    const user = userEvent.setup();

    apiClient.get.mockResolvedValue({ data: [certifiedReport] });
    apiClient.post.mockRejectedValue({
      response: { data: { message: "Assessment feedback is required" } },
    });

    render(<InternshipAssessmentPage />);

    expect(await screen.findByText("ASELSAN")).toBeInTheDocument();

    const detailCard = getAssessmentDetailCard();
    const submitButton = await findPrimaryActionButton(detailCard);

    await user.click(submitButton);

    expect(await screen.findByText("Assessment feedback is required")).toBeInTheDocument();
  });
});
