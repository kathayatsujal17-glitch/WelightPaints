---
name: Web3Forms verification limits
description: Provider restrictions affecting live verification from the hosted development environment.
---

Web3Forms can classify requests from the hosted testing environment as server traffic even when they originate in an automated Chromium browser.

**Why:** A real-browser submission could not receive a usable provider response; a diagnostic preflight returned HTTP 403 with Web3Forms' client-side-only/server-IP restriction. Mocked browser responses passed but do not establish live acceptance, inbox ownership, or email delivery.

**How to apply:** Report these outcomes separately. Do not assume a saved key belongs to the requested inbox, claim delivery without evidence, or move submissions to a server proxy to bypass the free-plan restriction. Provider documentation says server-side use requires a paid plan with IP whitelisting.
