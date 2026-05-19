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
  await page.locator('input[name="companyAddress"]').fill("Certification E2E Test Address");
  await page.locator('input[name="city"]').fill("Ankara");
  await page.locator('input[name="website"]').fill(`https://${domain}`);
  await page.locator('input[name="supervisorName"]').fill("Certification E2E Mentor");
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

  await page.locator("textarea").fill("Approved for certification and assessment E2E flow.");
  await page.getByRole("button", { name: /Approve Company/i }).click();

  await page.getByRole("button", { name: /^Approved/i }).click();

  const approvedCompany = page.locator(".company-admin-list-item").filter({
    hasText: companyName,
  });

  await expect(approvedCompany).toBeVisible({ timeout: 10000 });
  await expect(approvedCompany).toContainText("APPROVED");
}

async function submitInternshipReportAsStudent(page, companyName, supervisorEmail) {
  await loginAs(page, "student@iwms.local");

  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: /^Internship Report$/i })).toBeVisible();
  await waitUntilNotLoading(page, "internship report page");

  await page.locator('input[name="startDate"]').fill("2026-07-01");
  await page.locator('input[name="endDate"]').fill("2026-07-31");
  await page.locator('input[name="companyName"]').fill(companyName);
  await page.locator('input[name="department"]').fill("Software Development");
  await page.locator('input[name="supervisorName"]').fill("Certification E2E Mentor");
  await page.locator('input[name="supervisorEmail"]').fill(supervisorEmail);

  await page.getByRole("button", { name: /Next/i }).click();

  await expect(page.getByRole("heading", { name: /Report Content/i })).toBeVisible();

  await page.locator('textarea[name="tasks"]').fill("Implemented internship tasks for certification E2E flow.");
  await page.locator('textarea[name="skills"]').fill("React, Spring Boot, testing.");
  await page.locator('textarea[name="challenges"]').fill("End-to-end supervisor certification verification.");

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

  const values = await debugPanel.locator("input[readonly]").evaluateAll((inputs) =>
    inputs.map((input) => input.value)
  );

  const supervisorPortalLink = values.find((value) =>
    value.startsWith("http://localhost:5173/supervisor-access?token=")
  );
  const accessToken = supervisorPortalLink
    ? new URL(supervisorPortalLink).searchParams.get("token")
    : values.find((value) =>
        value &&
        value.length > 20 &&
        !value.includes("@") &&
        !value.startsWith("http")
      );
  const otpCode = values.find((value) => /^\d{6}$/.test(value));

  expect(accessToken).toBeTruthy();
  expect(otpCode).toBeTruthy();

  return { accessToken, otpCode };
}

async function completeSupervisorCertification(page, accessToken, otpCode, companyName) {
  await page.goto(`/supervisor-access?token=${encodeURIComponent(accessToken)}`);

  await expect(page.getByRole("heading", { name: /Supervisor Access Portal/i })).toBeVisible();

  await page.getByRole("button", { name: /Continue/i }).click();

  await expect(page.getByRole("heading", { name: /Verification Code/i })).toBeVisible();

  await page.locator('input[placeholder="000000"]').fill(otpCode);
  await page.getByRole("button", { name: /^Verify$/i }).click();

  await expect(page.getByRole("heading", { name: /Certification Form/i })).toBeVisible({
    timeout: 10000,
  });

  await expect(page.locator(".external-summary-box")).toContainText(companyName);

  await page.locator('textarea[name="internshipResultSummary"]').fill(
    "The student successfully completed the internship and fulfilled the assigned responsibilities."
  );
  await page.locator('textarea[name="reportEvaluationSummary"]').fill(
    "The submitted internship report is complete, consistent, and acceptable."
  );
  await page.locator('textarea[name="supervisorComments"]').fill(
    "Good technical performance during the internship."
  );

  const submitResponsePromise = page.waitForResponse((response) =>
    response.url().includes("/api/supervisor-certification/submit")
  );

  await page.getByRole("button", { name: /Submit Certification/i }).click();

  const submitResponse = await submitResponsePromise;
  const submitBody = await submitResponse.text();

  expect(
    submitResponse.ok(),
    `Certification submit failed with ${submitResponse.status()}: ${submitBody}`
  ).toBeTruthy();

  await expect.poll(
    async () => {
      const bodyText = await page.locator("body").innerText();
      return {
        submitted: bodyText.includes("Certification Submitted"),
        successMessage: bodyText.includes("Certification submitted successfully"),
        bodyText,
      };
    },
    {
      message: `Certification submit response succeeded but UI did not reach success state. Response: ${submitBody}`,
      timeout: 10000,
    }
  ).toMatchObject({
    submitted: true,
  });

  await expect(page.getByRole("heading", { name: /Certification Submitted/i })).toBeVisible();
  await expect(page.locator(".external-summary-box")).toContainText(companyName);
}

async function approveCertifiedReportAsCoordinator(page, companyName) {
  await loginAs(page, "coordinator@iwms.local");

  await page.goto("/assessments");
  await waitUntilNotLoading(page, "assessment page");

  await expect(page.getByRole("heading", { name: /Internship Assessment/i })).toBeVisible();

  const reportEntry = page.locator("body").locator("text=" + companyName).first();
  await expect(reportEntry).toBeVisible({ timeout: 10000 });

  const selectableReport =
    page.locator("button").filter({ hasText: companyName }).first();

  if (await selectableReport.count()) {
    await selectableReport.click();
  }

  const detailCard = page.locator(".assessment-detail-card");
  await expect(detailCard).toBeVisible({ timeout: 10000 });
  await expect(detailCard).toContainText(companyName);

  const editableTextbox = detailCard
    .getByRole("textbox")
    .filter({ hasNotText: "Student successfully completed" })
    .first();

  if (await editableTextbox.count()) {
    await editableTextbox.fill("Approved by coordinator during certification E2E test.");
  } else {
    const textareas = detailCard.locator("textarea");
    await expect(textareas.first()).toBeVisible();
    await textareas.first().fill("Approved by coordinator during certification E2E test.");
  }

  const submitDecisionButton =
    detailCard.getByRole("button", { name: /Submit Decision/i }).last();

  await submitDecisionButton.click();

  await expect(
    page.getByText(new RegExp(`Internship for ${companyName} was approved successfully`, "i"))
  ).toBeVisible({
    timeout: 10000,
  });

  await page.getByRole("button", { name: /^Approved/i }).click();

  const approvedReport = page.locator(".assessment-list-item").filter({
    hasText: companyName,
  });

  await expect(approvedReport).toBeVisible({ timeout: 10000 });
  await expect(approvedReport).toContainText("APPROVED");
}

test.describe("Supervisor certification and coordinator assessment flow", () => {
  test("supervisor certifies internship and coordinator approves assessment", async ({ page }) => {
    const unique = Date.now();
    const companyName = `E2E Certification Company ${unique}`;
    const domain = `cert-e2e-${unique}.com`;
    const supervisorEmail = `mentor@${domain}`;

    await submitPublicCompanyRegistration(page, companyName, domain, supervisorEmail);
    await approveCompanyAsAdmin(page, companyName, domain, supervisorEmail);
    await submitInternshipReportAsStudent(page, companyName, supervisorEmail);
    await createSupervisorRequestAsStudent(page, companyName, supervisorEmail);

    const { accessToken, otpCode } = await approveSupervisorRequestAsCoordinator(
      page,
      companyName,
      supervisorEmail
    );

    await completeSupervisorCertification(page, accessToken, otpCode, companyName);
    await approveCertifiedReportAsCoordinator(page, companyName);
  });
});
