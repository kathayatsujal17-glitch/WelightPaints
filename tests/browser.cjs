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
    const requestContentTypes = [];
    const providerRequestFailures = [];
    page.on("pageerror", () => errors.push("Browser JavaScript error"));
    page.on("requestfailed", (request) => {
      if (request.url() === "https://api.web3forms.com/submit") {
        providerRequestFailures.push(request.failure()?.errorText || "request failed");
      }
    });
    const captchaRequests = [];
    page.on("request", (request) => {
      if (/hcaptcha\.com|recaptcha/i.test(request.url())) captchaRequests.push(request.url());
    });
    await page.goto(`${origin}/`);
    await page.waitForFunction(() => Boolean(window.WELIGHT_CONTENT?.form?.accessKey));
    assert.equal(await page.locator('.h-captcha, [name="h-captcha-response"], #captchaHelp').count(), 0);
    assert.equal(new URL(page.url()).hash, "");
    assert.equal(await page.locator("a.brand").getAttribute("href"), "https://welightpaints.com/");
    assert.equal(await page.locator("#locationSelect").evaluate((select) => select.tagName), "SELECT");
    assert.deepEqual(
      await page.locator("#locationSelect option").evaluateAll((options) => options.map((option) => option.value)),
      ["", "Whitby", "Oshawa", "Ajax", "Pickering", "Toronto"]
    );
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Select Location");
    assert.equal(await page.locator("#heroBadgeText").innerText(), "SAME-DAY PAINT JOB • RESIDENTIAL & COMMERCIAL");
    assert.equal(await page.locator("#clientCity").inputValue(), "");
    assert.equal(await page.locator("#clientCity").getAttribute("placeholder"), "Select City");
    assert.equal(await page.locator(".hero-cta-row a").count(), 1);
    assert.equal(await page.getByText("Explore Packages & Custom Quotes").count(), 0);
    assert.equal(await page.getByText("Chat on WhatsApp").count(), 0);
    assert.equal(await page.locator(".estimator-box").count(), 0);
    assert.equal(await page.locator("#estRooms, #estDoors, #useEstimateBtn, #addonGrid").count(), 0);
    assert.equal(await page.locator(".pkg-card").count(), 1);
    const packageCard = page.locator(".pkg-card");
    assert.match(await packageCard.innerText(), /\$400/);
    assert.equal(await packageCard.locator(".pkg-note").innerText(), "(bigger room have slight price changes)");
    assert.equal(await packageCard.locator(".pkg-desc").evaluate((description) => description.nextElementSibling.classList.contains("pkg-note")), true);
    assert.equal(await page.locator("#packageSelect option").count(), 1);
    assert.match(await page.locator("#packageSelect option").innerText(), /\$400/);
    await packageCard.getByRole("button", { name: "Book a Free Call Back (Same Day)" }).click();
    assert.equal(await page.locator("#packageSelect").inputValue(), "1 Room Walls — $400 (Same-Day Promo)");
    const bodyText = await page.locator("body").innerText();
    const displayedPrices = [...bodyText.matchAll(/\$\s*[\d,]+(?:\.\d{2})?/g)]
      .map(([price]) => Number(price.replace(/[$,\s]/g, "")));
    assert.ok(displayedPrices.length > 0 && displayedPrices.every((price) => price === 400), "Only $400 price amounts should be visible.");
    console.log("PASS: single $400 package, simplified booking form, no calculator or secondary hero actions.");

    await page.locator("#locationSelect").selectOption("Whitby");
    assert.equal(await page.locator("#locationSelect").inputValue(), "Whitby");
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Whitby");
    assert.equal(await page.locator("#clientCity").inputValue(), "Whitby");
    assert.match(await page.locator("#heroBadgeText").innerText(), /SAME-DAY PAINT JOB • RESIDENTIAL & COMMERCIAL • WHITBY/);
    assert.match(await page.title(), /Whitby/);
    assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /in Whitby/);
    assert.equal(JSON.parse(await page.locator("#jsonLdScript").textContent()).areaServed.name, "Whitby");
    await page.locator("#locationSelect").selectOption("");
    assert.equal(await page.locator("#locationSelect").inputValue(), "");
    assert.equal(await page.locator("#clientCity").inputValue(), "");
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Select Location");
    assert.equal(await page.locator("#heroBadgeText").innerText(), "SAME-DAY PAINT JOB • RESIDENTIAL & COMMERCIAL");
    assert.equal(new URL(page.url()).hash, "");
    await page.locator("#locationSelect").selectOption("Whitby");
    console.log("PASS: native location selection updates booking details and city metadata.");

    let apiCalls = 0;
    await page.route("https://api.web3forms.com/submit", async (route) => {
      apiCalls++;
      requestBodies.push(Object.fromEntries(new URLSearchParams(route.request().postData() || "")));
      requestContentTypes.push(route.request().headers()["content-type"]);
      await route.fulfill({
        status: 400,
        contentType: "application/json",
        body: '{"success":false,"body":{"message":"hCaptcha verification failed"}}'
      });
    });
    await page.locator("#clientName").fill("Automated Website Test");
    await page.locator("#clientPhone").fill("000-000-0000");
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#formError").waitFor({ state: "visible" });
    assert.equal(apiCalls, 1);
    assert.match(await page.locator("#formError").innerText(), /Turn off hCaptcha in its form settings/);
    assert.equal(await page.locator("#callbackSuccess").isVisible(), false);
    assert.equal(await page.locator("#submitCallbackBtn").isEnabled(), true);
    assert.equal(Object.hasOwn(requestBodies[0], "h-captcha-response"), false);
    assert.match(requestContentTypes[0], /^application\/x-www-form-urlencoded/);
    console.log("PASS: submission needs no CAPTCHA, and provider rejection keeps the form available for retry.");

    await page.unroute("https://api.web3forms.com/submit");
    await page.route("https://api.web3forms.com/submit", async (route) => {
      apiCalls++;
      requestBodies.push(Object.fromEntries(new URLSearchParams(route.request().postData() || "")));
      requestContentTypes.push(route.request().headers()["content-type"]);
      await route.fulfill({ status: 200, contentType: "application/json", body: '{"success":true}' });
    });
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#callbackSuccess").waitFor({ state: "visible" });
    assert.match(await page.locator("#callbackSuccess").innerText(), /Request sent successfully!/);
    assert.equal(await page.locator("#callbackForm").isVisible(), false);
    assert.equal(Object.hasOwn(requestBodies[1], "h-captcha-response"), false);
    assert.match(requestContentTypes[1], /^application\/x-www-form-urlencoded/);
    await page.locator("#newCallbackBtn").click();
    assert.equal(await page.locator("#callbackForm").isVisible(), true);
    assert.equal(apiCalls, 2);
    console.log("PASS: successful response displays confirmation and allows a new request.");

    if (process.argv.includes("--live")) {
      // Explicit opt-in only: this sends one real, clearly labeled test notification.
      await page.unroute("https://api.web3forms.com/submit");
      await page.locator("#clientName").fill("WEBSITE CONNECTION TEST - NOT A BOOKING");
      await page.locator("#clientPhone").fill("000-000-0000");
      const responsePromise = page.waitForResponse("https://api.web3forms.com/submit", { timeout: 30000 }).catch(() => null);
      await page.locator("#submitCallbackBtn").click();
      const response = await responsePromise;
      if (!response) {
        const reason = providerRequestFailures.at(-1) || "no provider response";
        console.log(`LIVE: no response received from Web3Forms (${reason}).`);
        assert.fail("Web3Forms did not return a response for the labeled test request.");
      }
      const result = await response.json();
      // Log only acceptance status, never the key or returned submission data.
      console.log(`LIVE: HTTP ${response.status()}, Web3Forms accepted: ${result.success === true}.`);
      const providerMessage = result?.body?.message || result?.message || "";
      if (result.success !== true && /captcha/i.test(providerMessage)) {
        console.log("LIVE: provider reason category: CAPTCHA is still required in Web3Forms settings.");
      } else if (result.success !== true && /access key|invalid form|unauthorized/i.test(providerMessage)) {
        console.log("LIVE: provider reason category: form key or authorization.");
      }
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
          location: bounds("#locationSelect"),
          cta: bounds("#headerCtaBtn"),
          brandNameFits: textFits("#brandNameText"),
          brandTaglineFits: textFits("#brandTaglineText"),
          locationLabelFits: textFits("#locationSelect"),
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

      await page.locator("#locationSelect").selectOption("Toronto");
      assert.equal(await page.locator("#locationSelect").inputValue(), "Toronto");
      assert.equal(await page.locator("#footerCurrentCity").innerText(), "Toronto");
      assert.equal(await page.locator("#clientCity").inputValue(), "Toronto");
      await page.locator("#locationSelect").selectOption("Whitby");
      await page.locator("#headerCtaBtn").click();
      assert.equal(new URL(page.url()).hash, "#callback-card");
      console.log(`PASS: ${width}px header links are readable and usable, and the full page fits without horizontal overflow.`);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const formBounds = await page.locator("#callbackForm").boundingBox();
    assert.ok(formBounds && formBounds.x >= 0 && formBounds.x + formBounds.width <= 391);
    assert.deepEqual(errors, []);
    assert.deepEqual(captchaRequests, []);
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
