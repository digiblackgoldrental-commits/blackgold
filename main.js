(() => {
  'use strict';

  const cfg = window.BLACKGOLD_CONFIG;
  if (!cfg) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  const esc = (str) =>
    String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const todayIso = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const buildWhatsAppUrl = (message) =>
    `https://wa.me/${cfg.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const generalWhatsAppMsg = () =>
    'Hello BlackGold Rent A Car, I would like to enquire about renting a self-drive car in Hyderabad. Please share availability and pricing.';

  const vehicleWhatsAppMsg = (vehicleName, pickupDate, returnDate) => {
    const pDate = pickupDate || '[PICKUP DATE]';
    const rDate = returnDate || '[RETURN DATE]';
    return `Hello BlackGold Rent A Car, I am interested in booking ${vehicleName} from ${pDate} to ${rDate}. Please share availability and booking details.`;
  };

  /* --------------------------------------------------------------------------
     1. Shared Icons (Minimal luxury gold SVG strokes — zero emojis)
     -------------------------------------------------------------------------- */
  const ICONS = {
    whatsapp:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8Z"/><path d="M9.4 8.9c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c.5.9 1.3 1.7 2.2 2.2l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .2 0 .4-.4.6-.4.2-1.4.5-2.8-.1-1.6-.7-3.4-2.5-4.1-4.1-.6-1.4-.3-2.4-.1-2.8Z"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9Z"/></svg>',
    home:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z"/></svg>',
    car:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 13l2-5.5A2 2 0 0 1 6.9 6h10.2A2 2 0 0 1 19 7.5L21 13v6h-2v-2H5v2H3v-6Z"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/></svg>',
    calendar:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="17"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
    menu:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    instagram:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v5h4v-5h3l1-4h-4V8a1 1 0 0 1 1-1Z"/></svg>',
  };

  /* --------------------------------------------------------------------------
     2. Inject Global Header, Mobile Drawer, Bottom Bar, Floating WA, Footer, Modals
     -------------------------------------------------------------------------- */
  const currentPage = document.body.dataset.page || 'home';

  const navItems = [
    { id: 'home', label: 'HOME', href: 'index.html' },
    { id: 'cars', label: 'CARS', href: 'cars.html' },
    { id: 'about', label: 'ABOUT', href: 'about.html' },
    { id: 'services', label: 'SERVICES', href: 'services.html' },
  ];

  function renderGlobalChrome() {
    const logoSrc = cfg.brand.logo || 'assets/brand/blackgold-logo.webp';
    const phoneLinksHtml = `<a href="${esc(cfg.contact.phoneHref)}">${esc(
      cfg.contact.phonePrimary || cfg.contact.phoneDisplay
    )}</a>${
      cfg.contact.phoneSecondary
        ? `<span class="phone-sep" aria-hidden="true">|</span><a href="${esc(cfg.contact.phoneSecondaryHref)}">${esc(
            cfg.contact.phoneSecondary
          )}</a>`
        : ''
    }`;

    const headerHost = document.getElementById('site-header-host');
    if (headerHost) {
      const isHome = currentPage === 'home';
      headerHost.innerHTML = `
        <a class="skip-link" href="#main-content">Skip to main content</a>
        <header class="site-header${isHome ? ' site-header--transparent' : ''}" id="site-header">
          <div class="container header-inner">
            <a href="index.html" class="brand-logo" aria-label="BlackGold Rent A Car Home">
              <img src="${esc(logoSrc)}" alt="BlackGold Rent A Car" class="brand-logo-img" width="800" height="369" decoding="async" />
            </a>

            <nav class="desktop-nav" aria-label="Main navigation">
              <ul class="nav-list">
                ${navItems
                  .map(
                    (n) =>
                      `<li><a href="${n.href}" class="nav-link${
                        currentPage === n.id ? ' is-active' : ''
                      }"${currentPage === n.id ? ' aria-current="page"' : ''}>${n.label}</a></li>`
                  )
                  .join('')}
              </ul>
            </nav>

            <div class="header-actions">
              <a href="${buildWhatsAppUrl(
                generalWhatsAppMsg()
              )}" class="icon-btn" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp BlackGold Rent A Car">
                ${ICONS.whatsapp}
              </a>
              <button type="button" class="btn btn--gold btn--sm" data-open-booking>BOOK NOW</button>
            </div>

            <button type="button" class="hamburger-btn" id="mobile-menu-toggle" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open menu">
              ${ICONS.menu}
            </button>
          </div>
        </header>

        <div class="mobile-drawer" id="mobile-drawer" hidden>
          <nav class="mobile-drawer-nav" aria-label="Mobile navigation">
            ${navItems
              .map(
                (n) =>
                  `<a href="${n.href}" class="mobile-drawer-link${
                    currentPage === n.id ? ' is-active' : ''
                  }">${n.label}<span class="mono text-gold">→</span></a>`
              )
              .join('')}
          </nav>
          <div class="mobile-drawer-actions">
            <button type="button" class="btn btn--gold" data-open-booking>BOOK NOW</button>
            <a href="${buildWhatsAppUrl(
              generalWhatsAppMsg()
            )}" class="btn btn--outline" target="_blank" rel="noopener noreferrer">WHATSAPP ${esc(cfg.contact.whatsappDisplay)}</a>
            <a href="${esc(cfg.contact.phoneHref)}" class="btn btn--ghost">CALL ${esc(cfg.contact.phonePrimary || cfg.contact.phoneDisplay)}</a>
            ${
              cfg.contact.phoneSecondary
                ? `<a href="${esc(cfg.contact.phoneSecondaryHref)}" class="btn btn--ghost">TOLL-FREE ${esc(
                    cfg.contact.phoneSecondary
                  )}</a>`
                : ''
            }
          </div>
        </div>
      `;
    }

    const footerHost = document.getElementById('site-footer-host');
    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a href="index.html" class="brand-logo" aria-label="BlackGold Rent A Car">
                  <img src="${esc(logoSrc)}" alt="BlackGold Rent A Car" class="brand-logo-img" width="800" height="369" loading="lazy" decoding="async" />
                </a>
                <p class="footer-desc">${esc(cfg.brand.footerTagline)}</p>
                <p class="mono text-gold" style="margin-top:18px;">${esc(cfg.brand.motto)}</p>
                <div class="footer-social" aria-label="Social media">
                  <a href="${esc(
                    (cfg.social && cfg.social.instagram) || 'https://www.instagram.com/'
                  )}" class="social-icon-link" target="_blank" rel="noopener noreferrer" aria-label="Follow BlackGold Rent A Car on Instagram">
                    ${ICONS.instagram}
                  </a>
                  <a href="${esc(
                    (cfg.social && cfg.social.facebook) || 'https://www.facebook.com/'
                  )}" class="social-icon-link" target="_blank" rel="noopener noreferrer" aria-label="Follow BlackGold Rent A Car on Facebook">
                    ${ICONS.facebook}
                  </a>
                </div>
              </div>

              <div>
                <h2 class="footer-heading">NAVIGATION</h2>
                <ul class="footer-links">
                  ${navItems.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}
                </ul>
              </div>

              <div>
                <h2 class="footer-heading">CONTACT & HOURS</h2>
                <ul class="footer-contact-list">
                  <li><strong>PHONE</strong><span>${phoneLinksHtml}</span></li>
                  <li><strong>WHATSAPP</strong><a href="${buildWhatsAppUrl(
                    generalWhatsAppMsg()
                  )}" target="_blank" rel="noopener noreferrer">${esc(cfg.contact.whatsappDisplay)}</a></li>
                  <li><strong>EMAIL</strong><a href="${esc(cfg.contact.emailHref)}">${esc(cfg.contact.email)}</a></li>
                  <li><strong>ADDRESS</strong><span>${esc(cfg.contact.address)}</span></li>
                  <li><strong>WORKING HOURS</strong><span>${esc(cfg.contact.workingHours)}</span></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <span>${esc(cfg.brand.copyright)}</span>
              <div class="footer-legal">
                <button type="button" class="footer-link-btn" data-open-legal="privacy">Privacy Policy</button>
                <span aria-hidden="true">|</span>
                <button type="button" class="footer-link-btn" data-open-legal="terms">Booking Terms</button>
              </div>
            </div>
          </div>
        </footer>

        <a href="${buildWhatsAppUrl(
          generalWhatsAppMsg()
        )}" class="floating-whatsapp" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp with BlackGold Rent A Car">
          ${ICONS.whatsapp}
          <span>WHATSAPP</span>
        </a>

        <nav class="mobile-bottom-bar" aria-label="Quick mobile actions">
          <a href="index.html" class="mobile-bar-item">${ICONS.home}<span>HOME</span></a>
          <a href="cars.html" class="mobile-bar-item">${ICONS.car}<span>CARS</span></a>
          <button type="button" class="mobile-bar-item mobile-bar-item--book" data-open-booking>${ICONS.calendar}<span>BOOK</span></button>
          <a href="${buildWhatsAppUrl(
            generalWhatsAppMsg()
          )}" class="mobile-bar-item" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}<span>WHATSAPP</span></a>
          <a href="${esc(cfg.contact.phoneHref)}" class="mobile-bar-item">${ICONS.phone}<span>CALL</span></a>
        </nav>

        <!-- Booking Enquiry Modal -->
        <div class="modal-overlay" id="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title" hidden>
          <div class="modal-panel">
            <div class="modal-head">
              <div>
                <p class="eyebrow">BOOKING ENQUIRY</p>
                <h2 class="display-h2" id="booking-modal-title">SEND BOOKING REQUEST</h2>
              </div>
              <button type="button" class="modal-close" data-close-modal aria-label="Close booking enquiry">CLOSE</button>
            </div>

            <form id="booking-enquiry-form" novalidate>
              <div class="modal-form-grid">
                <div class="field">
                  <label for="bk-name">FULL NAME *</label>
                  <input type="text" id="bk-name" name="fullName" autocomplete="name" placeholder="Enter your full name" required />
                </div>
                <div class="field">
                  <label for="bk-phone">MOBILE NUMBER (10 DIGITS) *</label>
                  <input type="tel" id="bk-phone" name="mobile" inputmode="numeric" maxlength="15" placeholder="10-digit mobile number" required />
                </div>
                <div class="field">
                  <label for="bk-area">PICKUP AREA *</label>
                  <select id="bk-area" name="pickupArea" required>
                    ${cfg.pickupAreas.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="bk-vehicle">PREFERRED VEHICLE *</label>
                  <select id="bk-vehicle" name="vehicle" required>
                    <option value="">Select a vehicle</option>
                    ${cfg.vehicles
                      .map((v) => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.category.toUpperCase())})</option>`)
                      .join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="bk-pickup-date">PICKUP DATE *</label>
                  <input type="date" id="bk-pickup-date" name="pickupDate" required />
                </div>
                <div class="field">
                  <label for="bk-pickup-time">PICKUP TIME *</label>
                  <input type="time" id="bk-pickup-time" name="pickupTime" value="10:00" required />
                </div>
                <div class="field">
                  <label for="bk-return-date">RETURN DATE *</label>
                  <input type="date" id="bk-return-date" name="returnDate" required />
                </div>
                <div class="field">
                  <label for="bk-return-time">RETURN TIME *</label>
                  <input type="time" id="bk-return-time" name="returnTime" value="10:00" required />
                </div>
                <div class="field field--full">
                  <label for="bk-message">ADDITIONAL MESSAGE (OPTIONAL)</label>
                  <textarea id="bk-message" name="message" placeholder="Outstation destination, child seat, transmission preference, or monthly plan enquiry"></textarea>
                </div>
              </div>

              <p class="text-muted" style="font-size:12px;margin:14px 0 0;">
                Note: This submits a booking enquiry only. Driving licence and government ID verification are requested securely only at booking confirmation.
              </p>
              <p class="form-msg form-msg--error" id="bk-error" role="alert" style="margin-top:12px;" hidden></p>

              <div class="btn-group" style="margin-top:22px;">
                <button type="submit" class="btn btn--gold">SEND BOOKING REQUEST</button>
                <a href="${esc(cfg.contact.phoneHref)}" class="btn btn--ghost">CALL INSTEAD</a>
              </div>
            </form>

            <div class="booking-confirm-box" id="bk-success" hidden>
              <p class="eyebrow">ENQUIRY PREPARED</p>
              <h3 class="display-h3" style="margin-bottom:10px;">Thank you. We will reply on WhatsApp soon.</h3>
              <p class="text-muted" id="bk-success-detail" style="margin:0 0 20px;font-size:14px;"></p>
              <div class="btn-group">
                <a id="bk-wa-dispatch" class="btn btn--gold" target="_blank" rel="noopener noreferrer">OPEN WHATSAPP ENQUIRY</a>
                <button type="button" class="btn btn--ghost" id="bk-reset-btn">EDIT ENQUIRY</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Vehicle Details Modal -->
        <div class="modal-overlay" id="vehicle-modal" role="dialog" aria-modal="true" aria-labelledby="vm-title" hidden>
          <div class="modal-panel">
            <div class="modal-head">
              <div>
                <p class="eyebrow" id="vm-cat">VEHICLE DETAILS</p>
                <h2 class="display-h2" id="vm-title">VEHICLE</h2>
              </div>
              <button type="button" class="modal-close" data-close-modal aria-label="Close vehicle details">CLOSE</button>
            </div>
            <div class="vehicle-detail-layout" id="vm-body"></div>
          </div>
        </div>

        <!-- Legal Modal -->
        <div class="modal-overlay" id="legal-modal" role="dialog" aria-modal="true" aria-labelledby="lm-title" hidden>
          <div class="modal-panel">
            <div class="modal-head">
              <div>
                <p class="eyebrow" id="lm-updated">BLACKGOLD RENT A CAR</p>
                <h2 class="display-h2" id="lm-title">POLICY</h2>
              </div>
              <button type="button" class="modal-close" data-close-modal aria-label="Close legal dialog">CLOSE</button>
            </div>
            <div id="lm-body" style="display:grid;gap:14px;"></div>
          </div>
        </div>

        <div class="bg-cursor" id="bg-cursor" aria-hidden="true"></div>
      `;
    }
  }

  /* --------------------------------------------------------------------------
     3. Header Scroll State, Mobile Menu & Custom Desktop Gold Cursor
     -------------------------------------------------------------------------- */
  function initNavigationAndCursor() {
    const header = document.getElementById('site-header');
    if (header && header.classList.contains('site-header--transparent')) {
      const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
      syncHeader();
      window.addEventListener('scroll', syncHeader, { passive: true });
    }

    const menuBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (menuBtn && drawer) {
      const toggleMenu = (open) => {
        drawer.hidden = !open;
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.innerHTML = open ? ICONS.close : ICONS.menu;
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      };

      menuBtn.addEventListener('click', () => toggleMenu(drawer.hidden));
      drawer.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) toggleMenu(false);
      });
    }

    // Subtle desktop gold cursor
    const cursor = document.getElementById('bg-cursor');
    if (cursor && isFinePointer && !prefersReducedMotion) {
      let tx = -80,
        ty = -80,
        cx = -80,
        cy = -80;
      window.addEventListener(
        'mousemove',
        (e) => {
          tx = e.clientX;
          ty = e.clientY;
          cursor.classList.add('is-visible');
          cursor.classList.toggle('is-active', Boolean(e.target.closest('a, button, select, input')));
        },
        { passive: true }
      );
      document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
      const tick = () => {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* --------------------------------------------------------------------------
     4. Shared Vehicle Card Builder & Vehicle Detail Modal
     -------------------------------------------------------------------------- */
  function getAvailabilityBadgeHtml(v) {
    if (!cfg.features.liveAvailabilityConnected || v.availabilityStatus === 'confirm') {
      return '<span class="car-badge">CONFIRM AVAILABILITY</span>';
    }
    if (v.availabilityStatus === 'available') {
      return '<span class="car-badge car-badge--available">AVAILABLE TODAY</span>';
    }
    if (v.availabilityStatus === 'few-left') {
      return '<span class="car-badge car-badge--few-left">FEW LEFT</span>';
    }
    const nextDate = v.nextAvailableDate || '[DATE]';
    return `<span class="car-badge car-badge--booked">NEXT AVAILABLE: ${esc(nextDate)}</span>`;
  }

  function renderVehicleCard(v, options = {}) {
    const compact = Boolean(options.compact);
    const pickupDate = options.pickupDate || '';
    const returnDate = options.returnDate || '';
    const waUrl = buildWhatsAppUrl(vehicleWhatsAppMsg(v.name, pickupDate, returnDate));
    const isBooked = cfg.features.liveAvailabilityConnected && v.availabilityStatus === 'booked';

    return `
      <article class="car-card reveal" data-vehicle-id="${esc(v.id)}">
        <div class="car-media">
          <button type="button" class="car-media-btn" data-open-vehicle="${esc(v.id)}" aria-label="View details for ${esc(v.name)}">
            <img src="${esc(v.image)}" alt="${esc(v.alt)}" width="1200" height="800" loading="lazy" decoding="async" />
          </button>
          ${getAvailabilityBadgeHtml(v)}
        </div>

        <div class="car-body">
          <div class="car-head">
            <div>
              <p class="mono car-cat">${esc(v.category.toUpperCase())}</p>
              <h3 class="car-name">
                <button type="button" class="car-name-btn" data-open-vehicle="${esc(v.id)}">${esc(v.name)}</button>
              </h3>
            </div>
            <div class="car-price-box">
              <span class="car-price">${esc(v.dailyPrice)}</span>
              <span class="car-price-unit">PER DAY</span>
            </div>
          </div>

          <div class="car-specs">
            <div class="car-spec"><span class="car-spec-k">SEATS</span><span class="car-spec-v">${esc(v.seats)} Seats</span></div>
            <div class="car-spec"><span class="car-spec-k">FUEL</span><span class="car-spec-v">${esc(v.fuel)}</span></div>
            <div class="car-spec"><span class="car-spec-k">TRANSMISSION</span><span class="car-spec-v">${esc(v.transmission)}</span></div>
            <div class="car-spec"><span class="car-spec-k">DAILY LIMIT</span><span class="car-spec-v">${esc(v.kmLimit)}</span></div>
            ${
              compact
                ? ''
                : `<div class="car-spec"><span class="car-spec-k">DEPOSIT</span><span class="car-spec-v">${esc(v.deposit)}</span></div>
                   <div class="car-spec"><span class="car-spec-k">FUEL POLICY</span><span class="car-spec-v">Excluded</span></div>`
            }
          </div>

          ${
            compact
              ? ''
              : `<div class="car-rates-row">
                   <div class="car-rate-item"><span class="car-rate-k">DAILY</span><span class="car-rate-v">${esc(v.dailyPrice)}</span></div>
                   <div class="car-rate-item"><span class="car-rate-k">WEEKLY</span><span class="car-rate-v">${esc(v.weeklyPrice)}</span></div>
                   <div class="car-rate-item"><span class="car-rate-k">MONTHLY</span><span class="car-rate-v">${esc(v.monthlyPrice)}</span></div>
                 </div>
                 <p class="car-desc-excerpt">${esc(v.description)}</p>`
          }

          ${
            isBooked
              ? `<p class="car-booked-note">Booked until ${esc(
                  v.nextAvailableDate || '[DATE]'
                )}. Contact us to check the next available date.</p>`
              : ''
          }

          <div class="car-actions">
            <button type="button" class="btn btn--gold btn--sm" data-open-booking="${esc(v.name)}">BOOK NOW</button>
            <a href="${waUrl}" class="btn btn--outline btn--sm" target="_blank" rel="noopener noreferrer">${
              compact ? 'WHATSAPP' : 'WHATSAPP ENQUIRY'
            }</a>
            <button type="button" class="car-detail-link" data-open-vehicle="${esc(v.id)}">VIEW FULL DETAILS & SPECS →</button>
          </div>
        </div>
      </article>
    `;
  }

  function openVehicleModal(vehicleId) {
    const v = cfg.vehicles.find((item) => item.id === vehicleId);
    if (!v) return;
    const modal = document.getElementById('vehicle-modal');
    document.getElementById('vm-cat').textContent = `${v.category.toUpperCase()} COLLECTION`;
    document.getElementById('vm-title').textContent = v.name;

    const pickupVal = document.getElementById('qb-pickup-date')?.value || '';
    const returnVal = document.getElementById('qb-return-date')?.value || '';
    const waUrl = buildWhatsAppUrl(vehicleWhatsAppMsg(v.name, pickupVal, returnVal));

    document.getElementById('vm-body').innerHTML = `
      <img class="vehicle-detail-img" src="${esc(v.image)}" alt="${esc(v.alt)}" width="1200" height="800" />
      <p style="margin:0;color:var(--text);font-size:15px;line-height:1.7;">${esc(v.description)}</p>

      <div class="car-specs">
        <div class="car-spec"><span class="car-spec-k">SEATING CAPACITY</span><span class="car-spec-v">${esc(v.seats)} Seats</span></div>
        <div class="car-spec"><span class="car-spec-k">FUEL TYPE</span><span class="car-spec-v">${esc(v.fuel)}</span></div>
        <div class="car-spec"><span class="car-spec-k">TRANSMISSION</span><span class="car-spec-v">${esc(v.transmission)}</span></div>
        <div class="car-spec"><span class="car-spec-k">DAILY KILOMETRE LIMIT</span><span class="car-spec-v">${esc(v.kmLimit)}</span></div>
        <div class="car-spec"><span class="car-spec-k">SECURITY DEPOSIT</span><span class="car-spec-v">${esc(v.deposit)}</span></div>
        <div class="car-spec"><span class="car-spec-k">FUEL CONDITIONS</span><span class="car-spec-v">${esc(v.fuelPolicy)}</span></div>
        <div class="car-spec"><span class="car-spec-k">EXTRA KILOMETRES</span><span class="car-spec-v">${esc(cfg.policies.extraKmCharge)}</span></div>
        <div class="car-spec"><span class="car-spec-k">LATE RETURN</span><span class="car-spec-v">${esc(cfg.policies.lateReturnCharge)}</span></div>
      </div>

      <div class="car-rates-row">
        <div class="car-rate-item"><span class="car-rate-k">DAILY RENTAL</span><span class="car-rate-v">${esc(v.dailyPrice)}</span></div>
        <div class="car-rate-item"><span class="car-rate-k">WEEKLY RENTAL</span><span class="car-rate-v">${esc(v.weeklyPrice)}</span></div>
        <div class="car-rate-item"><span class="car-rate-k">MONTHLY RENTAL</span><span class="car-rate-v">${esc(v.monthlyPrice)}</span></div>
      </div>

      <div class="btn-group">
        <button type="button" class="btn btn--gold" data-open-booking="${esc(v.name)}">BOOK NOW</button>
        <a href="${waUrl}" class="btn btn--outline" target="_blank" rel="noopener noreferrer">WHATSAPP ENQUIRY</a>
        <a href="${esc(cfg.contact.phoneHref)}" class="btn btn--ghost">CALL US</a>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('[data-close-modal]')?.focus();
  }

  /* --------------------------------------------------------------------------
     5. Global Modals (Booking Enquiry Validation + Legal)
     -------------------------------------------------------------------------- */
  function openBookingModal(prefill = {}) {
    closeAllModals();
    const modal = document.getElementById('booking-modal');
    const form = document.getElementById('booking-enquiry-form');
    const success = document.getElementById('bk-success');
    const errorEl = document.getElementById('bk-error');

    form.hidden = false;
    success.hidden = true;
    errorEl.hidden = true;

    const minDate = todayIso();
    const pInput = document.getElementById('bk-pickup-date');
    const rInput = document.getElementById('bk-return-date');
    pInput.min = minDate;
    if (!pInput.value) pInput.value = prefill.pickupDate || minDate;

    const nextDay = new Date(new Date(pInput.value).getTime() + 86400000).toISOString().split('T')[0];
    rInput.min = pInput.value;
    if (!rInput.value || rInput.value <= pInput.value) rInput.value = prefill.returnDate || nextDay;

    if (prefill.pickupArea) document.getElementById('bk-area').value = prefill.pickupArea;
    if (prefill.pickupTime) document.getElementById('bk-pickup-time').value = prefill.pickupTime;
    if (prefill.returnTime) document.getElementById('bk-return-time').value = prefill.returnTime;
    if (prefill.vehicle) document.getElementById('bk-vehicle').value = prefill.vehicle;
    if (prefill.message) document.getElementById('bk-message').value = prefill.message;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('bk-name').focus();
  }

  function openLegalModal(key) {
    const content = cfg.legal[key];
    if (!content) return;
    closeAllModals();
    const modal = document.getElementById('legal-modal');
    document.getElementById('lm-updated').textContent = content.updated;
    document.getElementById('lm-title').textContent = content.title;
    document.getElementById('lm-body').innerHTML = content.paragraphs
      .map((p) => `<p style="margin:0;color:var(--muted);font-size:15px;">${esc(p)}</p>`)
      .join('');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('[data-close-modal]')?.focus();
  }

  function closeAllModals() {
    ['booking-modal', 'vehicle-modal', 'legal-modal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
    document.body.style.overflow = '';
  }

  function initModalsAndDelegation() {
    document.addEventListener('click', (e) => {
      const bookTrigger = e.target.closest('[data-open-booking]');
      if (bookTrigger) {
        const vehicleName = bookTrigger.getAttribute('data-open-booking') || '';
        const msg = bookTrigger.getAttribute('data-booking-note') || '';
        openBookingModal({ vehicle: vehicleName, message: msg });
        return;
      }

      const vehicleTrigger = e.target.closest('[data-open-vehicle]');
      if (vehicleTrigger) {
        openVehicleModal(vehicleTrigger.getAttribute('data-open-vehicle'));
        return;
      }

      const legalTrigger = e.target.closest('[data-open-legal]');
      if (legalTrigger) {
        openLegalModal(legalTrigger.getAttribute('data-open-legal'));
        return;
      }

      if (e.target.closest('[data-close-modal]') || e.target.classList.contains('modal-overlay')) {
        closeAllModals();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });

    const form = document.getElementById('booking-enquiry-form');
    if (form) {
      const pInput = document.getElementById('bk-pickup-date');
      const rInput = document.getElementById('bk-return-date');
      pInput.addEventListener('change', () => {
        rInput.min = pInput.value;
        if (rInput.value && rInput.value <= pInput.value) {
          rInput.value = new Date(new Date(pInput.value).getTime() + 86400000).toISOString().split('T')[0];
        }
      });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = document.getElementById('bk-error');
        err.hidden = true;

        const name = document.getElementById('bk-name').value.trim();
        const rawPhone = document.getElementById('bk-phone').value.trim();
        const digits = rawPhone.replace(/\D/g, '');
        const validPhone = digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
        const area = document.getElementById('bk-area').value;
        const vehicle = document.getElementById('bk-vehicle').value;
        const pDate = pInput.value;
        const pTime = document.getElementById('bk-pickup-time').value;
        const rDate = rInput.value;
        const rTime = document.getElementById('bk-return-time').value;
        const note = document.getElementById('bk-message').value.trim();

        if (!name) {
          err.textContent = 'PLEASE ENTER YOUR FULL NAME.';
          err.hidden = false;
          return;
        }
        if (!validPhone) {
          err.textContent = 'PLEASE ENTER A VALID 10-DIGIT MOBILE NUMBER.';
          err.hidden = false;
          return;
        }
        if (!vehicle) {
          err.textContent = 'PLEASE SELECT YOUR PREFERRED VEHICLE.';
          err.hidden = false;
          return;
        }
        if (!pDate || pDate < todayIso()) {
          err.textContent = 'PICKUP DATE CANNOT BE EARLIER THAN TODAY.';
          err.hidden = false;
          return;
        }
        if (!rDate || rDate <= pDate) {
          err.textContent = 'RETURN DATE MUST BE AFTER PICKUP DATE.';
          err.hidden = false;
          return;
        }

        const waText = [
          'Hello BlackGold Rent A Car, here is my booking enquiry:',
          `Name: ${name}`,
          `Mobile: ${rawPhone}`,
          `Preferred Car: ${vehicle}`,
          `Pickup Area: ${area}`,
          `Pickup: ${pDate} at ${pTime}`,
          `Return: ${rDate} at ${rTime}`,
          note ? `Message: ${note}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        const waUrl = buildWhatsAppUrl(waText);

        // If owner configured a backend webhook, submit first before showing success
        if (cfg.features.bookingWebhookUrl) {
          try {
            const resp = await fetch(cfg.features.bookingWebhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, mobile: rawPhone, area, vehicle, pDate, pTime, rDate, rTime, note }),
            });
            if (!resp.ok) throw new Error('Submission failed');
          } catch {
            err.textContent = 'COULD NOT REACH BOOKING SERVER. PLEASE USE WHATSAPP OR CALL DIRECTLY.';
            err.hidden = false;
            return;
          }
        }

        // Persist last enquiry locally & launch WhatsApp enquiry handoff
        try {
          sessionStorage.setItem(
            'blackgold_last_enquiry',
            JSON.stringify({ name, area, vehicle, pDate, rDate, submittedAt: new Date().toISOString() })
          );
        } catch {}

        document.getElementById('bk-wa-dispatch').href = waUrl;
        document.getElementById('bk-success-detail').textContent =
          `Enquiry for ${vehicle} (${pDate} to ${rDate}, ${area}) is ready. Click below to send directly via WhatsApp if the window did not open automatically. Note: Booking is confirmed only after availability and document verification.`;

        form.hidden = true;
        document.getElementById('bk-success').hidden = false;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      });

      document.getElementById('bk-reset-btn').addEventListener('click', () => {
        document.getElementById('bk-success').hidden = true;
        form.hidden = false;
      });
    }
  }

  /* --------------------------------------------------------------------------
     6. HOME PAGE (Hero Slider, Quick Booking, Categories, Featured 6, Long-Term, Reviews, FAQs)
     -------------------------------------------------------------------------- */
  function initHomePage() {
    // 6a. Cinematic Hero Slider
    const slidesEl = document.getElementById('hero-slides');
    const dotsEl = document.getElementById('hero-dots');
    const counterEl = document.getElementById('hero-counter');
    if (slidesEl && dotsEl) {
      slidesEl.innerHTML = cfg.heroSlides
        .map((s, idx) => {
          const ctaHref = s.isCallCta ? cfg.contact.phoneHref : s.ctaHref;
          return `
            <div class="hero-slide${idx === 0 ? ' is-active' : ''}" data-slide="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
              <img class="hero-slide-img" src="${esc(s.image)}" alt="${esc(s.alt)}" width="1920" height="900"${
            idx === 0 ? ' fetchpriority="high"' : ' loading="lazy"'
          } decoding="async" />
              <div class="hero-scrim" aria-hidden="true"></div>
              <div class="hero-content">
                <div class="container">
                  <div class="hero-copy">
                    <p class="hero-eyebrow">${esc(s.eyebrow)}</p>
                    <div class="hero-accent-line" aria-hidden="true"></div>
                    ${
                      idx === 0
                        ? `<h1 class="hero-title">Rent a Car in Hyderabad. Simple and Clear.</h1>`
                        : `<h2 class="hero-title">${esc(s.headline)}</h2>`
                    }
                    <p class="hero-desc">${esc(s.text)}</p>
                    <div class="btn-group">
                      <a href="${esc(ctaHref)}" class="btn btn--gold">${esc(s.ctaLabel)}</a>
                      <button type="button" class="btn btn--outline" data-open-booking>BOOK NOW</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
        })
        .join('');

      dotsEl.innerHTML = cfg.heroSlides
        .map(
          (s, idx) =>
            `<button type="button" class="hero-dot${idx === 0 ? ' is-active' : ''}" data-slide-to="${idx}" aria-label="Go to slide ${
              idx + 1
            }: ${esc(s.headline)}"></button>`
        )
        .join('');

      const slideEls = Array.from(slidesEl.querySelectorAll('.hero-slide'));
      const dotEls = Array.from(dotsEl.querySelectorAll('.hero-dot'));
      const sliderWrap = document.getElementById('hero-slider');
      let current = 0;
      let timer = null;

      const goTo = (nextIdx) => {
        const target = (nextIdx + slideEls.length) % slideEls.length;
        slideEls[current].classList.remove('is-active');
        slideEls[current].setAttribute('aria-hidden', 'true');
        dotEls[current].classList.remove('is-active');

        current = target;
        slideEls[current].classList.add('is-active');
        slideEls[current].setAttribute('aria-hidden', 'false');
        dotEls[current].classList.add('is-active');

        if (counterEl) {
          counterEl.innerHTML = `<span>${String(current + 1).padStart(2, '0')}</span> / ${String(
            slideEls.length
          ).padStart(2, '0')}`;
        }
      };

      const startAuto = () => {
        if (prefersReducedMotion) return;
        stopAuto();
        timer = setInterval(() => goTo(current + 1), 5000);
      };
      const stopAuto = () => {
        if (timer) clearInterval(timer);
      };

      document.getElementById('hero-prev')?.addEventListener('click', () => {
        goTo(current - 1);
        startAuto();
      });
      document.getElementById('hero-next')?.addEventListener('click', () => {
        goTo(current + 1);
        startAuto();
      });
      dotsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-slide-to]');
        if (!btn) return;
        goTo(Number(btn.dataset.slideTo));
        startAuto();
      });

      sliderWrap.addEventListener('mouseenter', stopAuto);
      sliderWrap.addEventListener('mouseleave', startAuto);

      let touchStartX = 0;
      sliderWrap.addEventListener(
        'touchstart',
        (e) => {
          stopAuto();
          touchStartX = e.changedTouches[0].clientX;
        },
        { passive: true }
      );
      sliderWrap.addEventListener(
        'touchend',
        (e) => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 45) goTo(dx < 0 ? current + 1 : current - 1);
          startAuto();
        },
        { passive: true }
      );

      sliderWrap.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') goTo(current - 1);
        if (e.key === 'ArrowRight') goTo(current + 1);
      });

      startAuto();
    }

    // 6b. Quick Booking Search Form
    const qbForm = document.getElementById('quick-booking-form');
    if (qbForm) {
      const areaSel = document.getElementById('qb-area');
      areaSel.innerHTML = cfg.pickupAreas.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('');

      const pDate = document.getElementById('qb-pickup-date');
      const rDate = document.getElementById('qb-return-date');
      const minD = todayIso();
      pDate.min = minD;
      pDate.value = minD;
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      rDate.min = minD;
      rDate.value = tomorrow;

      pDate.addEventListener('change', () => {
        rDate.min = pDate.value;
        if (rDate.value <= pDate.value) {
          rDate.value = new Date(new Date(pDate.value).getTime() + 86400000).toISOString().split('T')[0];
        }
      });

      qbForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const err = document.getElementById('qb-error');
        err.hidden = true;
        const area = areaSel.value;
        const pd = pDate.value;
        const pt = document.getElementById('qb-pickup-time').value;
        const rd = rDate.value;
        const rt = document.getElementById('qb-return-time').value;
        const cat = document.getElementById('qb-category').value;

        if (!pd || pd < todayIso()) {
          err.textContent = 'PICKUP DATE CANNOT BE EARLIER THAN TODAY.';
          err.hidden = false;
          return;
        }
        if (!rd || rd <= pd) {
          err.textContent = 'RETURN DATE MUST BE AFTER PICKUP DATE.';
          err.hidden = false;
          return;
        }

        if (cfg.features.liveAvailabilityConnected) {
          window.location.href = `cars.html?category=${encodeURIComponent(cat)}&pickup=${encodeURIComponent(
            pd
          )}&return=${encodeURIComponent(rd)}#category-${encodeURIComponent(cat)}`;
          return;
        }

        // Availability data not connected: create pre-filled WhatsApp enquiry + option to view matching category
        const msg = `Hello BlackGold Rent A Car, I would like to check available ${cat.toUpperCase()} cars.\nPickup Area: ${area}\nPickup: ${pd} at ${pt}\nReturn: ${rd} at ${rt}\nPlease share available models and pricing.`;
        const waUrl = buildWhatsAppUrl(msg);
        const resultBox = document.getElementById('qb-result');
        resultBox.hidden = false;
        resultBox.innerHTML = `
          <div class="google-fallback-card" style="margin-top:20px;padding:20px 24px;">
            <div>
              <p class="mono text-gold" style="margin:0 0 6px;">ENQUIRY READY FOR ${esc(cat.toUpperCase())} CATEGORY</p>
              <p style="margin:0;color:var(--text);font-size:14px;">${esc(area)} · ${esc(pd)} (${esc(pt)}) to ${esc(
          rd
        )} (${esc(rt)})</p>
            </div>
            <div class="btn-group">
              <a href="${waUrl}" class="btn btn--gold btn--sm" target="_blank" rel="noopener noreferrer">SEND ON WHATSAPP</a>
              <a href="cars.html#category-${esc(cat)}" class="btn btn--outline btn--sm">VIEW ${esc(cat.toUpperCase())} CARS</a>
            </div>
          </div>
        `;
      });
    }

    // 6c. Category Tiles
    const catGrid = document.getElementById('home-categories-grid');
    if (catGrid) {
      catGrid.innerHTML = cfg.categories
        .map(
          (c) => `
          <a href="cars.html#category-${esc(c.id)}" class="category-tile reveal">
            <img class="category-tile-img" src="${esc(c.image)}" alt="${esc(c.alt)}" width="1200" height="800" loading="lazy" decoding="async" />
            <div class="category-tile-veil" aria-hidden="true"></div>
            <div class="category-tile-body">
              <p class="mono category-tile-num">${esc(c.num)} — CATEGORY</p>
              <h3 class="category-tile-name">${esc(c.label)}</h3>
              <p class="category-tile-desc">${esc(c.summary)}</p>
              <span class="category-tile-cta">EXPLORE COLLECTION →</span>
            </div>
          </a>
        `
        )
        .join('');
    }

    // 6d. Featured 6 Vehicles (Creta, Seltos, Thar, Innova Crysta, Fortuner, Ertiga)
    const featGrid = document.getElementById('home-featured-grid');
    if (featGrid) {
      const featured = cfg.vehicles
        .filter((v) => v.featuredOnHome)
        .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
      featGrid.innerHTML = featured.map((v) => renderVehicleCard(v, { compact: true })).join('');
    }

    // 6e. Long-Term Rental Plans (Section 9 — shown only if discounts offered)
    const ltSection = document.getElementById('long-term-section');
    const ltBody = document.getElementById('long-term-tbody');
    if (ltSection && ltBody) {
      if (!cfg.features.showLongTermPlans) {
        ltSection.hidden = true;
      } else {
        ltBody.innerHTML = cfg.longTermDiscounts
          .map(
            (r) => `
            <tr>
              <td><strong>${esc(r.duration)}</strong></td>
              <td class="rate-val">${esc(r.discount)}</td>
              <td class="text-muted">${esc(r.note)}</td>
            </tr>
          `
          )
          .join('');
      }
    }

    // 6f. Customer Reviews (Genuine only; Google Business Profile fallback when empty)
    const revWrap = document.getElementById('home-reviews-wrap');
    if (revWrap) {
      if (cfg.reviews && cfg.reviews.length > 0) {
        revWrap.innerHTML = `<div class="reviews-grid">${cfg.reviews
          .map(
            (r) => `
            <article class="review-card reveal">
              <p class="mono text-gold" style="margin:0 0 10px;">${esc(r.rating || 'VERIFIED GOOGLE REVIEW')}</p>
              <p style="margin:0 0 18px;color:var(--text);">"${esc(r.text)}"</p>
              <p class="mono text-muted" style="margin:0;">${esc(r.firstName)} · ${esc(r.area)} · ${esc(r.vehicle)}</p>
            </article>
          `
          )
          .join('')}</div>`;
      } else {
        revWrap.innerHTML = `
          <div class="google-fallback-card reveal">
            <div>
              <h3>Read Verified Customer Reviews on Google</h3>
              <p>We publish genuine customer experiences only. Visit our official Google Business Profile to read real reviews from BlackGold Rent A Car customers in Hyderabad.</p>
            </div>
            <a href="${esc(cfg.contact.googleBusinessProfileUrl)}" class="btn btn--gold" target="_blank" rel="noopener noreferrer">VIEW GOOGLE PROFILE →</a>
          </div>
        `;
      }
    }

    // 6g. Home FAQs (11 questions)
    const faqList = document.getElementById('home-faq-list');
    if (faqList) {
      faqList.innerHTML = cfg.homeFaqs
        .map(
          (f, i) => `
          <article class="faq-item reveal">
            <p class="mono text-gold" style="margin:0 0 8px;">FAQ ${String(i + 1).padStart(2, '0')}</p>
            <h3 class="faq-q">${esc(f.q)}</h3>
            <p class="faq-a">${esc(f.a)}</p>
          </article>
        `
        )
        .join('');
    }
  }

  /* --------------------------------------------------------------------------
     7. CARS PAGE (Sticky Category Tabs, Filters, Exact 15 Vehicles, Empty State)
     -------------------------------------------------------------------------- */
  function initCarsPage() {
    const host = document.getElementById('cars-collections-host');
    if (!host) return;

    const tabsWrap = document.getElementById('cars-category-tabs');
    const seatsSel = document.getElementById('filter-seats');
    const fuelSel = document.getElementById('filter-fuel');
    const transSel = document.getElementById('filter-transmission');
    const sortSel = document.getElementById('filter-sort');
    const resetBtn = document.getElementById('filter-reset');

    const params = new URLSearchParams(window.location.search);
    const pickupParam = params.get('pickup') || '';
    const returnParam = params.get('return') || '';

    let activeCategory = 'all';

    function renderCatalogue() {
      const seatFilter = seatsSel.value;
      const fuelFilter = fuelSel.value;
      const transFilter = transSel.value;
      const sortBy = sortSel.value;

      let filtered = cfg.vehicles.filter((v) => {
        if (activeCategory !== 'all' && v.category !== activeCategory) return false;
        if (seatFilter !== 'all') {
          if (seatFilter === '7' && v.seats < 6) return false;
          if (seatFilter === '5' && v.seats !== 5) return false;
          if (seatFilter === '4' && v.seats !== 4) return false;
        }
        if (fuelFilter !== 'all' && !(v.fuelFilter || []).includes(fuelFilter)) return false;
        if (transFilter !== 'all' && !(v.transmissionFilter || []).includes(transFilter)) return false;
        return true;
      });

      if (sortBy === 'price-asc') {
        filtered = [...filtered].sort((a, b) => (a.dailyPriceNum ?? 999999) - (b.dailyPriceNum ?? 999999));
      } else if (sortBy === 'price-desc') {
        filtered = [...filtered].sort((a, b) => (b.dailyPriceNum ?? -1) - (a.dailyPriceNum ?? -1));
      } else if (sortBy === 'seats-desc') {
        filtered = [...filtered].sort((a, b) => b.seats - a.seats);
      }

      if (filtered.length === 0) {
        host.innerHTML = `
          <div class="empty-state">
            <h3>No cars match your selection.</h3>
            <p>Try another category or contact us on WhatsApp and our Hyderabad team will help you find the right vehicle.</p>
            <div class="btn-group btn-group--center">
              <button type="button" class="btn btn--outline" id="empty-reset-btn">SHOW ALL 15 VEHICLES</button>
              <a href="${buildWhatsAppUrl(
                generalWhatsAppMsg()
              )}" class="btn btn--gold" target="_blank" rel="noopener noreferrer">CONTACT ON WHATSAPP</a>
            </div>
          </div>
        `;
        document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
        return;
      }

      const groups = cfg.categories
        .map((cat) => {
          const cars = filtered.filter((v) => v.category === cat.id);
          if (!cars.length) return '';
          return `
            <section class="collection-group" id="category-${esc(cat.id)}" aria-labelledby="heading-${esc(cat.id)}">
              <div class="collection-head">
                <div>
                  <p class="eyebrow">${esc(cat.collectionTitle)}</p>
                  <h2 class="display-h2" id="heading-${esc(cat.id)}">${esc(cat.label)} COLLECTION</h2>
                </div>
                <span class="mono text-muted">${cars.length} ${cars.length === 1 ? 'VEHICLE' : 'VEHICLES'}</span>
              </div>
              <div class="fleet-grid">
                ${cars
                  .map((v) => renderVehicleCard(v, { compact: false, pickupDate: pickupParam, returnDate: returnParam }))
                  .join('')}
              </div>
            </section>
          `;
        })
        .join('');

      host.innerHTML = groups;
      observeReveals();
    }

    function resetFilters() {
      activeCategory = 'all';
      seatsSel.value = 'all';
      fuelSel.value = 'all';
      transSel.value = 'all';
      sortSel.value = 'default';
      tabsWrap.querySelectorAll('.cat-tab').forEach((t) => t.classList.toggle('is-active', t.dataset.cat === 'all'));
      renderCatalogue();
    }

    tabsWrap.addEventListener('click', (e) => {
      const tab = e.target.closest('.cat-tab');
      if (!tab) return;
      const cat = tab.dataset.cat;
      tabsWrap.querySelectorAll('.cat-tab').forEach((t) => t.classList.toggle('is-active', t === tab));

      if (cat === 'all') {
        activeCategory = 'all';
        renderCatalogue();
      } else {
        // Keep all visible and smoothly scroll to that category when no secondary filters are active;
        // or filter directly when secondary filters are active
        const hasFilters = seatsSel.value !== 'all' || fuelSel.value !== 'all' || transSel.value !== 'all';
        if (hasFilters) {
          activeCategory = cat;
          renderCatalogue();
        } else {
          activeCategory = 'all';
          renderCatalogue();
          const sec = document.getElementById(`category-${cat}`);
          if (sec) sec.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });

    [seatsSel, fuelSel, transSel, sortSel].forEach((sel) => sel.addEventListener('change', renderCatalogue));
    resetBtn?.addEventListener('click', resetFilters);

    renderCatalogue();

    // Respect hash anchor on load (e.g. cars.html#category-suv)
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }), 60);
    }
  }

  /* --------------------------------------------------------------------------
     8. ABOUT PAGE (Verified Counters + Contact Details)
     -------------------------------------------------------------------------- */
  function initAboutPage() {
    const statsGrid = document.getElementById('about-stats-grid');
    if (statsGrid) {
      statsGrid.innerHTML = cfg.stats
        .map(
          (s) => `
          <div class="stat-card reveal">
            <p class="stat-num" ${
              s.verified ? `data-count-to="${s.value}" data-count-suffix="${esc(s.suffix || '')}"` : ''
            }>${s.verified ? `0${esc(s.suffix || '')}` : esc(s.display)}</p>
            <p class="stat-label">${esc(s.label)}</p>
          </div>
        `
        )
        .join('');

      const counters = statsGrid.querySelectorAll('[data-count-to]');
      const runCounter = (el) => {
        const target = Number(el.dataset.countTo);
        const suffix = el.dataset.countSuffix || '';
        if (prefersReducedMotion) {
          el.textContent = `${target}${suffix}`;
          return;
        }
        const duration = 1100;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              runCounter(en.target);
              io.unobserve(en.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((c) => io.observe(c));
    }

    // Bind dynamic business info on Find BlackGold section
    const mapFrame = document.getElementById('about-map-iframe');
    if (mapFrame) mapFrame.src = cfg.contact.googleMapsEmbedUrl;
    const mapLink = document.getElementById('about-map-link');
    if (mapLink) mapLink.href = cfg.contact.googleMapsLink;
  }

  /* --------------------------------------------------------------------------
     9. SERVICES PAGE (Optional Service 07 toggle + Services FAQs)
     -------------------------------------------------------------------------- */
  function initServicesPage() {
    const chauffeur = document.getElementById('service-chauffeur');
    if (chauffeur && !cfg.features.offerCarWithDriver) {
      chauffeur.remove();
    }

    const faqList = document.getElementById('services-faq-list');
    if (faqList) {
      faqList.innerHTML = cfg.servicesFaqs
        .map(
          (f, i) => `
          <article class="faq-item reveal">
            <p class="mono text-gold" style="margin:0 0 8px;">FAQ ${String(i + 1).padStart(2, '0')}</p>
            <h3 class="faq-q">${esc(f.q)}</h3>
            <p class="faq-a">${esc(f.a)}</p>
          </article>
        `
        )
        .join('');
    }
  }

  /* --------------------------------------------------------------------------
     10. Dynamic Contact Link Hydrator + Scroll Reveal Observer
     -------------------------------------------------------------------------- */
  function hydrateContactBindings() {
    const phoneLinksHtml = `<a href="${esc(cfg.contact.phoneHref)}">${esc(
      cfg.contact.phonePrimary || cfg.contact.phoneDisplay
    )}</a>${
      cfg.contact.phoneSecondary
        ? `<span class="phone-sep" aria-hidden="true">|</span><a href="${esc(cfg.contact.phoneSecondaryHref)}">${esc(
            cfg.contact.phoneSecondary
          )}</a>`
        : ''
    }`;
    document.querySelectorAll('[data-bind="phone-links"]').forEach((el) => (el.innerHTML = phoneLinksHtml));
    document.querySelectorAll('[data-bind="phone-text"]').forEach((el) => (el.textContent = cfg.contact.phoneDisplay));
    document.querySelectorAll('[data-bind="phone-href"]').forEach((el) => (el.href = cfg.contact.phoneHref));
    document.querySelectorAll('[data-bind="wa-text"]').forEach((el) => (el.textContent = cfg.contact.whatsappDisplay));
    document.querySelectorAll('[data-bind="wa-href"]').forEach((el) => {
      const custom = el.getAttribute('data-wa-message') || generalWhatsAppMsg();
      el.href = buildWhatsAppUrl(custom);
    });
    document.querySelectorAll('[data-bind="email-text"]').forEach((el) => (el.textContent = cfg.contact.email));
    document.querySelectorAll('[data-bind="email-href"]').forEach((el) => (el.href = cfg.contact.emailHref));
    document.querySelectorAll('[data-bind="address-text"]').forEach((el) => (el.textContent = cfg.contact.address));
    document.querySelectorAll('[data-bind="hours-text"]').forEach((el) => (el.textContent = cfg.contact.workingHours));
  }

  function observeReveals() {
    const els = document.querySelectorAll('.reveal:not(.is-visible), .gold-rule:not(.is-visible)');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* --------------------------------------------------------------------------
     11. Boot
     -------------------------------------------------------------------------- */
  renderGlobalChrome();
  initNavigationAndCursor();
  initModalsAndDelegation();

  if (currentPage === 'home') initHomePage();
  if (currentPage === 'cars') initCarsPage();
  if (currentPage === 'about') initAboutPage();
  if (currentPage === 'services') initServicesPage();

  hydrateContactBindings();
  observeReveals();
})();
