import { expect, test } from "@playwright/test";

test.describe("IWMS frontend smoke tests", () => {
  test("home page loads without crashing", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("body")).toBeVisible();

    const bodyText = await page.locator("body").innerText();
    expect(bodyText.length).toBeGreaterThan(20);
  });

  test("login page is reachable and shows login form elements", async ({ page }) => {
    await page.goto("/login");

    await expect(page.locator("body")).toBeVisible();

    const bodyText = (await page.locator("body").innerText()).toLowerCase();

    expect(
      bodyText.includes("login") ||
      bodyText.includes("log in") ||
      bodyText.includes("email") ||
      bodyText.includes("password")
    ).toBeTruthy();

    await expect(page.locator('input[type="email"], input[name*="email" i], input[placeholder*="email" i]').first()).toBeVisible();
    await expect(page.locator('input[type="password"], input[name*="password" i], input[placeholder*="password" i]').first()).toBeVisible();
  });

  test("public company registration page is reachable", async ({ page }) => {
    await page.goto("/company-registration");

    await expect(page.locator("body")).toBeVisible();

    const bodyText = (await page.locator("body").innerText()).toLowerCase();

    expect(
      bodyText.includes("company") ||
      bodyText.includes("registration") ||
      bodyText.includes("supervisor")
    ).toBeTruthy();
  });
});
