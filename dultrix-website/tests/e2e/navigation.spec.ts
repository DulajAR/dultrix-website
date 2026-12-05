import { test, expect } from "./support/fixtures";
import type { LocatorStrategy } from "autoheal-qa";

const NAV = 'role=navigation[name="Primary"]';

const links = [
  { label: "Services", id: "services" },
  { label: "Industries", id: "industries" },
  { label: "Our work", id: "work" },
  { label: "About", id: "about" },
  { label: "FAQ", id: "faq" },
];

function linkFallbacks(label: string, href: string): LocatorStrategy[] {
  return [
    { name: "role-link", selector: `${NAV} >> role=link[name="${label}"]`, confidence: 0.95 },
    { name: "nav-href", selector: `nav a[href="${href}"]`, confidence: 0.9 },
  ];
}

const burgerFallbacks: LocatorStrategy[] = [
  { name: "role-button", selector: 'role=button[name="Open menu"]', confidence: 0.95 },
  { name: "aria-controls", selector: 'button[aria-controls="d2-menu"]', confidence: 0.9 },
];

const quoteFallbacks: LocatorStrategy[] = [
  { name: "role-link", selector: `${NAV} >> role=link[name="Get a free quote"]`, confidence: 0.95 },
];

test("header links reach their sections", async ({ page, heal }) => {
  test.skip(test.info().project.name !== "desktop");
  await page.goto("/");
  for (const { label, id } of links) {
    const href = `#${id}`;
    const link = await heal(`.d2-menu a[href="${href}"]`, linkFallbacks(label, href));
    await link.click();
    await expect(page.locator(`section#${id}`)).toBeInViewport();
  }
});

test("mobile menu opens and closes", async ({ page, heal }) => {
  test.skip(test.info().project.name !== "mobile");
  await page.goto("/");
  const burger = await heal(".d2-burger", burgerFallbacks);
  await burger.click();
  await expect(burger).toHaveAttribute("aria-expanded", "true");
  const services = await heal('.d2-menu a[href="#services"]', linkFallbacks("Services", "#services"));
  await expect(services).toBeVisible();
  // Now named "Close menu"; the same burger element is clicked again.
  await burger.click();
  await expect(burger).toHaveAttribute("aria-expanded", "false");
});

test("mobile menu quote link goes to contact", async ({ page, heal }) => {
  test.skip(test.info().project.name !== "mobile");
  await page.goto("/");
  const burger = await heal(".d2-burger", burgerFallbacks);
  await burger.click();
  const quote = await heal("#d2-menu a.d2-btn-green", quoteFallbacks);
  await quote.click();
  await expect(page.locator("section#contact")).toBeInViewport();
  await expect(burger).toHaveAttribute("aria-expanded", "false");
});
