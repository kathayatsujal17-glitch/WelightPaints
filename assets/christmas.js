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
          ? '<svg class="christmas-promo-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M8 4.3l4 2.3 4-2.3M8 19.7l4-2.3 4 2.3M4.7 11l.1 4.6 4 2.3M19.3 13l-.1-4.6-4-2.3M4.7 13l4-2.3.1-4.6M19.3 11l-4-2.3-.1-4.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg><strong>Christmas Special: 25% off every job</strong><span>Give the gift of a freshly painted home.</span>'
          : '<svg class="christmas-promo-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M8 4.3l4 2.3 4-2.3M8 19.7l4-2.3 4 2.3M4.7 11l.1 4.6 4 2.3M19.3 13l-.1-4.6-4-2.3M4.7 13l4-2.3.1-4.6M19.3 11l-4-2.3-.1-4.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg><strong>Our Christmas special has ended.</strong><span>Call us to plan a freshly painted home.</span>';
      }
      const countdown = document.getElementById("christmasCountdown");
      if (countdown) countdown.hidden = !active;
      const ended = document.getElementById("christmasEndedCopy");
      if (ended) ended.hidden = active;
    }
    const badge = document.getElementById("heroBadgeText");
    if (badge) {
      const selectedCity = document.getElementById("locationSelect")?.value;
      badge.textContent = `${active ? "CHRISTMAS SPECIAL • 25% OFF EVERY JOB" : "CHRISTMAS SPECIAL ENDED • BOOK YOUR NEXT PAINT JOB"}${selectedCity ? ` • ${selectedCity.toUpperCase()}` : ""}`;
    }
    const reviewsSaleBanner = document.getElementById("reviewsSaleBanner");
    if (reviewsSaleBanner) {
      const bannerCopy = reviewsSaleBanner.querySelector(".reviews-sale-banner-copy");
      if (bannerCopy) bannerCopy.textContent = active
        ? "💎 CHRISTMAS SPECIAL: 25% OFF EVERY JOB"
        : "Plan your next painting project";
    }
    const headline = document.getElementById("heroHeadline");
    if (headline) headline.textContent = active
      ? "CHRISTMAS SPECIAL: 25% OFF EVERY JOB"
      : "Our Christmas special has ended";
    const price = document.getElementById("heroPriceHighlight");
    if (price) {
      price.textContent = active ? "$300/Room" : "$400/Room";
      price.classList.toggle("is-sale-price", active);
    }
    const saleHero = document.getElementById("christmasSaleHero");
    if (saleHero) {
      saleHero.classList.toggle("christmas-sale-ended", !active);
      const message = document.getElementById("christmasSaleMessage");
      const original = document.getElementById("christmasSaleOriginal");
      if (message) message.textContent = active
        ? "Give the gift of a freshly painted home. Book before Santa arrives."
        : "The holiday offer has ended. A standard room is $400; call us to plan your next paint job.";
      if (original) original.hidden = !active;
    }
    document.querySelectorAll(".pkg-original-price").forEach((node) => { node.hidden = !active; });
    document.querySelectorAll(".pkg-sale-price").forEach((node) => { node.hidden = !active; });
    document.querySelectorAll(".pkg-regular-price").forEach((node) => { node.hidden = active; });
    const mobile = document.getElementById("mobilePromoPrice");
    if (mobile) mobile.textContent = active ? "$300/Room • Christmas Special" : "$400/Room • Same-Day";
    const pricingKicker = document.getElementById("pricingKicker");
    if (pricingKicker) pricingKicker.textContent = active ? "Christmas Special · 25% off every job" : "Simple, straightforward room pricing";
    const pricingHeadline = document.getElementById("pricingHeadline");
    if (pricingHeadline) pricingHeadline.textContent = active
      ? "One clear package: $400, now $300 per standard room"
      : "One clear package: $400 per standard room";
    document.querySelectorAll("#packagesGrid .pkg-tag").forEach((node) => {
      node.textContent = active ? "Christmas Special" : "Standard Room";
    });
    const firstFaq = document.querySelector("#faqStack .faq-card");
    if (firstFaq) {
      const question = firstFaq.querySelector(".faq-trigger span");
      const answer = firstFaq.querySelector(".faq-panel p");
      if (question) question.textContent = active ? "What is included in the $300 Christmas price?" : "What is included in the $400/room package?";
      if (answer) answer.textContent = active
        ? "The Christmas Special takes 25% off the regular $400 price: $300 for two coats of interior wall paint on a standard room, light prep, and floor protection. Book by December 23, 2026; the offer ends at midnight starting December 24, 2026 (Eastern Time)."
        : "It includes two coats of interior wall paint on a standard room, light prep, and floor protection. We will confirm the room details before work begins.";
    }
    if (typeof root.refreshChristmasSeo !== "function") {
      const description = document.querySelector('meta[name="description"]');
      if (description) {
        if (!description.dataset.christmasBase) description.dataset.christmasBase = description.content;
        description.content = active
          ? description.dataset.christmasBase
          : "WeLight Paints offers straightforward interior painting and callback requests for Ontario homeowners. The Christmas Special has ended; a standard room is $400.";
      }
      const priceMeta = document.querySelector('meta[property="product:price:amount"]');
      if (priceMeta) priceMeta.content = active ? "300" : "400";
      const schemaNode = document.getElementById("christmasOfferSchema");
      if (schemaNode) {
        const offer = {
          "@context": "https://schema.org",
          "@type": "Offer",
          "name": active ? "Christmas Special — 25% off every job" : "Standard Room Wall Painting",
          "price": active ? "300" : "400",
          "priceCurrency": "CAD",
          ...(active ? { "validThrough": END_DATE } : {})
        };
        schemaNode.textContent = JSON.stringify(offer);
      }
    }
    const terms = (root.WELIGHT_CONTENT?.policies || {}).terms;
    if (terms) {
      terms.title = active ? "Terms of Service & Christmas Special" : "Terms of Service";
      terms.html = active
        ? "<p>The Christmas Special is 25% off every painting job booked by December 23, 2026. The standard room price is reduced from $400 to $300 for two coats of interior wall paint with light prep and floor protection. The offer ends at 12:00 a.m. Eastern Time (America/Toronto) on December 24, 2026.</p><ul><li>Bigger rooms may have slight price changes. Room details and any adjustment will be confirmed with you before work begins.</li><li>After the offer ends, the regular standard room price is $400.</li></ul>"
        : "<p>The regular $400/room price covers two coats of interior wall paint on a standard room with light prep and floor protection.</p><ul><li>Bigger rooms may have slight price changes. Room details and any adjustment will be confirmed with you before work begins.</li></ul>";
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
