const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const services = [
  ["Interior House Painting", "Painting the interior of your home requires paint colour experts, skilled painting contractors and a strong commitment to customer service."],
  ["Exterior House Painting", "As a top exterior painter in Toronto, we take the time to make sure the exterior of your house is protected with the proper coating applications before we even start painting."],
  ["Commercial Painting", "Our commercial painting services provide a professional finish for your business, minimizing downtime and ensuring a clean, safe environment for your clients and staff."]
];

async function main() {
  const origin = `https://${process.env.REPLIT_DEV_DOMAIN}`;
  const browser = await chromium.launch({
    executablePath: "/repl/tools/bin/chromium", headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    page.on("pageerror", () => errors.push("Homepage script error"));
    await page.goto(`${origin}/`);
    const section = page.locator("#painting-services");
    assert.equal(await page.getByRole("heading", { name: "Our Painting Services", exact: true }).count(), 1);
    assert.equal(await page.locator(".hero-visual-banner, #heroRoomImage, #heroCaptionTitle").count(), 0);
    assert.equal(await page.getByText("Residential & Commercial Same-Day Finish", { exact: true }).count(), 0);
    assert.equal(await section.locator(".painting-service-card").count(), 3);
    await section.scrollIntoViewIfNeeded();
    for (let i = 0; i < services.length; i++) {
      const [title, description] = services[i];
      const card = section.locator(".painting-service-card").nth(i);
      const toggle = card.locator(".service-image-toggle");
      const overlay = card.locator(".service-overlay");
      assert.equal(await card.locator("h3").innerText(), title);
      assert.equal(await overlay.textContent(), description);
      assert.equal(await toggle.evaluate((button) => button.nextElementSibling.classList.contains("service-title")), true);
      assert.equal(await card.locator("h3").evaluate((heading) => heading.nextElementSibling.classList.contains("service-learn-more")), true);
      const image = card.locator("img");
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img) => img.decode());
      assert.ok(await image.evaluate((img) => img.naturalWidth >= 600 && img.alt.length > 15));
      const link = card.getByRole("link", { name: `Learn more about ${title}`, exact: true });
      assert.equal(await link.innerText(), "LEARN MORE →");
      assert.equal(await link.getAttribute("href"), "contact.html");
      const colors = await card.evaluate((el) => ({
        title: getComputedStyle(el.querySelector("h3")).backgroundColor,
        titleText: getComputedStyle(el.querySelector("h3")).color,
        action: getComputedStyle(el.querySelector("a")).backgroundColor,
        overlay: getComputedStyle(el.querySelector(".service-overlay")).backgroundColor,
        overlayText: getComputedStyle(el.querySelector(".service-overlay")).color
      }));
      assert.deepEqual(colors, {
        title: "rgb(74, 44, 138)", titleText: "rgb(255, 255, 255)",
        action: "rgb(232, 119, 34)", overlay: "rgb(74, 44, 138)", overlayText: "rgb(255, 255, 255)"
      });
      await toggle.hover();
      await page.waitForFunction((id) => Number(getComputedStyle(document.getElementById(id)).opacity) === 1, await overlay.getAttribute("id"));
      await page.mouse.move(0, 0);
      await toggle.focus();
      await page.waitForFunction((id) => Number(getComputedStyle(document.getElementById(id)).opacity) === 1, await overlay.getAttribute("id"));
      await page.keyboard.press("Tab");
      assert.equal(await link.evaluate((el) => el === document.activeElement), true);
      assert.notEqual(await link.evaluate((el) => getComputedStyle(el).outlineStyle), "none");
      const bounds = await card.evaluate((el) => {
        const overlay = el.querySelector(".service-overlay").getBoundingClientRect();
        const title = el.querySelector("h3").getBoundingClientRect();
        const action = el.querySelector("a").getBoundingClientRect();
        return { overlayBottom: overlay.bottom, titleTop: title.top, titleBottom: title.bottom, actionTop: action.top };
      });
      assert.ok(bounds.overlayBottom <= bounds.titleTop + 1 && bounds.titleBottom <= bounds.actionTop + 1);
    }
    console.log("PASS: exact service copy, local photos, colors, separate title/action bars, hover and keyboard descriptions.");

    for (const width of [320, 390, 480, 768, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      const layout = await page.evaluate(() => {
        const box = (selector) => {
          const r = document.querySelector(selector).getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
        };
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          hero: box(".hero-copy"), form: box("#callback-card"), section: box("#painting-services"),
          headingAlign: getComputedStyle(document.querySelector("#painting-services h2")).textAlign,
          cards: [...document.querySelectorAll(".painting-service-card")].map((card) => {
            const r = card.getBoundingClientRect();
            const overlay = card.querySelector(".service-overlay");
            return { left: r.left, right: r.right, top: r.top, height: r.height, width: r.width,
              textFits: overlay.scrollHeight <= overlay.clientHeight + 1 };
          })
        };
      });
      assert.equal(layout.overflow, false, `Page overflow at ${width}`);
      assert.ok(layout.section.top >= Math.max(layout.hero.bottom, layout.form.bottom), `Services must be below hero/form at ${width}`);
      assert.equal(layout.headingAlign, "center");
      assert.ok(layout.cards.every((card) => card.left >= 0 && card.right <= width + 1 && card.textFits), `Cards or descriptions clipped at ${width}`);
      if (width >= 768) {
        assert.ok(layout.cards.every((card) => Math.abs(card.top - layout.cards[0].top) < 1));
        assert.ok(layout.cards.every((card) => Math.abs(card.width - layout.cards[0].width) < 1 && Math.abs(card.height - layout.cards[0].height) < 1));
      } else {
        assert.ok(layout.cards[1].top > layout.cards[0].top && layout.cards[2].top > layout.cards[1].top);
      }
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.ok(await page.locator(".service-overlay").first().evaluate((el) =>
      getComputedStyle(el).transitionDuration.split(",").every((duration) => parseFloat(duration) <= 0.00001)
    ));
    await page.getByRole("link", { name: "Learn more about Interior House Painting", exact: true }).click();
    await page.waitForURL("**/contact.html");
    assert.equal(await page.locator('main a[href="tel:+12898863271"]').count(), 1);
    assert.deepEqual(errors, []);
    console.log("PASS: services span full width below hero, resize without clipping from 320–1440px, reduce motion and link to Contact.");

    const touchContext = await browser.newContext({ viewport: { width: 390, height: 900 }, isMobile: true, hasTouch: true });
    const touch = await touchContext.newPage();
    await touch.goto(`${origin}/`);
    for (let i = 0; i < 3; i++) {
      const toggle = touch.locator(".service-image-toggle").nth(i);
      await toggle.tap();
      assert.equal(await toggle.getAttribute("aria-pressed"), "true");
      await touch.waitForFunction((id) => getComputedStyle(document.getElementById(id)).opacity === "1", await toggle.locator(".service-overlay").getAttribute("id"));
    }
    await touchContext.close();
    console.log("PASS: all descriptions can be opened by touch without hover.");
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
