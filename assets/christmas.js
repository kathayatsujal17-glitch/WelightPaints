(function (root) {
  "use strict";
  const END_DATE = "2026-12-24T00:00:00-05:00";
  const END_TIME = Date.parse(END_DATE);
  let renderedActiveState;

  function isActive(now) {
    const timestamp = now === undefined ? Date.now() : new Date(now).getTime();
    return Number.isFinite(timestamp) && timestamp < END_TIME;
  }

  function getCountdown(now) {
    const timestamp = now === undefined ? Date.now() : new Date(now).getTime();
    const remaining = Number.isFinite(timestamp) ? Math.max(0, END_TIME - timestamp) : 0;
    const totalSeconds = Math.floor(remaining / 1000);
    return {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };
  }

  function setSaleState(active) {
    if (renderedActiveState === active) return;
    renderedActiveState = active;
    document.documentElement.classList.toggle("christmas-sale-ended", !active);
    const promo = document.getElementById("christmasPromo");
    if (promo) {
      promo.classList.toggle("is-ended", !active);
      const copy = document.getElementById("christmasPromoCopy");
      if (copy) {
        copy.innerHTML = active
          ? '<svg class="christmas-promo-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M8 4.3l4 2.3 4-2.3M8 19.7l4-2.3 4 2.3M4.7 11l.1 4.6 4 2.3M19.3 13l-.1-4.6-4-2.3M4.7 13l4-2.3.1-4.6M19.3 11l-4-2.3-.1-4.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg><strong>Holiday offer: at least 25% off painting jobs</strong><span>Standard Room · $400, regularly $535.</span>'
          : '<svg class="christmas-promo-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M8 4.3l4 2.3 4-2.3M8 19.7l4-2.3 4 2.3M4.7 11l.1 4.6 4 2.3M19.3 13l-.1-4.6-4-2.3M4.7 13l4-2.3.1-4.6M19.3 11l-4-2.3-.1-4.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg><strong>The holiday offer has ended.</strong><span>Standard Room pricing is $535.</span>';
      }
      const countdown = document.getElementById("christmasCountdown");
      if (countdown) countdown.hidden = !active;
      const ended = document.getElementById("christmasEndedCopy");
      if (ended) {
        ended.hidden = active;
        ended.textContent = "Holiday offer ended";
      }
    }
    const badge = document.getElementById("heroBadgeText");
    if (badge) {
      const selectedCity = document.getElementById("locationSelect")?.value;
      badge.textContent = `${active ? "HOLIDAY OFFER • 25% OFF PAINTING JOBS" : "AFFORDABLE RATES • ONTARIO PAINTERS"}${selectedCity ? ` • ${selectedCity.toUpperCase()}` : ""}`;
    }
    const reviewsSaleBanner = document.getElementById("reviewsSaleBanner");
    if (reviewsSaleBanner) {
      const bannerCopy = reviewsSaleBanner.querySelector(".reviews-sale-banner-copy");
      if (bannerCopy) bannerCopy.textContent = active
        ? "HOLIDAY OFFER · AT LEAST 25% OFF PAINTING JOBS"
        : "Plan your next painting project";
    }
    const headline = document.getElementById("heroHeadline");
    if (headline) headline.innerHTML = "PREMIUM QUALITY.<br><span>AFFORDABLE RATES.</span>";
    const price = document.getElementById("heroPriceHighlight");
    if (price) {
      price.textContent = active ? "$400/Room" : "$535/Room";
      price.classList.toggle("is-sale-price", active);
    }
    const saleHero = document.getElementById("christmasSaleHero");
    if (saleHero) {
      saleHero.classList.toggle("christmas-sale-ended", !active);
      const message = document.getElementById("christmasSaleMessage");
      const original = document.getElementById("christmasSaleOriginal");
      if (message) message.textContent = active
        ? "Bringing A Change to your home. Book before December 24 and get at least 25% off painting jobs."
        : "The holiday offer has ended. Standard Room pricing is $535; call us to plan your next paint job.";
      if (original) original.hidden = !active;
    }
    document.querySelectorAll(".pkg-original-price").forEach((node) => { node.hidden = !active; });
    document.querySelectorAll(".pkg-sale-price").forEach((node) => { node.hidden = !active; });
    document.querySelectorAll(".pkg-regular-price").forEach((node) => { node.hidden = active; });
    const mobile = document.getElementById("mobilePromoPrice");
    if (mobile) mobile.textContent = active ? "$400/Room • Holiday Offer" : "$535/Room • Same-Day";
    const pricingKicker = document.getElementById("pricingKicker");
    if (pricingKicker) pricingKicker.textContent = active ? "Holiday offer · at least 25% off painting jobs" : "Simple, straightforward room pricing";
    const pricingHeadline = document.getElementById("pricingHeadline");
    if (pricingHeadline) pricingHeadline.textContent = active
      ? "Standard Room · $400 holiday price (regularly $535)"
      : "Standard Room · $535 regular price";
    document.querySelectorAll("#packagesGrid .pkg-tag").forEach((node) => {
      node.textContent = active ? "Holiday offer" : "Standard Room";
    });
    const firstFaq = document.querySelector("#faqStack .faq-card");
    if (firstFaq) {
      const question = firstFaq.querySelector(".faq-trigger span");
      const answer = firstFaq.querySelector(".faq-panel p");
      if (question) question.textContent = active ? "What is included in the $400 holiday package?" : "What is included in the $535/room package?";
      if (answer) answer.textContent = active
        ? "The Standard Room package is $400 during the holiday offer, regularly $535. It covers a room up to 12 × 12 ft with two coats of interior wall paint, light prep, floor protection and a same-day finish. The offer ends at 12:00 a.m. Toronto time on December 24, 2026."
        : "It includes two coats of interior wall paint on a room up to 12 × 12 ft, light prep, floor protection and a same-day finish. We will confirm details before work begins.";
    }
    if (typeof root.refreshChristmasSeo !== "function") {
      const description = document.querySelector('meta[name="description"]');
      if (description) {
        if (!description.dataset.christmasBase) description.dataset.christmasBase = description.content;
        description.content = active
          ? description.dataset.christmasBase
          : "WeLight Paints offers straightforward interior painting and callback requests for Ontario homeowners. The holiday offer has ended; a standard room is $535.";
      }
      const priceMeta = document.querySelector('meta[property="product:price:amount"]');
      if (priceMeta) priceMeta.content = active ? "400" : "535";
      const schemaNode = document.getElementById("christmasOfferSchema");
      if (schemaNode) {
        const offer = {
          "@context": "https://schema.org",
          "@type": "Offer",
          "name": active ? "Holiday Standard Room Package" : "Standard Room Wall Painting",
          "price": active ? "400" : "535",
          "priceCurrency": "CAD",
          ...(active ? { "validThrough": END_DATE } : {})
        };
        schemaNode.textContent = JSON.stringify(offer);
      }
    }
    const terms = (root.WELIGHT_CONTENT?.policies || {}).terms;
    if (terms) {
      terms.title = active ? "Terms of Service & Holiday Offer" : "Terms of Service";
      terms.html = active
        ? "<p>The Standard Room package is $400 during the holiday offer, regularly $535. The offer ends at 12:00 a.m. Eastern Time (America/Toronto) on December 24, 2026. Other painting jobs receive at least 25% off; details are confirmed with you before work begins.</p><ul><li>The standard room scope is up to 12 × 12 ft and includes two coats, light prep, floor protection and same-day finish.</li><li>After the offer ends, the regular standard room price is $535.</li></ul>"
        : "<p>The regular $535/room price covers two coats of interior wall paint on a room up to 12 × 12 ft with light prep, floor protection and same-day finish.</p><ul><li>Other room sizes are reviewed and confirmed before work begins.</li></ul>";
    }
    if (typeof root.refreshChristmasSeo === "function") root.refreshChristmasSeo(active);
  }

  function updateCountdown(now) {
    const promo = document.getElementById("christmasPromo");
    if (!promo) return;
    const active = isActive(now);
    const values = getCountdown(now);
    setSaleState(active);
    ["days", "hours", "minutes", "seconds"].forEach((unit) => {
      const node = document.querySelector(`[data-countdown="${unit}"]`);
      if (node) node.textContent = String(values[unit]).padStart(2, "0");
    });
  }

  const api = Object.freeze({ END_DATE, isActive, getCountdown, update: updateCountdown });
  root.WELIGHT_CHRISTMAS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document !== "undefined") {
    const start = function () {
      updateCountdown();
      if (isActive()) {
        const timer = root.setInterval(() => {
          updateCountdown();
          if (!isActive()) root.clearInterval(timer);
        }, 1000);
        root.addEventListener("pagehide", () => root.clearInterval(timer), { once: true });
      }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
  }
})(typeof window !== "undefined" ? window : globalThis);
