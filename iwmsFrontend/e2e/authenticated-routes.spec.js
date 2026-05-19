import { expect, test } from "@playwright/test";

async function waitUntilNotLoading(page, path) {
  await expect.poll(
    async () => (await page.locator("body").innerText()).trim().toLowerCase(),
    {
      message: `Page ${path} stayed in loading state`,
      timeout: 8000,
    }
  ).not.toBe("loading...");
}

async function loginAs(page, email, password = "1234") {
  const authResponses = [];

  page.on("response", async (response) => {
    if (response.url().includes("/api/auth/login") || response.url().includes("/api/auth/me")) {
      let body = "";
      try {
        body = await response.text();
      } catch {
        body = "<unreadable response body>";
      }

      authResponses.push({
        url: response.url(),
        status: response.status(),
        body,
      });
    }
  });

  await page.goto("/login");

  await page.locator('input[type="email"], input[placeholder*="email" i]').first().fill(email);
  await page.locator('input[type="password"], input[placeholder*="password" i]').first().fill(password);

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
      message: `Login failed for ${email}. Auth responses: ${JSON.stringify(authResponses)}`,
      timeout: 8000,
    }
  ).toMatchObject({
    leftLogin: true,
    hasToken: true,
  });

  await expect(page.locator("body")).toBeVisible();
  await waitUntilNotLoading(page, "post-login");
}

async function expectAllowedPage(page, path, expectedTexts = []) {
  await page.goto(path);
  await expect(page.locator("body")).toBeVisible();
  await waitUntilNotLoading(page, path);

  const url = page.url().toLowerCase();
  const bodyText = (await page.locator("body").innerText()).toLowerCase();

  expect(url.includes("/login")).toBeFalsy();
  expect(bodyText.includes("not authorized")).toBeFalsy();
  expect(bodyText.includes("unauthorized")).toBeFalsy();
  expect(bodyText.includes("access denied")).toBeFalsy();

  for (const expectedText of expectedTexts) {
    expect(bodyText).toContain(expectedText.toLowerCase());
  }
}

async function expectBlockedPage(page, path) {
  await page.goto(path);
  await expect(page.locator("body")).toBeVisible();
  await waitUntilNotLoading(page, path);

  const finalUrl = new URL(page.url());
  const finalPath = finalUrl.pathname;
  const bodyText = (await page.locator("body").innerText()).toLowerCase();

  const wasRedirectedAway = finalPath !== path;
  const showsBlockedMessage =
    bodyText.includes("not authorized") ||
    bodyText.includes("unauthorized") ||
    bodyText.includes("access denied") ||
    bodyText.includes("login");

  expect(wasRedirectedAway || showsBlockedMessage).toBeTruthy();
}

test.describe("Authenticated role route access", () => {
  test("student can access student workflow pages and is blocked from admin/coordinator pages", async ({ page }) => {
    await loginAs(page, "student@iwms.local");

    await expectAllowedPage(page, "/", ["iwms"]);
    await expectAllowedPage(page, "/reports", ["internship"]);
    await expectAllowedPage(page, "/status", ["status"]);
    await expectAllowedPage(page, "/help-content", ["announcement"]);
    await expectAllowedPage(page, "/supervisor-requests", ["supervisor"]);

    await expectBlockedPage(page, "/semesters");
    await expectBlockedPage(page, "/assessments");
    await expectBlockedPage(page, "/companies");
    await expectBlockedPage(page, "/content-management");
    await expectBlockedPage(page, "/user-management");
  });

  test("coordinator can access coordinator pages and is blocked from admin-only pages", async ({ page }) => {
    await loginAs(page, "coordinator@iwms.local");

    await expectAllowedPage(page, "/", ["iwms"]);
    await expectAllowedPage(page, "/semesters", ["semester"]);
    await expectAllowedPage(page, "/supervisor-requests", ["supervisor"]);
    await expectAllowedPage(page, "/assessments", ["assessment"]);

    await expectBlockedPage(page, "/reports");
    await expectBlockedPage(page, "/status");
    await expectBlockedPage(page, "/help-content");
    await expectBlockedPage(page, "/companies");
    await expectBlockedPage(page, "/content-management");
    await expectBlockedPage(page, "/user-management");
  });

  test("admin can access admin and coordinator management pages", async ({ page }) => {
    await loginAs(page, "admin@iwms.local");

    await expectAllowedPage(page, "/", ["iwms"]);
    await expectAllowedPage(page, "/semesters", ["semester"]);
    await expectAllowedPage(page, "/supervisor-requests", ["supervisor"]);
    await expectAllowedPage(page, "/assessments", ["assessment"]);
    await expectAllowedPage(page, "/companies", ["company"]);
    await expectAllowedPage(page, "/content-management", ["content"]);
    await expectAllowedPage(page, "/user-management", ["user"]);

    await expectBlockedPage(page, "/reports");
    await expectBlockedPage(page, "/status");
    await expectBlockedPage(page, "/help-content");
  });

  test("invalid login shows an error and stays on login page", async ({ page }) => {
    await page.goto("/login");

    await page.locator('input[type="email"], input[placeholder*="email" i]').first().fill("student@iwms.local");
    await page.locator('input[type="password"], input[placeholder*="password" i]').first().fill("wrong-password");

    await page.getByRole("button", { name: /^Log In$/i }).click();

    await expect(page).toHaveURL(/\/login/);

    const bodyText = (await page.locator("body").innerText()).toLowerCase();
    expect(
      bodyText.includes("invalid") ||
        bodyText.includes("password") ||
        bodyText.includes("email")
    ).toBeTruthy();
  });
});
