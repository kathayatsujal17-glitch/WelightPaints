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
    const requestBodies = [];
    page.on("pageerror", () => errors.push("Browser JavaScript error"));
    await page.route("https://js.hcaptcha.com/1/api.js?recaptchacompat=off", async (route) => {
      // Simulate the provider-created response field; this does not verify a CAPTCHA.
      await route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: `(() => {
          const container = document.querySelector(".h-captcha[data-sitekey]");
          if (!container) return;
          const response = document.createElement("textarea");
          response.name = "h-captcha-response";
          response.setAttribute("aria-label", "Test hCaptcha response");
          container.appendChild(response);
          window.hcaptcha = { reset() { response.value = ""; } };
        })();`
      });
    });
    await page.goto(`${origin}/`);
    await page.waitForFunction(() => Boolean(window.WELIGHT_CONTENT?.form?.accessKey));
    await page.locator('textarea[name="h-captcha-response"]').waitFor();
    assert.equal(new URL(page.url()).hash, "");
    assert.equal(await page.locator("a.brand").getAttribute("href"), "https://welightpaints.com/");
    assert.equal(await page.locator("#activeLocationLabel").innerText(), "Select Location");
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Select Location");
    assert.equal(await page.locator("#heroBadgeText").innerText(), "SAME-DAY PAINT JOB • RESIDENTIAL & COMMERCIAL");
    assert.equal(await page.locator("#clientCity").inputValue(), "");
    assert.equal(await page.locator("#clientCity").getAttribute("placeholder"), "Select City");
    assert.doesNotMatch(await page.locator("#heroSubheadline").innerText(), /Whitby/i);
    assert.doesNotMatch(await page.locator("#callbackSubtitle").innerText(), /Whitby/i);
    assert.equal(await page.locator(".btn-whatsapp").getAttribute("href"), "https://wa.me/12898863271?text=Hi%20WeLight%20Paints,%20I%20have%20a%20question!");
    assert.equal(await page.locator(".btn-whatsapp").innerText(), "Chat on WhatsApp");
    assert.equal(await page.locator(".btn-whatsapp").evaluate((button) => getComputedStyle(button).backgroundColor), "rgb(37, 211, 102)");
    console.log("PASS: blank default location, updated city copy, homepage link, and WhatsApp CTA.");

    await page.locator("#locationPillBtn").click();
    await page.locator("#popoverCityChips .pop-chip").filter({ hasText: "Whitby" }).click();
    assert.equal(await page.locator("#activeLocationLabel").innerText(), "Whitby");
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Whitby");
    assert.equal(await page.locator("#clientCity").inputValue(), "Whitby");
    assert.match(await page.locator("#heroBadgeText").innerText(), /SAME-DAY PAINT JOB • RESIDENTIAL & COMMERCIAL • WHITBY/);
    console.log("PASS: choosing a location still updates location-dependent fields.");

    let apiCalls = 0;
    await page.route("https://api.web3forms.com/submit", async (route) => {
      apiCalls++;
      requestBodies.push(route.request().postDataJSON());
      await route.fulfill({ status: 200, contentType: "application/json", body: '{"success":false}' });
    });
    await page.locator("#clientName").fill("Automated Website Test");
    await page.locator("#clientPhone").fill("000-000-0000");
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#formError").waitFor({ state: "visible" });
    assert.match(await page.locator("#formError").innerText(), /complete the spam protection challenge/i);
    assert.equal(apiCalls, 0);
    assert.equal(await page.locator("#submitCallbackBtn").isEnabled(), true);
    console.log("PASS: a missing CAPTCHA response blocks submission before reaching Web3Forms.");

    await page.locator('textarea[name="h-captcha-response"]').fill("verified-browser-test-token");
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#formError").waitFor({ state: "visible" });
    assert.equal(await page.locator("#callbackSuccess").isVisible(), false);
    assert.equal(await page.locator("#submitCallbackBtn").isEnabled(), true);
    assert.equal(requestBodies[0]["h-captcha-response"], "verified-browser-test-token");
    assert.equal(await page.locator('textarea[name="h-captcha-response"]').inputValue(), "");
    console.log("PASS: provider rejection keeps the form available and resets CAPTCHA for a fresh retry.");

    await page.unroute("https://api.web3forms.com/submit");
    await page.route("https://api.web3forms.com/submit", async (route) => {
      apiCalls++;
      requestBodies.push(route.request().postDataJSON());
      await route.fulfill({ status: 200, contentType: "application/json", body: '{"success":true}' });
    });
    await page.locator('textarea[name="h-captcha-response"]').fill("fresh-browser-test-token");
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#callbackSuccess").waitFor({ state: "visible" });
    assert.match(await page.locator("#callbackSuccess").innerText(), /Request sent successfully!/);
    assert.equal(await page.locator("#callbackForm").isVisible(), false);
    assert.equal(requestBodies[1]["h-captcha-response"], "fresh-browser-test-token");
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
          return {
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height
          };
        };
        const header = document.querySelector(".header-inner");
        const textFits = (selector) => {
          const element = document.querySelector(selector);
          return element.scrollWidth <= element.clientWidth + 1;
        };
        return {
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
          headerWidth: header.clientWidth,
          headerScrollWidth: header.scrollWidth,
          brand: bounds("a.brand"),
          brandText: bounds("#brandNameText"),
          actions: bounds(".header-actions"),
          location: bounds("#locationPillBtn"),
          cta: bounds("#headerCtaBtn"),
          brandNameFits: textFits("#brandNameText"),
          brandTaglineFits: textFits("#brandTaglineText"),
          locationLabelFits: textFits("#activeLocationLabel"),
          ctaTextFits: textFits("#headerCtaBtn")
        };
      });
      assert.ok(layout.pageWidth <= layout.viewportWidth, `Full page overflows horizontally at ${width}px.`);
      assert.ok(layout.headerScrollWidth <= layout.headerWidth, `Header overflows at ${width}px.`);
      for (const [name, item] of Object.entries({
        brand: layout.brand,
        brandText: layout.brandText,
        actions: layout.actions,
        location: layout.location,
        cta: layout.cta
      })) {
        assert.ok(item.left >= -1 && item.right <= width + 1, `${name} is outside the viewport at ${width}px.`);
      }
      assert.ok(layout.brandText.left >= layout.brand.left && layout.brandText.right <= layout.brand.right, `Brand text is clipped at ${width}px.`);
      assert.ok(layout.location.right <= layout.cta.left, `Location picker overlaps the booking CTA at ${width}px.`);
      assert.ok(layout.cta.width >= 120, `Booking CTA is too small to read at ${width}px.`);
      for (const [name, bounds] of [["brand", layout.brand], ["location picker", layout.location], ["booking CTA", layout.cta]]) {
        assert.ok(bounds.height >= 36, `${name} is too small to use at ${width}px.`);
      }
      assert.ok(layout.brandNameFits && layout.brandTaglineFits, `Brand text is clipped at ${width}px.`);
      assert.ok(layout.locationLabelFits, `Location label is clipped at ${width}px.`);
      assert.ok(layout.ctaTextFits, `Booking CTA text is clipped at ${width}px.`);
      assert.equal(await page.locator("a.brand").getAttribute("href"), "https://welightpaints.com/");
      assert.equal(await page.locator("#headerCtaBtn").getAttribute("href"), "#callback-card");

      await page.locator("#locationPillBtn").click();
      assert.equal(await page.locator("#locationPopover").isVisible(), true, `Location picker did not open at ${width}px.`);
      const popover = await page.locator("#locationPopover").boundingBox();
      assert.ok(popover && popover.x >= -1 && popover.x + popover.width <= width + 1, `Location picker is clipped at ${width}px.`);
      await page.locator("#locationPillBtn").click();
      await page.locator("#headerCtaBtn").click();
      assert.equal(new URL(page.url()).hash, "#callback-card");
      console.log(`PASS: ${width}px header links are readable and usable, and the full page fits without horizontal overflow.`);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const formBounds = await page.locator("#callbackForm").boundingBox();
    assert.ok(formBounds && formBounds.x >= 0 && formBounds.x + formBounds.width <= 391);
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
