import "./_group.css";

export function Current() {
  return (
    <main className="price-preview-stage">
      <section className="christmas-sale-hero" aria-labelledby="price-preview-title">
        <div className="package-offer-copy">
          <span className="christmas-sale-kicker">
            We serve Homes. Offices. Storefronts. Retails, Renovation Paint Jobs
          </span>
          <h1 className="christmas-sale-title" id="price-preview-title">
            CHRISTMAS SPECIAL: 20% OFF EVERY JOB
          </h1>
          <p className="christmas-sale-message">
            Give the gift of a freshly painted home. Book before Santa arrives.
          </p>
          <div className="christmas-hero-pricing" aria-label="Regularly 500 dollars, now 400 dollars per room">
            <span className="christmas-old-price">$500</span>
            <strong className="christmas-new-price">$400/Room</strong>
            <span className="christmas-price-note">
              per standard room · save $100
            </span>
          </div>
        </div>
        <div className="hero-cta-row">
          <a
            href="#callback-card"
            className="btn btn-cta btn-lg font-black bg-[color:var(--wash)] text-[color:var(--emerald)]"
          >
            Book a Call Today
          </a>
          <a
            href="https://wa.me/12898863271"
            className="btn btn-whatsapp whatsapp-icon-btn font-black text-[color:var(--emerald)] bg-[color:var(--wash)]"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Talk to us directly on WhatsApp (opens in a new tab)"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M20.52 3.48A11.9 11.9 0 0 0 12.05 0C5.47 0 .11 5.35.1 11.94c0 2.1.55 4.16 1.6 5.97L0 24l6.25-1.64a11.94 11.94 0 0 0 5.8 1.48h.01c6.58 0 11.94-5.35 11.94-11.94c0-3.19-1.24-6.18-3.48-8.42ZM12.06 21.8h-.01a9.91 9.91 0 0 1-5.05-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.24c0-5.47 4.46-9.92 9.94-9.92a9.86 9.86 0 0 1 7.02 2.91 9.85 9.85 0 0 1 2.91 7.02c0 5.47-4.46 9.92-9.97 9.85Zm5.44-7.42c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15s-.77.97-.94 1.17c-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.49-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.62-.93-2.22-.24-.58-.49-.5-.68-.51h-.57c-.2 0-.52.07-.79.37s-1.05 1.02-1.05 2.49 1.08 2.89 1.23 3.09c.15.2 2.11 3.22 5.12 4.52.72.31 1.28.5 1.71.64.72.23 1.37.2 1.89.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
            </svg>
            <span className="whatsapp-button-label font-black">Talk to us!</span>
          </a>
        </div>
      </section>
    </main>
  );
}
