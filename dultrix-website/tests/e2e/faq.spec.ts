import { test, expect } from "./support/fixtures";
import type { LocatorStrategy } from "autoheal-qa";

const questions = [
  "How much does a website or app cost?",
  "How long does a project take?",
];

function questionPrimary(n: number): string {
  return `.d2-faq-item:nth-child(${n + 1}) h3 button`;
}

function questionFallbacks(n: number): LocatorStrategy[] {
  return [
    { name: "role-button", selector: `role=button[name="${questions[n]}"]`, confidence: 0.95 },
    { name: "aria-controls", selector: `button[aria-controls="faq-${n}"]`, confidence: 0.9 },
  ];
}

function panelFallbacks(n: number): LocatorStrategy[] {
  // The panel has no accessible name, so the fallback goes through its
  // position and class, not through the id the primary selector uses.
  return [{ name: "item-panel", selector: `.d2-faq-item:nth-child(${n + 1}) .d2-faq-panel`, confidence: 0.9 }];
}

// Faq.tsx starts with useState(0), so question 0 is open on load. Clicking it
// would close it, so these tests open question 1 first. None of the selectors
// depend on state (button names and ids never change), so Locators are reused
// across clicks.
test("a question opens its answer", async ({ page, heal }) => {
  await page.goto("/");
  const q0 = await heal(questionPrimary(0), questionFallbacks(0));
  const q1 = await heal(questionPrimary(1), questionFallbacks(1));
  await expect(q1).toHaveAttribute("aria-expanded", "false");
  await q1.click();
  // A collapsed panel has zero height, so heal() cannot resolve it until it is
  // open; resolve panel 1 after the click.
  const panel1 = await heal("#faq-1", panelFallbacks(1));
  await expect(q1).toHaveAttribute("aria-expanded", "true");
  await expect(panel1).toHaveAttribute("aria-hidden", "false");
  await expect(q0).toHaveAttribute("aria-expanded", "false");
});

test("opening another question closes the first", async ({ page, heal }) => {
  await page.goto("/");
  const q0 = await heal(questionPrimary(0), questionFallbacks(0));
  const q1 = await heal(questionPrimary(1), questionFallbacks(1));
  const panel0 = await heal("#faq-0", panelFallbacks(0));
  // Question 0 starts open. Opening 1 closes 0, then reopening 0 closes 1.
  await expect(q0).toHaveAttribute("aria-expanded", "true");
  await q1.click();
  await expect(q1).toHaveAttribute("aria-expanded", "true");
  await expect(q0).toHaveAttribute("aria-expanded", "false");
  await expect(panel0).toHaveAttribute("aria-hidden", "true");
  await q0.click();
  await expect(q0).toHaveAttribute("aria-expanded", "true");
  await expect(q1).toHaveAttribute("aria-expanded", "false");
});
