const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

async function main() {
  const origin = `https://${process.env.REPLIT_DEV_DOMAIN}`;
  const browser = await chromium.launch({ executablePath: "/repl/tools/bin/chromium", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const errors = [];
  try {
    const page = await browser.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    await page.clock.install({ time: new Date("2026-12-04T12:00:00-05:00") });
    await page.clock.pauseAt(new Date("2026-12-04T12:00:01-05:00"));
    for (const path of ["/", "/gallery.html", "/about.html", "/contact.html"]) {
      await page.goto(`${origin}${path}`);
      const banner = page.locator("#christmasPromo");
      assert.equal(await banner.isVisible(), true);
      assert.equal(await banner.evaluate((el) => getComputedStyle(el).position), "sticky");
      assert.match(await banner.evaluate((el) => getComputedStyle(el).backgroundImage), /linear-gradient/);
      assert.match(await banner.innerText(), /25% off every job/i);
      assert.match(await banner.innerText(), /December 24|Dec 24/i);
      for (const width of [320, 390, 480, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${path}: overflow at ${width}`);
        const fits = await banner.evaluate((el) => [...el.querySelectorAll("a, strong, [data-countdown]")].every((node) => {
          const r = node.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth + 1 && node.scrollWidth <= node.clientWidth + 1;
        }));
        assert.equal(fits, true, `${path}: banner content clipped at ${width}`);
      }
      if (path === "/") {
        assert.equal((await page.locator("h1").innerText()).replace(/\s+/g, " ").trim(), "Commercial & Retail Refresh");
        assert.equal(await page.locator("#commercialSubtitle").innerText(), "Restaurants • Storefronts • Offices");
        assert.match(await page.locator("#christmasSaleMessage").innerText(), /work around your business hours to cause minimal disruption/i);
        assert.equal(await page.locator("#heroPriceHighlight").innerText(), "Custom");
        assert.equal(await page.locator("#christmasDiscountLabel").innerText(), "25% OFF");
        assert.equal(await page.locator("#commercialPriceNote").innerText(), "Fast turnarounds available");
        assert.equal(await page.locator("#heroPrimaryCta").innerText(), "Get Commercial Quote →");
        const card = page.locator(".pkg-card");
        assert.equal(await card.locator(".pkg-original-price").innerText(), "$400");
        assert.equal(await card.locator(".pkg-sale-price").innerText(), "$300");
        assert.match(await card.locator(".pkg-original-price").evaluate((el) => getComputedStyle(el).textDecorationLine), /line-through/);
        const seconds = await page.locator('[data-countdown="seconds"]').innerText();
        await page.clock.runFor(1000);
        assert.notEqual(await page.locator('[data-countdown="seconds"]').innerText(), seconds);
        await page.locator("#locationSelect").selectOption("Toronto");
        assert.match(await page.title(), /Commercial & Retail Refresh.*Toronto/i);
        assert.equal(JSON.parse(await page.locator("#jsonLdScript").textContent()).makesOffer.price, "300");
        await page.evaluate(() => window.scrollTo(0, 1000));
        assert.equal(Math.round(await banner.evaluate((el) => el.getBoundingClientRect().top)), 0);
      }
    }
    console.log("PASS: Christmas banner on all pages, responsive sale copy, real ticking countdown, $400→$300 pricing, city metadata and sticky positioning.");

    const expired = await browser.newPage();
    expired.on("pageerror", (error) => errors.push(error.message));
    await expired.clock.install({ time: new Date("2026-12-23T23:59:58-05:00") });
    await expired.clock.pauseAt(new Date("2026-12-23T23:59:59-05:00"));
    await expired.goto(`${origin}/`);
    assert.equal(await expired.locator('[data-countdown="seconds"]').innerText(), "01");
    await expired.clock.runFor(2000);
    assert.match(await expired.locator("#christmasPromo").innerText(), /ended/i);
    assert.equal(await expired.locator("h1").innerText(), "Commercial & Retail Refresh");
    assert.equal(await expired.locator("#heroPriceHighlight").innerText(), "Custom");
    assert.equal(await expired.locator("#christmasDiscountLabel").isVisible(), false);
    assert.equal(await expired.locator("#commercialPriceNote").innerText(), "Fast turnarounds available");
    assert.equal(await expired.locator("#christmasCountdown").isVisible(), false);
    assert.equal(await expired.locator(".pkg-sale-price").isVisible(), false);
    assert.equal(await expired.locator(".pkg-original-price").isVisible(), false);
    assert.match(await expired.locator(".pkg-regular-price").innerText(), /\$400/);
    assert.doesNotMatch(await expired.locator("body").innerText(), /25% OFF EVERY JOB|\$300/i);
    await expired.locator("#locationSelect").selectOption("Whitby");
    assert.equal(JSON.parse(await expired.locator("#jsonLdScript").textContent()).makesOffer.price, "400");
    await expired.reload();
    assert.match(await expired.locator("#christmasPromo").innerText(), /ended/i);
    assert.equal(await expired.locator(".pkg-sale-price").isVisible(), false);
    assert.deepEqual(errors, []);
    console.log("PASS: midnight expiry removes the active sale, restores regular pricing and metadata, and stays expired after reload.");
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
