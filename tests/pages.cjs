const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

async function main() {
  const origin = `https://${process.env.REPLIT_DEV_DOMAIN}`;
  const browser = await chromium.launch({
    executablePath: "/repl/tools/bin/chromium",
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  const errors = [];
  try {
    const page = await browser.newPage();
    page.on("pageerror", () => errors.push("Page script error"));
    const navigation = ["SERVICES", "GALLERY", "ABOUT US", "CONTACT US"];
    assert.equal((await page.request.get(`${origin}/financing.html`)).status(), 404);
    for (const path of ["/", "/gallery.html", "/about.html", "/contact.html", "/reviews/"]) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      const response = await page.goto(`${origin}${path}`);
      assert.equal(response.status(), 200, path);
      await page.locator("#locationSelect option").last().waitFor({ state: "attached" });
      assert.match(await page.locator("a.brand").innerText(), /WeLight Paints/);
      assert.equal(await page.locator("#headerCtaBtn").innerText(), "GET A QUOTE TODAY!");
      assert.equal(await page.locator('#locationSelect option[value=""]').innerText(), "Select Area");
      assert.equal(await page.locator("#locationSelect option").count(), 6);
      for (const label of navigation) {
        const link = page.locator(".site-header nav").getByRole("link", { name: new RegExp(`^${label}$`, "i") });
        assert.equal(await link.count(), 1, `${path}: ${label} link`);
        const destination = new URL(await link.getAttribute("href"), page.url());
        assert.equal(destination.origin, origin);
        const target = await page.request.get(destination.href);
        assert.equal(target.status(), 200, `${label} destination`);
      }
      const background = await page.locator("body").evaluate((body) => getComputedStyle(body).backgroundImage);
      assert.match(background, /gradient/, `${path} needs the painting-themed background`);
      assert.equal(await page.locator("h1").count(), 1, path);
      for (const width of [320, 390, 480, 768, 900, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        const layout = await page.evaluate(() => {
          const rect = document.querySelector(".brand").getBoundingClientRect();
          const cta = document.getElementById("headerCtaBtn").getBoundingClientRect();
          return {
            width: document.documentElement.scrollWidth,
            viewport: innerWidth,
            brandLeft: rect.left, brandRight: rect.right,
            ctaLeft: cta.left, ctaRight: cta.right,
            badgesFit: [...document.querySelectorAll(".canadian-owned-badge")].every((badge) => {
              const r = badge.getBoundingClientRect();
              return r.left >= 0 && r.right <= innerWidth + 1 && badge.scrollWidth <= badge.clientWidth + 1;
            })
          };
        });
        assert.ok(layout.width <= layout.viewport, `${path} overflows at ${width}px`);
        assert.ok(layout.brandLeft >= 0 && layout.brandRight <= width, `${path} logo clipped at ${width}px`);
        assert.ok(layout.ctaLeft >= 0 && layout.ctaRight <= width, `${path} quote button clipped at ${width}px`);
        assert.equal(layout.badgesFit, true, `${path} Canadian ownership badge clipped at ${width}px`);
        for (const label of navigation) {
          const link = page.locator(".site-header nav").getByRole("link", { name: new RegExp(`^${label}$`, "i") });
          assert.equal(await link.isVisible(), true);
          const readable = await link.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return r.left >= 0 && r.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1;
          });
          assert.equal(readable, true, `${path}: ${label} clipped at ${width}px`);
        }
      }
      assert.equal(await page.locator('.site-header a[href="tel:+12898863271"]').count(), 1);
      for (const area of [".site-header", ".site-footer"]) {
        const badge = page.locator(`${area} .canadian-owned-badge`);
        assert.equal(await badge.count(), 1);
        assert.equal((await badge.innerText()).replace(/\s+/g, " ").trim(), "Proudly Canadian Owned");
        assert.equal(await badge.locator("img").getAttribute("alt"), "");
        await badge.locator("img").evaluate((image) => image.decode());
        assert.equal(await badge.locator("img").evaluate((image) => image.naturalWidth > 0), true);
      }
      assert.equal(await page.getByRole("link", { name: /financing/i }).count(), 0);
      assert.doesNotMatch(await page.locator(".site-header").innerText(), /PaintersPlus|HGTV|MCGILLIVRAYS|647-496-1914/i);
      if (path === "/gallery.html") assert.match(await page.locator("main").innerText(), /inspiration/i);
      if (path === "/contact.html") {
        assert.equal(await page.locator('main a[href="tel:+12898863271"]').count() > 0, true);
        assert.equal(await page.locator('main a[href="mailto:welightpaints@gmail.com"]').count() > 0, true);
      }
      console.log(`PASS: ${path} loads with shared logo, working navigation, Locations, painting background and responsive layout.`);
    }
    await page.goto(`${origin}/gallery.html`);
    await page.locator("#locationSelect").selectOption("Toronto");
    await page.waitForURL(/index\.html#\/locations\/toronto/);
    assert.equal(await page.locator("#clientCity").inputValue(), "Toronto");
    console.log("PASS: choosing a location from an inner page opens the matching local booking page.");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
