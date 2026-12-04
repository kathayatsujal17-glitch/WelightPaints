---
name: Header stylesheet caching
description: A preview-cache behavior affecting shared header CSS updates.
---

When header markup appears updated but new header styles do not render in the preview, change the stylesheet URL with a version query so the browser fetches the updated file.

**Why:** The preview served stale cached header CSS after the HTML changed, causing new WhatsApp markup to render with default SVG sizing and break the navigation layout.

**How to apply:** If a header CSS edit seems ignored while the corresponding markup is visible, inspect the loaded stylesheet and add a cache-busting query consistently across the site's pages.
