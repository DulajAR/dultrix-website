import { test, expect } from "./support/fixtures";
import { site } from "../../src/config/site";
import type { Page } from "@playwright/test";
import type { LocatorStrategy } from "autoheal-qa";

function fieldFallbacks(label: string, kind: "input" | "textarea", name: string): LocatorStrategy[] {
  return [
    { name: "role-textbox", selector: `role=textbox[name="${label}"]`, confidence: 0.95 },
    { name: "form-name-attr", selector: `form ${kind}[name="${name}"]`, confidence: 0.9 },
  ];
}

const nameField = ["#cf-name", fieldFallbacks("Your name", "input", "name")] as const;
const emailField = ["#cf-email", fieldFallbacks("Email", "input", "email")] as const;
const messageField = ["#cf-message", fieldFallbacks("A few lines about it", "textarea", "message")] as const;

function chip(type: string): [string, LocatorStrategy[]] {
  return [
    `.d2-form .chip input[value="${type}"]`,
    [{ name: "role-radio", selector: `role=radio[name="${type}"]`, confidence: 0.95 }],
  ];
}

const emailButton = [
  ".d2-form .d2-btn-primary",
  [
    { name: "role-button", selector: 'role=button[name="Send by email"]', confidence: 0.95 },
    { name: "value-email", selector: 'button[value="email"]', confidence: 0.9 },
  ],
] as const satisfies readonly [string, LocatorStrategy[]];

const whatsappButton = [
  ".d2-form .d2-btn-wa",
  [
    { name: "role-button", selector: 'role=button[name="Send on WhatsApp"]', confidence: 0.95 },
    { name: "value-whatsapp", selector: 'button[value="whatsapp"]', confidence: 0.9 },
  ],
] as const satisfies readonly [string, LocatorStrategy[]];

async function openContact(page: Page) {
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
}

test("required fields block sending", async ({ page, heal, openedUrls }) => {
  await openContact(page);
  const name = await heal(...nameField);
  const send = await heal(...emailButton);
  await send.click();
  // Positive evidence that validation blocked the submit: Chromium focuses the
  // first invalid field, and the submit handler never set a status message.
  await expect(name).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("");
  expect(openedUrls).toEqual([]);
  expect(await name.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(false);
  await expect(page).toHaveURL(/^http:\/\/[^/]+\/$/);
});

test("project type chips select one at a time", async ({ page, heal }) => {
  await openContact(page);
  const website = await heal(...chip("Website"));
  const webApp = await heal(...chip("Web app"));
  await expect(website).toBeChecked();
  await webApp.check();
  await expect(webApp).toBeChecked();
  await expect(website).not.toBeChecked();
});

async function fillForm(heal: (p: string, f: LocatorStrategy[]) => Promise<import("@playwright/test").Locator>) {
  await (await heal(...nameField)).fill("Test Visitor");
  await (await heal(...emailField)).fill("visitor@example.test");
  await (await heal(...messageField)).fill("Testing the form");
  await (await heal(...chip("Mobile app"))).check();
}

test("send by email builds the mailto link", async ({ page, heal, openedUrls }) => {
  await openContact(page);
  const startUrl = page.url();
  await fillForm(heal);
  await (await heal(...emailButton)).click();
  await expect(page.getByRole("status")).toHaveText(
    "Your email app should now be open with the message ready to send.",
  );
  await expect.poll(() => openedUrls.length).toBe(1);
  const url = openedUrls[0];
  expect(url.startsWith(`mailto:${site.contactEmail}?subject=`)).toBe(true);
  const params = new URLSearchParams(url.slice(url.indexOf("?") + 1));
  expect(params.get("subject")).toBe("New project: Mobile app from Test Visitor");
  expect(params.get("body")).toContain("Testing the form");
  expect(page.url()).toBe(startUrl);
});

test("send on WhatsApp builds the wa.me link", async ({ page, heal, openedUrls, blockedRequests }) => {
  await openContact(page);
  await fillForm(heal);
  await (await heal(...whatsappButton)).click();
  await expect(page.getByRole("status")).toHaveText(
    "WhatsApp should now be open with your message ready to send.",
  );
  expect(openedUrls).toHaveLength(1);
  const url = openedUrls[0];
  expect(url.startsWith(`${site.whatsapp}?text=`)).toBe(true);
  const text = decodeURIComponent(url.slice(url.indexOf("?text=") + "?text=".length));
  expect(text).toContain("I'm Test Visitor (visitor@example.test)");
  expect(text).toContain("Project type: Mobile app");
  expect(blockedRequests.filter((u) => u.includes("wa.me"))).toEqual([]);
});
