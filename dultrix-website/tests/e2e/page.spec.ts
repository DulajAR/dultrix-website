import { test, expect } from "./support/fixtures";

test("page has the title and every section", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Dultrix Technologies/);
  for (const id of ["top", "services", "industries", "process", "work", "about", "faq", "contact"]) {
    await expect(page.locator(`section#${id}`)).toHaveCount(1);
  }
});
