import { expect, test } from "@playwright/test";

async function waitUntilNotLoading(page, label = "page") {
  await expect.poll(
    async () => (await page.locator("body").innerText()).trim().toLowerCase(),
    {
      message: `${label} stayed in loading state`,
      timeout: 8000,
    }
  ).not.toBe("loading...");
}

async function loginAsAdmin(page) {
  await page.goto("/login");

  await page.locator('input[type="email"], input[placeholder*="email" i]').first().fill("admin@iwms.local");
  await page.locator('input[type="password"], input[placeholder*="password" i]').first().fill("1234");

  await page.getByRole("button", { name: /^Log In$/i }).click();

  await expect.poll(
    async () => {
      const state = await page.evaluate(() => ({
        token: localStorage.getItem("iwmsAccessToken"),
        bodyText: document.body?.innerText || "",
      }));

      return {
        leftLogin: !page.url().toLowerCase().endsWith("/login"),
        hasToken: Boolean(state.token),
      };
    },
    {
      message: "Admin login did not complete",
      timeout: 8000,
    }
  ).toMatchObject({
    leftLogin: true,
    hasToken: true,
  });

  await waitUntilNotLoading(page, "admin post-login");
}

test.describe("Company registration approval flow", () => {
  test("public company registration can be submitted and approved by admin", async ({ page }) => {
    const unique = Date.now();
    const companyName = `E2E Company ${unique}`;
    const domain = `e2e-${unique}.com`;
    const supervisorEmail = `mentor@${domain}`;

    await page.goto("/company-registration");

    await expect(page.getByRole("heading", { name: /Company Registration/i })).toBeVisible();

    await page.locator('input[name="companyName"]').fill(companyName);
    await page.locator('input[name="companyDomain"]').fill(domain);
    await page.locator('input[name="companyAddress"]').fill("E2E Test Address");
    await page.locator('input[name="city"]').fill("Ankara");
    await page.locator('input[name="website"]').fill(`https://${domain}`);
    await page.locator('input[name="companySector"]').fill("Technology");
    await page.locator('input[name="internshipAvailability"]').fill("Summer 2026 - 2 interns");
    await page.locator('input[name="supervisorName"]').fill("E2E Mentor");
    await page.locator('input[name="supervisorEmail"]').fill(supervisorEmail);
    await page.locator('input[name="phoneNumber"]').fill("+90 312 000 00 00");
    await page.locator('input[name="qualifiedEngineerDeclared"]').check();

    await page.getByRole("button", { name: /Submit Registration/i }).click();

    await expect(page.getByText(/Registration submitted successfully/i)).toBeVisible();
    await expect(page.getByText(new RegExp(companyName, "i"))).toBeVisible();

    await loginAsAdmin(page);

    await page.goto("/companies");
    await waitUntilNotLoading(page, "company management");

    await expect(page.getByRole("heading", { name: /Company Registration Review/i })).toBeVisible();

    const pendingCompany = page.locator(".company-admin-list-item").filter({
      hasText: companyName,
    });

    await expect(pendingCompany).toBeVisible();
    await pendingCompany.click();

    await expect(page.locator(".company-admin-detail-card")).toContainText(companyName);
    await expect(page.locator(".company-admin-detail-card")).toContainText(domain);
    await expect(page.locator(".company-admin-detail-card")).toContainText("Technology");
    await expect(page.locator(".company-admin-detail-card")).toContainText("Summer 2026 - 2 interns");
    await expect(page.locator(".company-admin-detail-card")).toContainText(supervisorEmail);

    await page.locator("textarea").fill("Approved by Playwright E2E test.");
    await page.getByRole("button", { name: /Approve Company/i }).click();

    await page.getByRole("button", { name: /^Approved/i }).click();

    const approvedCompany = page.locator(".company-admin-list-item").filter({
      hasText: companyName,
    });

    await expect(approvedCompany).toBeVisible({ timeout: 8000 });
    await expect(approvedCompany).toContainText("APPROVED");

    await approvedCompany.click();
    await expect(page.locator(".company-admin-detail-card")).toContainText(companyName);
    await expect(page.locator(".company-admin-detail-card")).toContainText("APPROVED");
  });

  test("public company registration rejects public email domains", async ({ page }) => {
    const unique = Date.now();
    const companyName = `Invalid Domain Company ${unique}`;

    await page.goto("/company-registration");

    await page.locator('input[name="companyName"]').fill(companyName);
    await page.locator('input[name="companyDomain"]').fill("gmail.com");
    await page.locator('input[name="companyAddress"]').fill("Invalid Address");
    await page.locator('input[name="city"]').fill("Ankara");
    await page.locator('input[name="supervisorName"]').fill("Public Mail Mentor");
    await page.locator('input[name="supervisorEmail"]').fill("mentor@gmail.com");
    await page.locator('input[name="qualifiedEngineerDeclared"]').check();

    await page.getByRole("button", { name: /Submit Registration/i }).click();

    await expect(page.getByText(/Public email domains are not allowed/i)).toBeVisible();
  });
});
