import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
// Never reach the real Google Sheet from a check: answer in its place.
await page.route("https://script.google.com/**", (r) =>
  r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: '{"ok":true}' }),
);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.screenshot({ path: "/tmp/cloudbyte-desktop.png", fullPage: false });
const routes = [
  "/",
  "/courses",
  "/courses/salesforce",
  "/courses/mern-stack",
  "/courses/ui-ux",
  "/courses/python",
  "/about",
  "/how-we-teach",
  "/trainers",
  "/projects",
  "/career-support",
  "/testimonials",
  "/contact",
  "/faq",
  "/privacy",
  "/terms",
  "/missing",
];
for (const route of routes) {
  await page.goto("http://127.0.0.1:5173" + route);
  await page.waitForSelector("h1");
  const h1 = await page.locator("h1").innerText();
  console.log(route, h1.slice(0, 70));
}
await Promise.all(
  [320, 375, 430, 768, 1024, 1440].map(async (width) => {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    for (const route of ["/", "/courses/salesforce", "/contact", "/projects"]) {
      await p.goto("http://127.0.0.1:5173" + route);
      await p.waitForSelector("h1");
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 1) errors.push(`Overflow at ${width} ${route}: ${over}`);
    }
    await p.close();
  }),
);
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:5173/");
await page.waitForTimeout(400);
await page.screenshot({ path: "/tmp/cloudbyte-mobile.png" });
await page.getByRole("button", { name: "Open navigation" }).click();
await page
  .getByRole("dialog", { name: "Navigation" })
  .getByRole("link", { name: "Explore courses", exact: true })
  .click();
await page.waitForURL("**/courses");
await page.getByLabel("Language", { exact: true }).selectOption("ta");
await page.reload();
if ((await page.locator("html").getAttribute("lang")) !== "ta")
  errors.push("language persistence failed");
await page.getByLabel("Language", { exact: true }).selectOption("en");
await page.getByRole("button", { name: "Chat with us" }).click();
await page.locator(".chat-form input").fill("salesforce");
await page.keyboard.press("Enter");
await page.waitForFunction(() => /phone number or email/.test(document.querySelector(".chat-messages")?.textContent ?? ""), { timeout: 15000 });
await page.locator(".chat-header .icon-button").last().click();
await page.goto("http://127.0.0.1:5173/contact?course=python");
await page
  .getByRole("button", { name: "Send enquiry", exact: true })
  .click();
if ((await page.locator(".error-text").count()) < 3)
  errors.push("required validation missing");
console.log(JSON.stringify({ errors }));
await browser.close();
if (errors.length) process.exitCode = 1;
