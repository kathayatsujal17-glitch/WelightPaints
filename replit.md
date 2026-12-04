# WeLight Paints

The imported website uses static HTML, CSS and JavaScript. Keep this structure; no framework or build step is required.

## Preview

Run `node scripts/configure-form.cjs && python3 -m http.server 5000 --bind 0.0.0.0` using the website preview workflow.

## Checks

Run `node --test tests/callback.test.cjs`.

Run `npm run test:pages` to verify the public pages, navigation, location links, mobile menu, and responsive layouts.

Run `npm run test:services` to verify service-card imagery, overlays, contact links, touch/keyboard access, and responsive layouts.

Run `npm run test:reviews` to verify the exact customer quotes, featured review link, `/reviews` route, responsive layouts, and nested-page location selection.

Run `npm run test:browser` with the preview workflow running to check the actual browser form against simulated provider responses. The browser test uses the environment's Chromium installation. `node tests/browser.cjs --live` additionally sends **one real test notification**, labeled as a connection test rather than a booking; use this only when authorized.

## Booking form

Web3Forms accepts submissions directly from the browser. The recipient is determined by the Web3Forms access key, not by an email field in the submission.

The old key was removed to avoid sending leads to the previous recipient. Configure `WEB3FORMS_ACCESS_KEY` in Secrets with a Web3Forms access key registered and email-verified for the requested business inbox. Obtain it through https://web3forms.com/.

Before serving the site, `node scripts/configure-form.cjs` generates `assets/form-config.js` from that setting without printing the key. This generated file is excluded from Git and deployment uploads; generate it at startup or during a static site's build. The site loads it after `assets/content.js`. Restart the workflow after changing the setting.

Web3Forms documents its access key as a **public client-side form identifier**, not a private API credential. It is necessarily visible in browser requests. Do not reuse this configuration mechanism for private API credentials. Requests are sent directly from the browser, as required by Web3Forms' free plan.

The form displays success only when both the HTTP response and Web3Forms `success` flag indicate acceptance. This confirms receipt of a callback request, not an appointment booking or inbox delivery.

### Live verification limitation

Browser checks with simulated Web3Forms responses verified success, rejection, and retry handling. The live provider check from the hosted development environment failed before receiving a usable submission response. A diagnostic preflight returned HTTP 403 and Web3Forms' message requiring client-side use or a paid plan with an allowed server IP. Do not assume this proves the key is invalid or that email was delivered. Do not move free-plan submissions to a server proxy as a workaround. Live acceptance and delivery to the intended inbox remain unverified.

Homepage links and search metadata point to the user-requested https://welightpaints.com/. Code changes do not register the domain or configure DNS or publishing.
