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

// The burger's accessible name changes with state, so it is re-resolved after
// every click instead of reusing one Locator across the state change.
function burgerFallbacks(state: "closed" | "open"): LocatorStrategy[] {
  const name = state === "closed" ? "Open menu" : "Close menu";
  return [
    { name: "role-button", selector: `role=button[name="${name}"]`, confidence: 0.95 },
    { name: "aria-controls", selector: 'button[aria-controls="d2-menu"]', confidence: 0.9 },
    { name: "nav-expanded", selector: `${NAV} >> button[aria-expanded]`, confidence: 0.85 },
  ];
}

const menuFallbacks: LocatorStrategy[] = [
  { name: "nav-menu", selector: `${NAV} >> .d2-menu`, confidence: 0.9 },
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
    // Locating by href alone would pass if labels and targets were mismatched.
    await expect(link).toHaveText(label);
    await link.click();
    await expect(page.locator(`section#${id}`)).toBeInViewport();
  }
});

test("mobile menu opens and closes", async ({ page, heal }) => {
  test.skip(test.info().project.name !== "mobile");
  await page.goto("/");
  await (await heal(".d2-burger", burgerFallbacks("closed"))).click();
  const openBurger = await heal(".d2-burger", burgerFallbacks("open"));
  await expect(openBurger).toHaveAttribute("aria-expanded", "true");
  const menu = await heal("#d2-menu", menuFallbacks);
  await expect(menu).toBeVisible();
  const services = await heal('.d2-menu a[href="#services"]', linkFallbacks("Services", "#services"));
  await expect(services).toBeVisible();
  await expect(services).toHaveText("Services");
  await openBurger.click();
  const closedBurger = await heal(".d2-burger", burgerFallbacks("closed"));
  await expect(closedBurger).toHaveAttribute("aria-expanded", "false");
});

test("mobile menu quote link goes to contact", async ({ page, heal }) => {
  test.skip(test.info().project.name !== "mobile");
  await page.goto("/");
  await (await heal(".d2-burger", burgerFallbacks("closed"))).click();
  const quote = await heal("#d2-menu a.d2-btn-green", quoteFallbacks);
  await quote.click();
  await expect(page.locator("section#contact")).toBeInViewport();
  const closedBurger = await heal(".d2-burger", burgerFallbacks("closed"));
  await expect(closedBurger).toHaveAttribute("aria-expanded", "false");
});
