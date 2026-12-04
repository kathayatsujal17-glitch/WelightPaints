const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

async function main() {
  const origin = `https://${process.env.REPLIT_DEV_DOMAIN}`;
  const browser = await chromium.launch({
    executablePath: "/repl/tools/bin/chromium",
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", () => errors.push("Browser JavaScript error"));
    await page.goto(`${origin}/#/locations/whitby`);
    await page.waitForFunction(() => Boolean(window.WELIGHT_CONTENT?.form?.accessKey));
    assert.equal(new URL(page.url()).hash, "");
    assert.equal(await page.locator("a.brand").getAttribute("href"), "https://welightpaints.com/");
    console.log("PASS: homepage destination, clean Whitby URL, and runtime form configuration.");

    let apiCalls = 0;
    await page.route("https://api.web3forms.com/submit", async (route) => {
      apiCalls++;
      await route.fulfill({ status: 200, contentType: "application/json", body: '{"success":false}' });
    });
    await page.locator("#clientName").fill("Automated Website Test");
    await page.locator("#clientPhone").fill("000-000-0000");
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#formError").waitFor({ state: "visible" });
    assert.equal(await page.locator("#callbackSuccess").isVisible(), false);
    assert.equal(await page.locator("#submitCallbackBtn").isEnabled(), true);
    console.log("PASS: provider rejection keeps the form available for retry.");

    await page.unroute("https://api.web3forms.com/submit");
    await page.route("https://api.web3forms.com/submit", async (route) => {
      apiCalls++;
      await route.fulfill({ status: 200, contentType: "application/json", body: '{"success":true}' });
    });
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#callbackSuccess").waitFor({ state: "visible" });
    assert.match(await page.locator("#callbackSuccess").innerText(), /Request sent successfully!/);
    assert.equal(await page.locator("#callbackForm").isVisible(), false);
    await page.locator("#newCallbackBtn").click();
    assert.equal(await page.locator("#callbackForm").isVisible(), true);
    assert.equal(apiCalls, 2);
    console.log("PASS: successful response displays confirmation and allows a new request.");

    if (process.argv.includes("--live")) {
      // Explicit opt-in only: this sends one real, clearly labeled test notification.
      await page.unroute("https://api.web3forms.com/submit");
      await page.locator("#clientName").fill("WEBSITE CONNECTION TEST - NOT A BOOKING");
      await page.locator("#clientPhone").fill("000-000-0000");
      const responsePromise = page.waitForResponse("https://api.web3forms.com/submit", { timeout: 30000 });
      await page.locator("#submitCallbackBtn").click();
      const response = await responsePromise;
      const result = await response.json();
      // Log only acceptance status, never the key or returned submission data.
      console.log(`LIVE: HTTP ${response.status()}, Web3Forms accepted: ${result.success === true}.`);
      assert.equal(result.success, true, "Web3Forms did not accept the configured form connection.");
      await page.locator("#callbackSuccess").waitFor({ state: "visible" });
      console.log("PASS: Web3Forms accepted the live test and the browser displayed confirmation.");
    }
    for (const width of [320, 390, 480]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await page.evaluate(() => {
        const bounds = (selector) => {
          const rect = document.querySelector(selector).getBoundingClientRect();
          return { left: rect.left, right: rect.right, width: rect.width };
        };
        const header = document.querySelector(".header-inner");
        return {
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
          headerWidth: header.clientWidth,
          headerScrollWidth: header.scrollWidth,
          brand: bounds("a.brand"),
          brandText: bounds("#brandNameText"),
          actions: bounds(".header-actions"),
          location: bounds("#locationPillBtn"),
          cta: bounds("#headerCtaBtn")
        };
      });
      assert.equal(layout.pageWidth, width, `horizontal page overflow at ${width}px`);
      assert.ok(layout.headerScrollWidth <= layout.headerWidth, `header overflow at ${width}px`);
      for (const [name, item] of Object.entries({
        brand: layout.brand,
        brandText: layout.brandText,
        actions: layout.actions,
        location: layout.location,
        cta: layout.cta
      })) {
        assert.ok(item.left >= -1 && item.right <= width + 1, `${name} out of viewport at ${width}px: ${JSON.stringify(item)}`);
      }
      assert.ok(layout.brandText.left >= layout.brand.left && layout.brandText.right <= layout.brand.right, `brand text is clipped at ${width}px`);
      assert.ok(layout.location.right <= layout.cta.left, `location selector overlaps booking CTA at ${width}px`);
      assert.ok(layout.cta.width >= 120, `booking CTA is too small to read at ${width}px`);

      await page.locator("#locationPillBtn").click();
      const popover = await page.locator("#locationPopover").boundingBox();
      assert.ok(popover && popover.x >= -1 && popover.x + popover.width <= width + 1, `location picker is clipped at ${width}px`);
      await page.locator("#locationPillBtn").click();
      console.log(`PASS: ${width}px header controls are readable and the entire page fits without horizontal overflow.`);
    }
    assert.deepEqual(errors, []);
    console.log("PASS: no browser JavaScript errors occurred.");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  // Avoid dumping objects containing network requests or form configuration.
  console.error(error.message);
  process.exitCode = 1;
});
