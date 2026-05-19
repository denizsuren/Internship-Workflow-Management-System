import { expect, test } from "@playwright/test";

const protectedRoutes = [
  "/reports",
  "/status",
  "/semesters",
  "/supervisor-requests",
  "/companies",
  "/assessments",
  "/content-management",
  "/user-management",
];

test.describe("Protected route behavior", () => {
  for (const route of protectedRoutes) {
    test(`unauthenticated user visiting ${route} is redirected to login or blocked`, async ({ page }) => {
      await page.goto(route);

      await expect(page.locator("body")).toBeVisible();

      const url = page.url().toLowerCase();
      const bodyText = (await page.locator("body").innerText()).toLowerCase();

      expect(
        url.includes("/login") ||
        bodyText.includes("login") ||
        bodyText.includes("email") ||
        bodyText.includes("password") ||
        bodyText.includes("not authorized") ||
        bodyText.includes("unauthorized")
      ).toBeTruthy();
    });
  }
});
