const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const reviews = [
  ["B.B", "5/5 amazing service. Very nice and friendly painters. Did their job quickly with quality. Would definitely recommend these Painters Plus!"],
  ["Zoe D.", "Very satisfied. One of the best paint jobs I've seen. They did the entire kitchen and a full bathroom in only 1 day. Would recommend to others."],
  ["Neal W.", "This company is amazing. They respond really fast to inquiries and emails. The paint job was absolutely perfect and we will be definitely using them again when the time comes."]
];

async function main() {
  const origin = `https://${process.env.REPLIT_DEV_DOMAIN}`;
  const browser = await chromium.launch({
    executablePath: "/repl/tools/bin/chromium", headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  const errors = [];
  try {
    const page = await browser.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    await page.clock.setFixedTime(new Date("2026-12-04T12:00:00-05:00"));
    await page.goto(`${origin}/`);
    const section = page.locator("#reviews");
    assert.equal(await page.evaluate(() => document.querySelector("main").lastElementChild.id), "reviews");
    assert.equal(await page.evaluate(() => document.querySelector("main").nextElementSibling.tagName), "FOOTER");
    assert.equal(await section.getByRole("heading", { name: "Read About What Our Customers Have To Say About Their Painting Experiences With Us!", exact: true }).count(), 1);
    const promo = section.locator("#reviewsSaleBanner");
    assert.equal((await promo.innerText()).replace(/\s+/g, " ").trim(), "💎 CHRISTMAS SPECIAL: 25% OFF EVERY JOB →");
    assert.match(await promo.getAttribute("href"), /#callback-card$/);
    for (let i = 0; i < reviews.length; i++) {
      const card = section.locator(".review-card").nth(i);
      assert.equal(await card.locator(".review-author").innerText(), reviews[i][0]);
      assert.equal((await card.locator(".review-text").innerText()).trim(), reviews[i][1]);
      assert.match(await card.locator(".review-stars").getAttribute("aria-label"), /5.*(?:out of|\/).*5/i);
    }
    const featured = section.locator(".featured-review-link");
    assert.equal((await featured.locator(".featured-review-text").innerText()).trim(), reviews[0][1]);
    assert.match((await featured.innerText()).replace(/\s+/g, " "), /READ MORE REVIEWS →/);
    assert.equal(await featured.getAttribute("href"), "/reviews");
    assert.equal(await featured.locator("button, a").count(), 0, "Featured section must be one link, not nested controls");
    await featured.focus();
    assert.notEqual(await featured.evaluate((el) => getComputedStyle(el).outlineStyle), "none");
    for (const width of [320, 390, 480, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Page overflow at ${width}`);
      assert.equal(await section.evaluate((el) => [...el.querySelectorAll(".review-card, .review-text, .featured-review-link, #reviewsSaleBanner")].every((node) => {
        const r = node.getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth + 1 && node.scrollWidth <= node.clientWidth + 1;
      })), true, `Review text clipped at ${width}`);
    }
    await featured.click({ position: { x: 25, y: 25 } });
    await page.waitForURL("**/reviews/");
    assert.equal(await page.locator("main .review-card").count(), 3);
    for (const [name, text] of reviews) {
      assert.equal(await page.locator("main .review-author").getByText(name, { exact: true }).count(), 1);
      assert.equal(await page.locator("main .review-text").getByText(text, { exact: true }).count(), 1);
    }
    assert.match(await page.locator("#headerCtaBtn").getAttribute("href"), /index.html#callback-card$/);
    await page.locator("#locationSelect").selectOption("Toronto");
    await page.waitForURL(/\/index\.html#\/locations\/toronto$/);
    assert.equal(await page.locator("#clientCity").inputValue(), "Toronto");
    await page.clock.setFixedTime(new Date("2026-12-24T00:00:00-05:00"));
    await page.evaluate(() => window.WELIGHT_CHRISTMAS.update());
    assert.doesNotMatch(await page.locator("#reviewsSaleBanner").innerText(), /25%|15%/);
    assert.deepEqual(errors, []);
    console.log("PASS: exact reviews, five-star labels, pre-footer placement, responsive layout, whole featured link, real /reviews page, nested location routing and expired banner.");
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error.stack); process.exitCode = 1; });
