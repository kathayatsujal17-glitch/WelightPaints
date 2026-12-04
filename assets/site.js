(function () {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobileNavigation");
  if (toggle && menu) {
    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      menu.hidden = true;
    };
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      menu.hidden = isOpen;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.hidden) {
        closeMenu();
        toggle.focus();
      }
    });
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
  }

  const header = document.querySelector("[data-shared-site]");
  if (!header) return;
  const cfg = window.WELIGHT_CONTENT || {};
  const brand = cfg.brand || {};
  const locationSelect = document.getElementById("locationSelect");
  const cities = (cfg.seo && cfg.seo.cities) || [];
  if (locationSelect) {
    cities.forEach((city) => locationSelect.add(new Option(city, city)));
    locationSelect.addEventListener("change", () => {
      const city = cities.find((item) => item === locationSelect.value);
      if (!city) return;
      const slug = city.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      window.location.href = `index.html#/locations/${encodeURIComponent(slug)}`;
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
