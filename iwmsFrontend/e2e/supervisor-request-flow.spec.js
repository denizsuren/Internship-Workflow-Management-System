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

async function loginAs(page, email, password = "1234") {
  await page.goto("/login");

  await page.locator('input[type="email"], input[placeholder*="email" i]').first().fill(email);
  await page.locator('input[type="password"], input[placeholder*="password" i]').first().fill(password);

  await page.getByRole("button", { name: /^Log In$/i }).click();

  await expect.poll(
    async () => {
      const token = await page.evaluate(() => localStorage.getItem("iwmsAccessToken"));

      return {
        leftLogin: !page.url().toLowerCase().endsWith("/login"),
        hasToken: Boolean(token),
      };
    },
    {
      message: `Login did not complete for ${email}`,
      timeout: 8000,
    }
  ).toMatchObject({
    leftLogin: true,
    hasToken: true,
  });

  await waitUntilNotLoading(page, `${email} post-login`);
}

async function submitPublicCompanyRegistration(page, companyName, domain, supervisorEmail) {
  await page.goto("/company-registration");

  await expect(page.getByRole("heading", { name: /Company Registration/i })).toBeVisible();

  await page.locator('input[name="companyName"]').fill(companyName);
  await page.locator('input[name="companyDomain"]').fill(domain);
  await page.locator('input[name="companyAddress"]').fill("Supervisor E2E Test Address");
  await page.locator('input[name="city"]').fill("Ankara");
  await page.locator('input[name="website"]').fill(`https://${domain}`);
  await page.locator('input[name="supervisorName"]').fill("Supervisor E2E Mentor");
  await page.locator('input[name="supervisorEmail"]').fill(supervisorEmail);
  await page.locator('input[name="phoneNumber"]').fill("+90 312 000 00 00");
  await page.locator('input[name="qualifiedEngineerDeclared"]').check();

  await page.getByRole("button", { name: /Submit Registration/i }).click();

  await expect(page.getByText(/Registration submitted successfully/i)).toBeVisible();
}

async function approveCompanyAsAdmin(page, companyName, domain, supervisorEmail) {
  await loginAs(page, "admin@iwms.local");

  await page.goto("/companies");
  await waitUntilNotLoading(page, "company management");

  const pendingCompany = page.locator(".company-admin-list-item").filter({
    hasText: companyName,
  });

  await expect(pendingCompany).toBeVisible({ timeout: 10000 });
  await pendingCompany.click();

  await expect(page.locator(".company-admin-detail-card")).toContainText(companyName);
  await expect(page.locator(".company-admin-detail-card")).toContainText(domain);
  await expect(page.locator(".company-admin-detail-card")).toContainText(supervisorEmail);

  await page.locator("textarea").fill("Approved for supervisor request E2E flow.");
  await page.getByRole("button", { name: /Approve Company/i }).click();

  await page.getByRole("button", { name: /^Approved/i }).click();

  const approvedCompany = page.locator(".company-admin-list-item").filter({
    hasText: companyName,
  });

  await expect(approvedCompany).toBeVisible({ timeout: 10000 });
  await expect(approvedCompany).toContainText("APPROVED");
}

async function submitInternshipReportAsStudent(page, companyName) {
  await loginAs(page, "student@iwms.local");

  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: /^Internship Report$/i })).toBeVisible();
  await waitUntilNotLoading(page, "internship report page");

  await page.locator('input[name="startDate"]').fill("2026-07-01");
  await page.locator('input[name="endDate"]').fill("2026-07-31");
  await page.locator('input[name="companyName"]').fill(companyName);
  await page.locator('input[name="department"]').fill("Software Development");
  await page.locator('input[name="supervisorName"]').fill("Supervisor E2E Mentor");
  await page.locator('input[name="supervisorEmail"]').fill("mentor@example-company.com");

  await page.getByRole("button", { name: /Next/i }).click();

  await expect(page.getByRole("heading", { name: /Report Content/i })).toBeVisible();

  await page.locator('textarea[name="tasks"]').fill("Implemented internship tasks for supervisor request flow.");
  await page.locator('textarea[name="skills"]').fill("React, Spring Boot, testing.");
  await page.locator('textarea[name="challenges"]').fill("End-to-end process verification.");

  await page.getByRole("button", { name: /Next/i }).click();

  await expect(page.getByRole("heading", { name: /Documents & Attendance Information/i })).toBeVisible();

  await page.locator('input[name="totalWorkingDays"]').fill("30");
  await page.locator('input[name="attendanceRate"]').fill("100");

  const pdfPath = path.join(__dirname, "fixtures", "sample-report.pdf");
  await page.locator('input[name="reportFile"]').setInputFiles(pdfPath);

  await page.locator(".student-topbar-actions").getByRole("button", { name: /^Submit$/i }).click();

  await expect(page.getByText(/Report submitted successfully/i)).toBeVisible({ timeout: 10000 });

  const reportCard = page.locator(".report-draft-card").filter({
    hasText: companyName,
  });

  await expect(reportCard).toBeVisible({ timeout: 10000 });
  await expect(reportCard).toContainText("PENDING");
}

