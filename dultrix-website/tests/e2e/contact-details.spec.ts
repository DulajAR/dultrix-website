import { test, expect } from "./support/fixtures";
import { site } from "../../src/config/site";

test("phone, email and WhatsApp links use site details", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator("section#contact");
  await expect(contact.locator(`a[href="tel:${site.phone.tel}"]`).first()).toBeAttached();
  await expect(contact.locator(`a[href="mailto:${site.contactEmail}"]`).first()).toBeAttached();
  await expect(contact.locator(`a[href="${site.whatsapp}"]`).first()).toBeAttached();
});
