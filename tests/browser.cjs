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
    await page.clock.setFixedTime(new Date("2026-12-04T12:00:00-05:00"));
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
      ["", "Whitby", "Oshawa", "Ajax", "Pickering", "Toronto", "Bowmanville", "Peterborough", "Brooklin", "Vaughan", "Scarborough", "Richmond Hill", "York Region"]
    );
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Choose a location");
    assert.match(await page.locator("#heroBadgeText").innerText(), /CHRISTMAS/i);
    assert.equal(await page.locator("#clientCity").inputValue(), "");
    assert.equal(await page.locator("#clientCity").getAttribute("placeholder"), "Select City");
    assert.equal(await page.locator(".hero-cta-row a").count(), 2);
    assert.equal(await page.locator("#headerCtaBtn").innerText(), "GET A QUOTE TODAY!");
    assert.equal(await page.locator("#headerWhatsappCta").getAttribute("href"), "https://wa.me/12898863271");
    assert.equal((await page.locator("#headerWhatsappCta").innerText()).trim(), "Call or text");
    assert.equal(await page.locator('#locationSelect option[value=""]').innerText(), "Select Area");
    assert.equal(await page.locator("#heroWhatsappCta").getAttribute("href"), "https://wa.me/12898863271");
    assert.match(await page.locator("#heroWhatsappCta").getAttribute("aria-label"), /WhatsApp/);
    assert.equal((await page.locator("#heroPrimaryCta").innerText()).trim(), "Book now!\nNo credit card required");
    assert.equal(await page.locator("#heroPrimaryCta .hero-cta-note").evaluate((note) => getComputedStyle(note).fontStyle), "italic");
    assert.equal((await page.locator(".whatsapp-button-label").innerText()).trim(), "Talk to us!");
    assert.equal((await page.locator("#callbackTitle").innerText()).trim(), "Get a call back...");
    assert.equal((await page.locator("#callbackSubtitle").innerText()).trim(), "Fast response is our commitment.");
    assert.ok((await page.locator("#heroPrimaryCta").getAttribute("class")).includes("bg-[color:var(--wash)]"));
    assert.ok((await page.locator("#heroWhatsappCta").getAttribute("class")).includes("text-[color:var(--emerald)]"));
    assert.ok((await page.locator(".whatsapp-button-label").getAttribute("class")).includes("font-black"));
    assert.deepEqual(
      await page.locator("#heroPrimaryCta, #heroWhatsappCta").evaluateAll((buttons) =>
        buttons.map((button) => {
          const style = getComputedStyle(button);
          return { backgroundColor: style.backgroundColor, color: style.color, fontWeight: style.fontWeight };
        })
      ),
      [
        { backgroundColor: "rgb(244, 244, 243)", color: "rgb(82, 122, 104)", fontWeight: "900" },
        { backgroundColor: "rgb(244, 244, 243)", color: "rgb(82, 122, 104)", fontWeight: "900" }
      ]
    );
    assert.equal(await page.locator(".christmas-sale-kicker").innerText(), "We serve Homes. Offices. Storefronts. Retails, Renovation Paint Jobs");
    assert.equal((await page.locator("#christmasSaleOriginal").innerText()).trim(), "$500");
    assert.equal((await page.locator("#heroPriceHighlight").innerText()).trim(), "$400/Room");
    assert.equal(await page.getByText("Explore Packages & Custom Quotes").count(), 0);
    assert.equal(await page.getByText("Chat on WhatsApp").count(), 0);
    assert.equal(await page.locator(".estimator-box").count(), 0);
    assert.equal(await page.locator("#estRooms, #estDoors, #useEstimateBtn, #addonGrid").count(), 0);
    assert.equal(await page.locator(".pkg-card").count(), 1);
    const packageCard = page.locator(".pkg-card");
    assert.match(await packageCard.innerText(), /\$500/);
    assert.match(await packageCard.innerText(), /\$400/);
    assert.equal(await packageCard.locator(".pkg-note").innerText(), "(bigger room have slight price changes)");
    assert.equal(await packageCard.locator(".pkg-desc").evaluate((description) => description.nextElementSibling.classList.contains("pkg-note")), true);
    assert.equal(await page.locator("#packageSelect, #askExecuteConfirm, .ask-confirm").count(), 0);
    assert.equal(await page.locator("#clientFirstName, #clientLastName, #clientEmail, #clientAddress, #clientProvince, #clientPostal, #alternateDate, .type-toggle").count(), 0);
    assert.deepEqual(await page.locator('input[name="timeOfDay"]').evaluateAll((inputs) => inputs.map((input) => input.value)), [
      "Anytime", "Morning", "Evening", "Afternoon"
    ]);
    const requiredIds = [
      "clientName", "clientPhone", "clientCity", "preferredDate"
    ];
    for (const id of requiredIds) {
      assert.equal(await page.locator(`#${id}`).getAttribute("required"), "");
      assert.equal(await page.locator(`label[for="${id}"] .required-mark`).count(), 1);
    }
    assert.equal(await page.locator("#projectDetails").getAttribute("required"), null);
    assert.equal(await page.locator('input[name="timeOfDay"]:checked').count(), 0);
    await packageCard.getByRole("button", { name: "Book a Call Today" }).click();
    assert.equal(await page.locator("#clientName").evaluate((input) => input === document.activeElement), true);
    const bodyText = await page.locator("body").innerText();
    const displayedPrices = [...bodyText.matchAll(/\$\s*[\d,]+(?:\.\d{2})?/g)]
      .map(([price]) => Number(price.replace(/[$,\s]/g, "")));
    assert.ok(displayedPrices.includes(400) && displayedPrices.includes(500) && displayedPrices.every((price) => [100, 400, 500].includes(price)), "Only the $500 regular price, $400 Christmas price and $100 saving should be visible.");
    console.log("PASS: single 20%-off Christmas package, simplified booking form, WhatsApp CTA and updated header label.");

    await page.locator("#locationSelect").selectOption("Whitby");
    assert.equal(await page.locator("#locationSelect").inputValue(), "Whitby");
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Whitby");
    assert.equal(await page.locator("#clientCity").inputValue(), "Whitby");
    assert.match(await page.locator("#heroBadgeText").innerText(), /CHRISTMAS.*WHITBY/i);
    assert.match(await page.title(), /Whitby/);
    assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /in Whitby/);
    assert.equal(JSON.parse(await page.locator("#jsonLdScript").textContent()).areaServed.name, "Whitby");
    await page.locator("#locationSelect").selectOption("");
    assert.equal(await page.locator("#locationSelect").inputValue(), "");
    assert.equal(await page.locator("#clientCity").inputValue(), "");
    assert.equal(await page.locator("#footerCurrentCity").innerText(), "Choose a location");
    assert.match(await page.locator("#heroBadgeText").innerText(), /CHRISTMAS/i);
    assert.equal(new URL(page.url()).hash, "");
    await page.locator("#locationSelect").selectOption("Whitby");
    console.log("PASS: native location selection updates booking details and city metadata.");
    for (const city of ["Bowmanville", "Peterborough", "Brooklin", "Vaughan", "Scarborough", "Richmond Hill", "York Region"]) {
      await page.locator("#locationSelect").selectOption(city);
      assert.equal(await page.locator("#clientCity").inputValue(), city);
      assert.equal(await page.locator("#footerCurrentCity").innerText(), city);
      assert.ok((await page.title()).includes(city));
      assert.equal(JSON.parse(await page.locator("#jsonLdScript").textContent()).areaServed.name, city);
      assert.equal(new URL(page.url()).hash, `#/locations/${city.toLowerCase().replaceAll(" ", "-")}`);
    }
    await page.locator("#locationSelect").selectOption("Whitby");
    console.log("PASS: all seven added locations update the form, service metadata and location URL.");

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
    async function fillProjectForm(name = "Automated Website Test") {
      const fields = {
        clientName: name, clientPhone: "000-000-0000", clientCity: "Whitby",
        projectDetails: "", preferredDate: "2027-01-15"
      };
      for (const [id, value] of Object.entries(fields)) await page.locator(`#${id}`).fill(value);
    }
    await fillProjectForm();
    // Time is an explicit required choice, not an implicit default.
    await page.locator("#submitCallbackBtn").click();
    assert.equal(apiCalls, 0);
    assert.equal(await page.locator("#callbackForm").evaluate((form) => form.checkValidity()), false);
    await page.getByRole("radio", { name: "Morning", exact: true }).check();
    for (const id of requiredIds) {
      const input = page.locator(`#${id}`);
      const original = await input.inputValue();
      await input.fill("");
      assert.equal(await page.locator("#callbackForm").evaluate((form) => form.checkValidity()), false, `${id} must be required`);
      await input.fill(original);
    }
    assert.equal(await page.locator("#callbackForm").evaluate((form) => form.checkValidity()), true);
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
    assert.equal(requestBodies[1].name, "Automated Website Test");
    assert.equal(requestBodies[1].city, "Whitby");
    assert.equal(requestBodies[1].project_details, "");
    assert.equal(requestBodies[1].preferred_date, "2027-01-15");
    assert.equal(requestBodies[1].time_of_day, "Morning");
    assert.equal(Object.hasOwn(requestBodies[1], "alternate_date"), false);
    assert.equal(Object.hasOwn(requestBodies[1], "package"), false);
    assert.equal(Object.hasOwn(requestBodies[1], "ask_before_execute"), false);
    for (const field of ["first_name", "last_name", "email", "address", "province", "postal", "property"]) {
      assert.equal(Object.hasOwn(requestBodies[1], field), false, field);
    }
    assert.match(await page.locator("#callbackSuccess").innerText(), /Whitby/);
    assert.match(await page.locator("#callbackSuccess").innerText(), /2027-01-15/);
    await page.locator("#newCallbackBtn").click();
    assert.equal(await page.locator("#callbackForm").isVisible(), true);
    assert.equal(await page.locator("#clientName").inputValue(), "");
    assert.equal(await page.locator('input[name="timeOfDay"]:checked').count(), 0);
    assert.equal(apiCalls, 2);
    // Optional details are forwarded when provided; all four pills select exclusively.
    await fillProjectForm();
    await page.locator("#projectDetails").fill("Paint living room walls");
    for (const time of ["Anytime", "Morning", "Afternoon", "Evening"]) {
      await page.getByRole("radio", { name: time, exact: true }).check();
      assert.equal(await page.locator('input[name="timeOfDay"]:checked').count(), 1);
      assert.equal(await page.locator('input[name="timeOfDay"]:checked').inputValue(), time);
    }
    await page.locator("#submitCallbackBtn").click();
    await page.locator("#callbackSuccess").waitFor({ state: "visible" });
    assert.equal(requestBodies[2].project_details, "Paint living room walls");
    assert.equal(requestBodies[2].time_of_day, "Evening");
    await page.locator("#newCallbackBtn").click();
    console.log("PASS: simplified required fields, time selection, optional details, request payload, confirmation and reset.");

    if (process.argv.includes("--live")) {
      // Explicit opt-in only: this sends one real, clearly labeled test notification.
      await page.unroute("https://api.web3forms.com/submit");
      await fillProjectForm("WEBSITE CONNECTION TEST - NOT A BOOKING");
      await page.getByRole("radio", { name: "Anytime", exact: true }).check();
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
        const header = document.querySelector(".header-top-inner");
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
          actions: bounds(".header-tools"),
          location: bounds(".location-pill"),
          cta: bounds("#headerCtaBtn"),
           headerWhatsapp: bounds("#headerWhatsappCta"),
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
        cta: layout.cta,
        headerWhatsApp: layout.headerWhatsapp
      })) {
        assert.ok(item.left >= -1 && item.right <= width + 1, `${name} is outside the viewport at ${width}px.`);
      }
      assert.ok(layout.brandText.left >= layout.brand.left && layout.brandText.right <= layout.brand.right, `Brand text is clipped at ${width}px.`);
      assert.ok(
        layout.location.right <= layout.cta.left || layout.location.bottom <= layout.cta.top,
        `Location picker overlaps the booking CTA at ${width}px.`
      );
      assert.ok(layout.cta.width >= 90, `Booking CTA is too small to read at ${width}px.`);
      for (const [name, bounds] of [["brand", layout.brand], ["location picker", layout.location], ["booking CTA", layout.cta]]) {
        assert.ok(bounds.height >= 36, `${name} is too small to use at ${width}px.`);
      }
      assert.ok(layout.brandNameFits && layout.brandTaglineFits, `Brand text is clipped at ${width}px.`);
      assert.ok(layout.locationLabelFits, `Location label is clipped at ${width}px.`);
      assert.ok(layout.ctaTextFits, `Booking CTA text is clipped at ${width}px.`);
      assert.ok(
        layout.cta.bottom <= layout.headerWhatsapp.top + 1 || layout.headerWhatsapp.bottom <= layout.cta.top + 1 || Math.abs(layout.cta.top - layout.headerWhatsapp.top) <= 1,
        `Header quote and WhatsApp CTAs should remain aligned at ${width}px.`
      );
      assert.ok(layout.headerWhatsapp.width >= 100 && layout.headerWhatsapp.height >= 36, `Header WhatsApp CTA is too small at ${width}px.`);
      assert.ok(await page.locator("#headerWhatsappCta span").evaluate((label) => label.scrollWidth <= label.clientWidth + 1), `Header WhatsApp label is clipped at ${width}px.`);
      const [heroButton, whatsappButton] = await page.evaluate(() =>
        ["heroPrimaryCta", "heroWhatsappCta"].map((id) => {
          const { x, y, width, height } = document.getElementById(id).getBoundingClientRect();
          return { x, y, width, height };
        })
      );
      assert.ok(heroButton.x + heroButton.width <= whatsappButton.x + 1, `Hero CTAs overlap at ${width}px.`);
      assert.ok(whatsappButton.x + whatsappButton.width <= width, `WhatsApp CTA overflows at ${width}px.`);
      assert.equal(whatsappButton.width, 68);
      assert.equal(whatsappButton.height, 68);
      assert.ok(Math.abs((heroButton.y + heroButton.height / 2) - (whatsappButton.y + whatsappButton.height / 2)) <= 1, `Hero CTAs are not on the same line at ${width}px.`);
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

    for (const [width, height] of [[1440, 900], [1280, 800], [1024, 768]]) {
      await page.setViewportSize({ width, height });
      const fold = await page.evaluate(() => {
        const bounds = (selector) => {
          const rect = document.querySelector(selector).getBoundingClientRect();
          return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width, height: rect.height };
        };
        return {
          hero: bounds(".hero-section"),
          sale: bounds("#christmasSaleHero"),
          form: bounds("#callback-card"),
          price: bounds(".christmas-hero-pricing"),
          primary: bounds("#heroPrimaryCta"),
          whatsapp: bounds("#heroWhatsappCta"),
          offerCopy: bounds(".package-offer-copy"),
          actionRow: bounds(".hero-cta-row"),
          headerQuote: bounds("#headerCtaBtn"),
          headerWhatsapp: bounds("#headerWhatsappCta"),
          servicesInsideHero: document.querySelector(".hero-grid #painting-services") !== null,
          heroColumns: getComputedStyle(document.querySelector(".hero-grid")).gridTemplateColumns
        };
      });
      assert.ok(fold.hero.bottom <= height + 1, `Main offer and form must fit within ${width}×${height}; hero ends at ${fold.hero.bottom}px.`);
      assert.ok(fold.form.bottom <= height + 1, `Booking form must fit within ${width}×${height}.`);
      assert.ok(fold.sale.left < fold.form.left, "Package offer belongs in the left column.");
      assert.ok(fold.offerCopy.right <= fold.actionRow.left + 1, "The stacked CTA pair must sit to the right of the package copy.");
      assert.ok(fold.actionRow.right <= fold.sale.right + 1, "The CTA pair must remain attached to the package card.");
      assert.ok(fold.whatsapp.top >= fold.primary.bottom - 1, "The package card CTAs must stack vertically.");
      assert.ok(Math.abs(fold.primary.width - fold.whatsapp.width) <= 1, "Both package card CTAs must have the same width.");
      assert.ok(Math.abs(fold.headerQuote.top - fold.headerWhatsapp.top) <= 1, "The header quote and WhatsApp CTAs must share a line.");
      assert.equal(fold.servicesInsideHero, false, "Secondary services should follow the first-screen hero.");
      assert.equal(await page.locator("#callbackForm input[required], #callbackForm textarea").count() >= 5, true);
    }

    for (const [width, height] of [[390, 844], [375, 812], [360, 800], [320, 720], [390, 667]]) {
      await page.setViewportSize({ width, height });
      const buttons = await page.evaluate(() => {
        const selectors = ["#heroPrimaryCta", "#heroWhatsappCta"];
        const bottomBar = document.querySelector(".mobile-bottom-bar").getBoundingClientRect();
        return {
          barTop: bottomBar.top,
          buttons: selectors.map((selector) => {
            const rect = document.querySelector(selector).getBoundingClientRect();
            return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right };
          })
        };
      });
      for (const [index, button] of buttons.buttons.entries()) {
        assert.ok(button.top >= 0 && button.bottom <= height, `Hero CTA ${index + 1} must fit in the ${width}×${height} mobile viewport.`);
        assert.ok(button.bottom <= buttons.barTop + 1, `Hero CTA ${index + 1} must not be covered by the fixed mobile booking bar at ${width}×${height}.`);
      }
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
