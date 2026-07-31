import { expect, test } from "@playwright/test";

test.describe("Ads happy-path smoke", () => {
  test("EN home hero chat answers a grounded question", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const chat = page.getByPlaceholder(/shipping|return|support|Ask/i);
    await expect(chat).toBeVisible();

    // Prefer a chip if present after starter, else type.
    const chip = page.getByRole("button", { name: /How long does shipping/i }).first();
    if (await chip.isVisible().catch(() => false)) {
      await chip.click();
    } else {
      await chat.fill("How long does parts shipping take?");
      await page.getByRole("button", { name: /^Send$/i }).click();
    }

    await expect(page.getByText(/business day/i).first()).toBeVisible({ timeout: 45_000 });
  });

  test("demo page loads single chat (no second floating widget required)", async ({ page }) => {
    await page.goto("/en/demo");
    await expect(page.getByPlaceholder(/shipping|return|support|Ask/i)).toBeVisible();
    await expect(page.locator(".gf-root")).toHaveCount(0);
  });
});
