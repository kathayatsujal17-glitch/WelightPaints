(() => {
  const toggles = document.querySelectorAll(".service-image-toggle");

  toggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const isActive = toggle.classList.toggle("is-active");
      toggle.setAttribute("aria-pressed", String(isActive));
    });
  });
})();
