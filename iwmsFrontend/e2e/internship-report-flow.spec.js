import { expect, test } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function waitUntilNotLoading(page, label = "page") {
  await expect.poll(
    async () => (await page.locator("body").innerText()).trim().toLowerCase(),
    {
      message: `${label} stayed in loading state`,
      timeout: 8000,
    }
  ).not.toBe("loading...");
}

async function loginAsStudent(page) {
  await page.goto("/login");

  await page.locator('input[type="email"], input[placeholder*="email" i]').first().fill("student@iwms.local");
  await page.locator('input[type="password"], input[placeholder*="password" i]').first().fill("1234");

  await page.getByRole("button", { name: /^Log In$/i }).click();

  await expect.poll(
    async () => {
      const state = await page.evaluate(() => ({
        token: localStorage.getItem("iwmsAccessToken"),
      }));

      return {
        leftLogin: !page.url().toLowerCase().endsWith("/login"),
        hasToken: Boolean(state.token),
      };
    },
    {
      message: "Student login did not complete",
      timeout: 8000,
    }
  ).toMatchObject({
    leftLogin: true,
    hasToken: true,
  });

  await waitUntilNotLoading(page, "student post-login");
}

async function openReportPage(page) {
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: /^Internship Report$/i })).toBeVisible();
  await waitUntilNotLoading(page, "internship report page");
}

async function fillReportInfoTab(page, companyName) {
  await page.locator('input[name="startDate"]').fill("2026-07-01");
  await page.locator('input[name="endDate"]').fill("2026-07-31");
  await page.locator('input[name="companyName"]').fill(companyName);
  await page.locator('input[name="department"]').fill("Software Development");
  await page.locator('input[name="supervisorName"]').fill("E2E Supervisor");
  await page.locator('input[name="supervisorEmail"]').fill("mentor@example-company.com");

  await page.getByRole("button", { name: /Next/i }).click();
}

async function fillReportContentTab(page) {
  await expect(page.getByRole("heading", { name: /Report Content/i })).toBeVisible();

  await page.locator('textarea[name="tasks"]').fill("Implemented and tested backend and frontend features.");
  await page.locator('textarea[name="skills"]').fill("React, Spring Boot, API testing, and documentation.");
  await page.locator('textarea[name="challenges"]').fill("Coordinating real upload flow with validation.");

  await page.getByRole("button", { name: /Next/i }).click();
}

async function fillDocumentsTab(page, { uploadPdf }) {
  await expect(page.getByRole("heading", { name: /Documents & Attendance Information/i })).toBeVisible();

  await page.locator('input[name="totalWorkingDays"]').fill("30");
  await page.locator('input[name="attendanceRate"]').fill("100");

  if (uploadPdf) {
    const pdfPath = path.join(__dirname, "fixtures", "sample-report.pdf");
    await page.locator('input[name="reportFile"]').setInputFiles(pdfPath);
    await expect(page.getByText("sample-report.pdf", { exact: true })).toBeVisible();
  }
}

test.describe("Internship report PDF submission flow", () => {
  test("student can submit an internship report with a real PDF upload", async ({ page }) => {
    const unique = Date.now();
    const companyName = `E2E Report Company ${unique}`;

    await loginAsStudent(page);
    await openReportPage(page);

    await fillReportInfoTab(page, companyName);
    await fillReportContentTab(page);
    await fillDocumentsTab(page, { uploadPdf: true });

    await page.locator(".student-topbar-actions").getByRole("button", { name: /^Submit$/i }).click();

    await expect(page.getByText(/Report submitted successfully/i)).toBeVisible({ timeout: 10000 });

    const submittedReportCard = page.locator(".report-draft-card").filter({
      hasText: companyName,
    });

    await expect(submittedReportCard).toBeVisible({ timeout: 10000 });
    await expect(submittedReportCard).toContainText("sample-report.pdf");
    await expect(submittedReportCard).toContainText("PENDING");
    await expect(submittedReportCard).toContainText("100%");
  });

  test("student cannot submit an internship report without a signed PDF", async ({ page }) => {
    const unique = Date.now();
    const companyName = `E2E Missing PDF Company ${unique}`;

    await loginAsStudent(page);
    await openReportPage(page);

    await fillReportInfoTab(page, companyName);
    await fillReportContentTab(page);
    await fillDocumentsTab(page, { uploadPdf: false });

    await page.locator(".student-topbar-actions").getByRole("button", { name: /^Submit$/i }).click();

    await expect(page.getByText(/Signed PDF report is required/i)).toBeVisible();
  });
});
