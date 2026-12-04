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
    await page.setViewportSize({ width: 390, height: 844 });
    const formBounds = await page.locator("#callbackForm").boundingBox();
    assert.ok(formBounds && formBounds.x >= 0 && formBounds.x + formBounds.width <= 391);
    assert.deepEqual(errors, []);
    console.log("PASS: the mobile booking form fits the viewport and no browser JavaScript errors occurred.");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  // Avoid dumping objects containing network requests or form configuration.
  console.error(error.message);
  process.exitCode = 1;
});