async function createSupervisorRequestAsStudent(page, companyName, supervisorEmail) {
  await loginAs(page, "student@iwms.local");

  await page.goto("/supervisor-requests");
  await expect(page.getByRole("heading", { name: /Supervisor Verification Request/i })).toBeVisible();
  await waitUntilNotLoading(page, "student supervisor requests");

  const createCard = page.locator(".supervisor-create-card");
  await expect(createCard).toBeVisible();

  await createCard.locator('input[placeholder="Your internship company"]').fill(companyName);
  await createCard.locator('input[placeholder="supervisor@yourcompany.com"]').fill(supervisorEmail);

  await createCard.getByRole("button", { name: /Send Request/i }).click();

  await expect(page.getByText(/Supervisor request created successfully/i)).toBeVisible({ timeout: 10000 });

  const requestCard = page.locator(".supervisor-request-card").filter({
    hasText: supervisorEmail,
  });

  await expect(requestCard).toBeVisible({ timeout: 10000 });
  await expect(requestCard).toContainText("PENDING");
}

async function approveSupervisorRequestAsCoordinator(page, companyName, supervisorEmail) {
  await loginAs(page, "coordinator@iwms.local");

  await page.goto("/supervisor-requests");
  await waitUntilNotLoading(page, "coordinator supervisor requests");

  await expect(page.getByRole("heading", { name: /Supervisor Verification Requests/i })).toBeVisible();

  await page.getByRole("button", { name: /^Pending/i }).click();

  const requestRow = page.locator("tbody tr").filter({
    hasText: supervisorEmail,
  });

  await expect(requestRow).toBeVisible({ timeout: 10000 });
  await expect(requestRow).toContainText(companyName);
  await expect(requestRow).toContainText("PENDING");

  await requestRow.getByRole("button", { name: /Approve/i }).click();

  await expect(page.getByText(/Request approved and demo credentials generated/i)).toBeVisible({
    timeout: 10000,
  });

  const debugPanel = page.locator(".report-card").filter({
    hasText: "Demo Debug Credentials",
  });

  await expect(debugPanel).toBeVisible();

  const readOnlyInputs = debugPanel.locator("input[readonly]");
  const values = await readOnlyInputs.evaluateAll((inputs) =>
    inputs.map((input) => input.value)
  );

  const hasSupervisorEmail = values.includes(supervisorEmail);
  const supervisorPortalLink = values.find((value) =>
    value.startsWith("http://localhost:5173/supervisor-access?token=")
  );
  const accessTokenFromLink = supervisorPortalLink
    ? new URL(supervisorPortalLink).searchParams.get("token")
    : null;
  const hasToken = Boolean(accessTokenFromLink && accessTokenFromLink.length > 20);
  const hasOtp = values.some((value) => /^\d{6}$/.test(value));

  expect(hasSupervisorEmail).toBeTruthy();
  expect(hasToken).toBeTruthy();
  expect(hasOtp).toBeTruthy();
  expect(supervisorPortalLink).toBeTruthy();
}

test.describe("Supervisor request token approval flow", () => {
  test("student creates supervisor request and coordinator approves token OTP access", async ({ page }) => {
    const unique = Date.now();
    const companyName = `E2E Supervisor Company ${unique}`;
    const domain = `supervisor-e2e-${unique}.com`;
    const supervisorEmail = `mentor@${domain}`;

    await submitPublicCompanyRegistration(page, companyName, domain, supervisorEmail);
    await approveCompanyAsAdmin(page, companyName, domain, supervisorEmail);
    await submitInternshipReportAsStudent(page, companyName);
    await createSupervisorRequestAsStudent(page, companyName, supervisorEmail);
    await approveSupervisorRequestAsCoordinator(page, companyName, supervisorEmail);
  });

  test("student supervisor request rejects public email domain", async ({ page }) => {
    await loginAs(page, "student@iwms.local");

    await page.goto("/supervisor-requests");
    await waitUntilNotLoading(page, "student supervisor requests");

    const createCard = page.locator(".supervisor-create-card");
    await expect(createCard).toBeVisible();

    await createCard.locator('input[placeholder="Your internship company"]').fill("Invalid Public Domain Company");
    await createCard.locator('input[placeholder="supervisor@yourcompany.com"]').fill("mentor@gmail.com");

    await createCard.getByRole("button", { name: /Send Request/i }).click();

    await expect(page.getByText(/Public email domains are not allowed/i)).toBeVisible({
      timeout: 10000,
    });
  });
});
