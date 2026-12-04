(function () {
  const siteScriptUrl = document.currentScript && document.currentScript.src;
  const header = document.querySelector("[data-shared-site]");
  if (!header) return;
  const cfg = window.WELIGHT_CONTENT || {};
  const brand = cfg.brand || {};
  const locationSelect = document.getElementById("locationSelect");
  const cities = (cfg.seo && cfg.seo.cities) || [];
  if (locationSelect) {
    locationSelect.replaceChildren(new Option("Select Area", ""));
    cities.forEach((city) => locationSelect.add(new Option(city, city)));
    locationSelect.addEventListener("change", () => {
      const city = cities.find((item) => item === locationSelect.value);
      if (!city) return;
      const slug = city.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
       const homeUrl = siteScriptUrl ? new URL("../index.html", siteScriptUrl).href : new URL("../index.html", window.location.href).href;
       window.location.href = `${homeUrl}#/locations/${encodeURIComponent(slug)}`;
    });
  }
  document.querySelectorAll("[data-brand-name]").forEach((node) => { node.textContent = brand.name || "WeLight Paints"; });
  document.querySelectorAll("[data-phone]").forEach((node) => {
    node.textContent = brand.phone || "";
    const digits = (brand.phone || "").replace(/\D/g, "");
    node.href = `tel:+${digits.length === 10 ? "1" : ""}${digits}`;
  });
  document.querySelectorAll("[data-email]").forEach((node) => { node.textContent = brand.email || ""; node.href = `mailto:${brand.email || ""}`; });
  document.querySelectorAll("[data-address]").forEach((node) => { node.textContent = brand.address || ""; });
  document.querySelectorAll("[data-hours]").forEach((node) => { node.textContent = brand.hours || ""; });
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
  const active = header.dataset.activePage;
  document.querySelectorAll(".primary-nav a, .mobile-navigation a").forEach((link) => {
    if (link.dataset.page === active) link.setAttribute("aria-current", "page");
  });
})();
