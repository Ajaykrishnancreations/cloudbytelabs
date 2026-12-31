/** Fills in all four contact forms. Google's answer is simulated, so nothing reaches the real sheet. */
import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
const forms = [["salesforce", "discovery"], ["case-studies", "case-studies"], ["question", "question"], ["course", "course"]];
await Promise.all(
  forms.map(async ([topic, kind]) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    let sent;
    await page.route("https://script.google.com/**", (r) => {
      sent = JSON.parse(r.request().postData());
      return r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: '{"ok":true}' });
    });
    await page.goto(`http://127.0.0.1:5173/contact?topic=${topic}`);
    await page.locator("#name").fill("Browser QA Test");
    await page.locator("#email").fill("browser-qa@example.com");
    if (kind === "course") await page.locator("#phone").fill("9000000000");
    await page.locator("#message").fill("Automated local check.");
    await page.locator(".consent input").check();
    await page.locator(".cx-form button[type=submit]").click();
    await page.locator(".cx-success").waitFor({ timeout: 15000 }).catch(() => errors.push(`${kind}: no thank-you message`));
    if (sent?.kind !== kind || sent?.name !== "Browser QA Test") errors.push(`${kind}: wrong details sent`);
  }),
);
await browser.close();
console.log(JSON.stringify({ forms: forms.length, errors }));
if (errors.length) process.exitCode = 1;
