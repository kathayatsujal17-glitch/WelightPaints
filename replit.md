# WeLight Paints

The imported website uses static HTML, CSS and JavaScript. Keep this structure; no framework or build step is required.

## Preview

Run `python3 -m http.server 5000 --bind 0.0.0.0` using the website preview workflow.

## Checks

Run `node --test tests/callback.test.cjs`.

## Booking form

Web3Forms accepts submissions directly from the browser. The recipient is determined by the Web3Forms access key, not by an email field in the submission.

The old key was removed to avoid sending leads to the previous recipient. Online requests remain unavailable until `form.accessKey` in `assets/content.js` contains a Web3Forms public access key registered to the requested business inbox. Obtain it through https://web3forms.com/ and complete email verification. Web3Forms documents this as a public client-side form identifier, not a secret API key.

The form displays success only when both the HTTP response and Web3Forms `success` flag indicate acceptance. This confirms receipt of a callback request, not an appointment booking or inbox delivery.

Homepage links and search metadata point to the user-requested https://welightpaints.com/. Code changes do not register the domain or configure DNS or publishing.
