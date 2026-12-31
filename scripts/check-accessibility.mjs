/** Contrast, labels and structure on the main pages, in light and dark, plus the open chat. */
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
async function scan(page, name) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  for (const v of violations) errors.push({ name, id: v.id, count: v.nodes.length, nodes: v.nodes.slice(0, 4).map((n) => `${n.target} ${n.failureSummary?.split("\n")[1]?.trim().slice(0, 170)}`) });
}
const routes = ["/", "/about", "/services", "/services/salesforce", "/contact", "/courses/salesforce"];
await Promise.all(
  ["light", "dark"].map(async (theme) => {
    // Reduced motion shows everything at its final colour instead of half faded in.
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "light", reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:5173/about");
    const toggle = page.getByRole("switch", { name: "Dark mode" });
    if ((await toggle.getAttribute("aria-checked")) !== String(theme === "dark")) await toggle.click();
    await page.reload();
    if ((await page.locator("html").getAttribute("data-theme")) !== theme) errors.push(`${theme}: theme was not remembered`);
    for (const route of routes) {
      await page.goto("http://127.0.0.1:5173" + route);
      await page.waitForSelector("h1");
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(700);
      await scan(page, `${theme} ${route}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => localStorage.setItem("cloudlight-greeted", "1"));
    await page.goto("http://127.0.0.1:5173/about");
    await page.locator(".chat-trigger").click();
    await page.waitForTimeout(900);
    await scan(page, `${theme} chat`);
  }),
);
await browser.close();
console.log(JSON.stringify({ errors }, null, 1));
if (errors.length) process.exitCode = 1;
