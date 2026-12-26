(() => {
  'use strict';

  const rootCfg = window.BLACKGOLD_CONFIG;
  const cfg = rootCfg && rootCfg.motionHome;
  if (!cfg) return;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const padNum = (n, len) => String(n).padStart(len, '0');
  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  const isMobileViewport = () => window.innerWidth < cfg.animations.mobileBreakpointPx;
  const isReducedMotion = () => prefersReducedMotion.matches;

  const todayIso = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const buildWaUrl = (msg) =>
    `https://wa.me/${rootCfg.contact.whatsappNumber}?text=${encodeURIComponent(msg)}`;

  function wrapLinesHtml(lines) {
    return lines
      .map(
        (line, i) =>
          `<span class="line-mask"><span class="line-inner" style="transition-delay:${(i * 0.08).toFixed(2)}s">${esc(
            line
          )}</span></span>`
      )
      .join('');
  }

  /* --------------------------------------------------------------------------
     1. Populate Motion Home DOM
     -------------------------------------------------------------------------- */
  function populateHome() {
    // Nav (with phone icon + 9985699850 directly before CARS)
    const phoneIconSvg =
      '<svg class="nav-phone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9Z"/></svg>';
    const phoneNumber = rootCfg.contact.phonePrimary || '9985699850';
    const phoneHref = rootCfg.contact.phoneHref || 'tel:+919985699850';
    const navPhoneDesktopHtml = `<a href="${esc(phoneHref)}" class="nav-link nav-phone-link mono-type" data-cursor="VIEW" aria-label="Call BlackGold Rent A Car ${esc(phoneNumber)}">${phoneIconSvg}<span>${esc(phoneNumber)}</span></a>`;
    const navPhoneMobileHtml = `<a href="${esc(phoneHref)}" class="mobile-nav-link nav-phone-link mono-type" aria-label="Call BlackGold Rent A Car ${esc(phoneNumber)}">${phoneIconSvg}<span>${esc(phoneNumber)}</span></a>`;

    const navLinks = document.getElementById('nav-links');
    const mobNav = document.getElementById('mobile-nav-list');
    navLinks.innerHTML =
      navPhoneDesktopHtml +
      cfg.nav
        .map(
          (item) =>
            `<a href="${esc(item.href)}" class="nav-link mono-type" data-cursor="${esc(item.cursor || 'VIEW')}">${esc(
              item.label
            )}</a>`
        )
        .join('');
    mobNav.innerHTML =
      `<a href="index.html" class="mobile-nav-link mono-type">HOME</a>` +
      navPhoneMobileHtml +
      cfg.nav
        .map((item) => `<a href="${esc(item.href)}" class="mobile-nav-link mono-type">${esc(item.label)}</a>`)
        .join('');

    // Section heights
    const heroSection = document.getElementById('hero');
    const lookSection = document.getElementById('look-closer');
    if (!isReducedMotion()) {
      heroSection.style.height = `${cfg.sequences.hero.sectionHeightVh}vh`;
      lookSection.style.height = `${cfg.sequences.lookCloser.sectionHeightVh}vh`;
    }

    // Hero chapters (single H1 in chapter 0)
    const chaptersEl = document.getElementById('hero-chapters');
    chaptersEl.innerHTML = cfg.hero.chapters
      .map((ch, idx) => {
        const tag = idx === 0 ? 'h1' : 'h2';
        const heroPercents = cfg.sequences.hero.reducedMotionFrames;
        const frameIdx = Math.round((heroPercents[idx] ?? 0) * (cfg.sequences.hero.frameCount - 1));
        const staticSrc = `${isMobileViewport() ? cfg.sequences.hero.mobilePath : cfg.sequences.hero.desktopPath}${padNum(
          frameIdx + 1,
          cfg.sequences.hero.padLength
        )}${cfg.sequences.hero.extension}`;

        return `
          <div class="hero-chapter${idx === 0 ? ' is-active is-revealed' : ''}" data-chapter-index="${idx}">
            ${
              isReducedMotion()
                ? `<img class="reduced-frame-img" src="${esc(staticSrc)}" alt="BlackGold Rent A Car night city scene ${
                    idx + 1
                  }" loading="lazy" />`
                : ''
            }
            <div class="hero-chapter-top">
              <${tag} class="display-type">${wrapLinesHtml(ch.headline)}</${tag}>
              ${ch.subline ? `<p class="body-type hero-subline">${esc(ch.subline)}</p>` : ''}
            </div>
            <div class="hero-chapter-bottom">
              ${ch.specs ? `<p class="mono-type hero-specs">${esc(ch.specs)}</p>` : ''}
              ${ch.body ? `<p class="body-type">${esc(ch.body)}</p>` : ''}
              ${
                ch.ctaLabel
                  ? `<a href="${esc(ch.ctaHref)}" class="hero-cta-link mono-type" data-cursor="VIEW">${esc(
                      ch.ctaLabel
                    )}</a>`
                  : ''
              }
              ${
                ch.hint
                  ? `<div class="scroll-hint"><span class="mono-type">${esc(ch.hint)}</span>${
                      ch.showScrollLine ? '<span class="scroll-hint-line" aria-hidden="true"></span>' : ''
                    }</div>`
                  : ''
              }
            </div>
          </div>
        `;
      })
      .join('');

    // Statement word-by-word
    document.getElementById('statement-label').textContent = cfg.statement.eyebrow;
    document.getElementById('statement-heading').innerHTML = cfg.statement.headline
      .split(' ')
      .map((w) => `<span class="statement-word">${esc(w)}</span>`)
      .join(' ');
    document.getElementById('statement-body').textContent = cfg.statement.subtext;

    // Look closer section
    document.getElementById('look-label').textContent = cfg.lookCloser.eyebrow;
    document.getElementById('look-title').innerHTML = wrapLinesHtml([cfg.lookCloser.title]);
    document.getElementById('look-closing').textContent = cfg.lookCloser.closing;

    const calloutsEl = document.getElementById('look-callouts');
    const linesSvg = document.getElementById('look-lines');

    if (isReducedMotion()) {
      const base = isMobileViewport() ? cfg.sequences.lookCloser.mobilePath : cfg.sequences.lookCloser.desktopPath;
      const firstSrc = `${base}${padNum(1, cfg.sequences.lookCloser.padLength)}${cfg.sequences.lookCloser.extension}`;
      const lastSrc = `${base}${padNum(cfg.sequences.lookCloser.frameCount, cfg.sequences.lookCloser.padLength)}${
        cfg.sequences.lookCloser.extension
      }`;
      const pair = document.createElement('div');
      pair.className = 'reduced-look-pair';
      pair.innerHTML = `
        <img class="reduced-frame-img" src="${esc(firstSrc)}" alt="BlackGold vehicle exterior study angle 1" loading="lazy" />
        <img class="reduced-frame-img" src="${esc(lastSrc)}" alt="BlackGold vehicle exterior side profile" loading="lazy" />
      `;
      document.getElementById('look-stage').insertBefore(pair, calloutsEl);
    }

    calloutsEl.innerHTML = cfg.lookCloser.callouts
      .map(
        (c, i) => `
          <span class="look-dot" data-callout-dot="${i}" aria-hidden="true"></span>
          <div class="look-callout-box" data-callout-box="${i}" style="left:${c.boxX}%; top:${c.boxY}%;">
            <p class="mono-type look-callout-label">${esc(c.label)}</p>
            <p class="body-type look-callout-text">${esc(c.text)}</p>
          </div>
        `
      )
      .join('');

    linesSvg.innerHTML = cfg.lookCloser.callouts
      .map((_, i) => `<line class="look-line-path" data-callout-line="${i}" x1="0" y1="0" x2="0" y2="0" />`)
      .join('');

    // Lineup header + accordion
    document.getElementById('lineup-eyebrow').textContent = cfg.lineup.eyebrow;
    document.getElementById('lineup-heading').innerHTML = wrapLinesHtml([cfg.lineup.heading]);
    buildLineup();

    // Reserve section
    document.getElementById('reserve-label').textContent = cfg.reserve.eyebrow;
    document.getElementById('reserve-heading').innerHTML = wrapLinesHtml([cfg.reserve.heading]);
    document.getElementById('reserve-body').textContent = cfg.reserve.body;
    document.getElementById('reserve-btn-label').textContent = cfg.reserve.buttonLabel;
    document.getElementById('reserve-supporting').textContent = cfg.reserve.supporting;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const waGeneral = buildWaUrl(
      'Hello BlackGold Rent A Car, I would like to enquire about renting a self-drive car in Hyderabad.'
    );
    document.querySelectorAll('[data-wa-link]').forEach((a) => (a.href = waGeneral));
    document.querySelectorAll('[data-phone-link]').forEach((a) => (a.href = rootCfg.contact.phoneHref));
    const phonePrimaryEl = document.getElementById('footer-phone-primary');
    const phoneSecondaryEl = document.getElementById('footer-phone-secondary');
    if (phonePrimaryEl) {
      phonePrimaryEl.textContent = rootCfg.contact.phonePrimary;
      phonePrimaryEl.href = rootCfg.contact.phoneHref;
    }
    if (phoneSecondaryEl) {
      phoneSecondaryEl.textContent = rootCfg.contact.phoneSecondary;
      phoneSecondaryEl.href = rootCfg.contact.phoneSecondaryHref;
    }
    setText('footer-wa', `WhatsApp: ${rootCfg.contact.whatsappDisplay}`);
    const emailEl = document.getElementById('footer-email');
    if (emailEl) {
      emailEl.textContent = rootCfg.contact.email;
      emailEl.href = rootCfg.contact.emailHref;
    }
    setText('footer-address', rootCfg.contact.address);
    setText('footer-hours', rootCfg.contact.workingHours);
    setText('footer-copyright', rootCfg.brand.copyright);
    const igEl = document.getElementById('footer-instagram');
    const fbEl = document.getElementById('footer-facebook');
    if (igEl && rootCfg.social?.instagram) igEl.href = rootCfg.social.instagram;
    if (fbEl && rootCfg.social?.facebook) fbEl.href = rootCfg.social.facebook;
  }

  /* --------------------------------------------------------------------------
     2. 5-Slide Studio Lineup Accordion
     -------------------------------------------------------------------------- */
  function buildLineup() {
    const accordion = document.getElementById('fleet-accordion');
    const defaultIdx = cfg.lineup.defaultOpenIndex || 0;

    accordion.innerHTML = cfg.lineup.slides
      .map((s, idx) => {
        const isOpen = idx === defaultIdx;
        const specsHtml = s.specs
          .map(
            (sp) => `
            <div class="fleet-spec-item">
              <span class="mono-type fleet-spec-label">${esc(sp.label)}</span>
              <span class="mono-type">${esc(sp.value)}</span>
            </div>`
          )
          .join('');

        const swatchesHtml = s.colours
          .map(
            (col, cIdx) => `
            <button
              type="button"
              class="fleet-swatch${cIdx === 0 ? ' is-active' : ''}"
              style="background-color:${esc(col.hex)};"
              aria-label="${esc(s.name)} finish ${esc(col.name)}"
              aria-pressed="${cIdx === 0 ? 'true' : 'false'}"
              data-slide-id="${esc(s.id)}"
              data-colour-name="${esc(col.name)}"
              data-cursor="CONFIGURE"
            ></button>`
          )
          .join('');

        return `
          <article class="fleet-slide${isOpen ? ' is-open' : ''}" data-fleet-index="${idx}" style="transition-delay:${(
          idx * 0.08
        ).toFixed(2)}s">
            <button
              type="button"
              class="fleet-slide-trigger"
              aria-expanded="${isOpen ? 'true' : 'false'}"
              aria-label="${esc(s.name)} — ${esc(s.tagline)}"
              data-fleet-trigger="${idx}"
              data-cursor="${isOpen ? 'CONFIGURE' : 'OPEN'}"
            ></button>

            <div class="fleet-car-stage">
              <img
                class="fleet-car-img"
                src="${esc(s.image)}"
                alt="${esc(s.alt)}"
                width="1600"
                height="900"
                loading="${isOpen ? 'eager' : 'lazy'}"
                decoding="async"
              />
            </div>

            <div class="fleet-closed-ui" aria-hidden="${isOpen ? 'true' : 'false'}">
              <span class="mono-type fleet-closed-num">${esc(s.number)}</span>
              <span class="mono-type fleet-closed-name">${esc(s.name)}</span>
            </div>

            <div class="fleet-open-ui" aria-hidden="${isOpen ? 'false' : 'true'}" data-cursor="CONFIGURE">
              <div class="fleet-open-top">
                <span class="mono-type fleet-open-num">${esc(s.number)}</span>
                <h3 class="display-type fleet-open-name">${esc(s.name)}</h3>
              </div>

              <div class="fleet-open-bottom">
                <p class="body-type fleet-reveal-item">${esc(s.tagline)}</p>
                <div class="fleet-specs fleet-reveal-item">${specsHtml}</div>
                <div class="fleet-controls-row fleet-reveal-item">
                  <div class="fleet-swatches-wrap">
                    <div class="fleet-swatches">${swatchesHtml}</div>
                    <span class="mono-type fleet-swatch-name" data-swatch-label="${esc(s.id)}">${esc(
          s.colours[0].name
        )}</span>
                  </div>
                  <div class="fleet-ctas">
                    <a href="${esc(s.href)}" class="fleet-cta mono-type" data-cursor="VIEW">${esc(s.ctaLabel)}</a>
                    <button type="button" class="fleet-cta mono-type" data-open-booking="${esc(
                      s.bookVehicle
                    )}" data-cursor="CONFIGURE">Configure →</button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    const slides = Array.from(accordion.querySelectorAll('.fleet-slide'));
    const triggers = Array.from(accordion.querySelectorAll('.fleet-slide-trigger'));
    let activeIdx = defaultIdx;
    let hoverTimer = null;

    function openSlide(nextIdx) {
      if (nextIdx === activeIdx || nextIdx < 0 || nextIdx >= slides.length) return;
      const prev = slides[activeIdx];
      const next = slides[nextIdx];

      prev.classList.remove('is-open');
      prev.querySelector('.fleet-slide-trigger').setAttribute('aria-expanded', 'false');
      prev.querySelector('.fleet-slide-trigger').setAttribute('data-cursor', 'OPEN');
      prev.querySelector('.fleet-closed-ui').setAttribute('aria-hidden', 'false');
      prev.querySelector('.fleet-open-ui').setAttribute('aria-hidden', 'true');

      next.classList.add('is-open');
      next.querySelector('.fleet-slide-trigger').setAttribute('aria-expanded', 'true');
      next.querySelector('.fleet-slide-trigger').setAttribute('data-cursor', 'CONFIGURE');
      next.querySelector('.fleet-closed-ui').setAttribute('aria-hidden', 'true');
      next.querySelector('.fleet-open-ui').setAttribute('aria-hidden', 'false');

      const img = next.querySelector('.fleet-car-img');
      if (img && !isReducedMotion()) {
        img.style.animation = 'none';
        void img.offsetWidth;
        img.style.animation = '';
      }
      activeIdx = nextIdx;
    }

    slides.forEach((slide, idx) => {
      slide.addEventListener('mouseenter', () => {
        if (isMobileViewport() || !finePointer.matches) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => openSlide(idx), cfg.animations.lineupHoverDebounceMs);
      });
      slide.addEventListener('mouseleave', () => clearTimeout(hoverTimer));

      slide.addEventListener('keydown', (e) => {
        const isPrev = e.key === 'ArrowLeft' || (isMobileViewport() && e.key === 'ArrowUp');
        const isNext = e.key === 'ArrowRight' || (isMobileViewport() && e.key === 'ArrowDown');
        if (isPrev) {
          e.preventDefault();
          const t = (idx - 1 + triggers.length) % triggers.length;
          openSlide(t);
          triggers[t].focus();
        } else if (isNext) {
          e.preventDefault();
          const t = (idx + 1) % triggers.length;
          openSlide(t);
          triggers[t].focus();
        }
      });
    });

    triggers.forEach((btn, idx) => {
      btn.addEventListener('click', () => openSlide(idx));
      btn.addEventListener('focus', () => openSlide(idx));
    });

    accordion.addEventListener('click', (e) => {
      const swatch = e.target.closest('.fleet-swatch');
      if (!swatch) return;
      const sid = swatch.dataset.slideId;
      const cname = swatch.dataset.colourName;
      swatch
        .closest('.fleet-swatches')
        .querySelectorAll('.fleet-swatch')
        .forEach((b) => {
          const active = b === swatch;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      const labelEl = accordion.querySelector(`[data-swatch-label="${sid}"]`);
      if (labelEl) labelEl.textContent = cname;
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            accordion.classList.add('is-inview');
            setTimeout(() => slides.forEach((s) => (s.style.transitionDelay = '0s')), 1000);
            io.disconnect();
          }
        });
      },
      { threshold: 0.16 }
    );
    io.observe(accordion);
  }

  /* --------------------------------------------------------------------------
     3. Canvas Sequence Player
     -------------------------------------------------------------------------- */
  class SequencePlayer {
    constructor(canvas, seqCfg) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.cfg = seqCfg;
      this.frameCount = seqCfg.frameCount;
      this.framesDesktop = new Array(this.frameCount).fill(null);
      this.framesMobile = new Array(this.frameCount).fill(null);
      this.loadedDesktop = new Array(this.frameCount).fill(false);
      this.loadedMobile = new Array(this.frameCount).fill(false);
      this.requestedDesktop = new Array(this.frameCount).fill(false);
      this.requestedMobile = new Array(this.frameCount).fill(false);

      this.current = 0;
      this.target = 0;
      this.lastDrawnIdx = -1;
      this.lastDrawnMobile = isMobileViewport();
      this.lastRect = null;
      this.cssWidth = 0;
      this.cssHeight = 0;
      this.resize();
    }

    getFrameUrl(idx, mobile) {
      const base = mobile ? this.cfg.mobilePath : this.cfg.desktopPath;
      return `${base}${padNum(idx + 1, this.cfg.padLength)}${this.cfg.extension}?v=20261210`;
    }

    loadFrame(idx, mobile) {
      const requested = mobile ? this.requestedMobile : this.requestedDesktop;
      const loaded = mobile ? this.loadedMobile : this.loadedDesktop;
      const store = mobile ? this.framesMobile : this.framesDesktop;
      if (idx < 0 || idx >= this.frameCount || requested[idx]) return Promise.resolve(store[idx]);
      requested[idx] = true;

      return new Promise((resolve) => {
        let settled = false;
        const finishOnce = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(val);
        };
        const timer = setTimeout(() => finishOnce(null), 5000);
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          const done = () => {
            store[idx] = img;
            loaded[idx] = true;
            if (Math.round(this.current) === idx || this.lastDrawnIdx === -1) this.forceRedraw();
            finishOnce(img);
          };
          if (typeof img.decode === 'function') img.decode().then(done).catch(done);
          else done();
        };
        img.onerror = () => finishOnce(null);
        img.src = this.getFrameUrl(idx, mobile);
      });
    }

    async loadRange(startIdx, endIdx, mobile, concurrency = 6, onProgress) {
      const total = Math.max(1, endIdx - startIdx + 1);
      let completed = 0;
      let cursor = startIdx;
      const worker = async () => {
        while (cursor <= endIdx) {
          const i = cursor++;
          await this.loadFrame(i, mobile);
          completed++;
          if (onProgress) onProgress(completed / total);
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, total) }, worker));
    }

    findNearestLoaded(idx, mobile) {
      const loaded = mobile ? this.loadedMobile : this.loadedDesktop;
      const store = mobile ? this.framesMobile : this.framesDesktop;
      if (loaded[idx]) return { img: store[idx], idx };
      for (let d = 1; d < this.frameCount; d++) {
        if (idx - d >= 0 && loaded[idx - d]) return { img: store[idx - d], idx: idx - d };
        if (idx + d < this.frameCount && loaded[idx + d]) return { img: store[idx + d], idx: idx + d };
      }
      return null;
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, cfg.animations.maxDpr);
      if (this.cssWidth !== w || this.cssHeight !== h || this.canvas.width !== Math.round(w * dpr)) {
        this.cssWidth = w;
        this.cssHeight = h;
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.lastDrawnIdx = -1;
      }
    }

    forceRedraw() {
      this.lastDrawnIdx = -1;
      this.drawFrame(Math.round(this.current));
    }

    setTargetByProgress(progress) {
      this.target = clamp(progress, 0, 1) * (this.frameCount - 1);
    }

    tick(lerpFactor) {
      const mobile = isMobileViewport();
      if (mobile !== this.lastDrawnMobile) {
        this.lastDrawnMobile = mobile;
        this.lastDrawnIdx = -1;
      }
      const diff = this.target - this.current;
      this.current = Math.abs(diff) < 0.001 ? this.target : this.current + diff * lerpFactor;
      const rounded = Math.round(this.current);
      if (rounded !== this.lastDrawnIdx) this.drawFrame(rounded);
    }

    drawFrame(targetIdx) {
      const mobile = isMobileViewport();
      const found = this.findNearestLoaded(targetIdx, mobile) || this.findNearestLoaded(targetIdx, !mobile);
      if (!found || !found.img) return;
      const img = found.img;
      const cw = this.cssWidth;
      const ch = this.cssHeight;
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) return;

      this.ctx.fillStyle = '#07080A';
      this.ctx.fillRect(0, 0, cw, ch);

      const isPortrait = ch > cw;
      const scale = isPortrait ? Math.min(cw / iw, ch / ih) : Math.max(cw / iw, ch / ih);
      const drawW = iw * scale;
      const drawH = ih * scale;
      const drawX = (cw - drawW) * 0.5;
      const drawY = (ch - drawH) * 0.5;

      this.ctx.drawImage(img, drawX, drawY, drawW, drawH);
      this.lastDrawnIdx = targetIdx;
      this.lastRect = { drawX, drawY, drawW, drawH, cw, ch };
    }
  }

  const heroPlayer = new SequencePlayer(document.getElementById('hero-canvas'), cfg.sequences.hero);
  const lookPlayer = new SequencePlayer(document.getElementById('look-canvas'), cfg.sequences.lookCloser);

  async function initPreloaderAndSequences() {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloader-bar');
    const counter = document.getElementById('preloader-counter');
    const mobile = isMobileViewport();

    let preloaderFinished = false;
    const finishPreloader = () => {
      if (preloaderFinished) return;
      preloaderFinished = true;
      bar.style.transform = 'scaleX(1)';
      counter.textContent = '100';
      preloader.classList.add('is-flash');
      setTimeout(() => preloader.classList.add('is-done'), cfg.preloader.flashMs);
    };

    if (isReducedMotion()) {
      finishPreloader();
      return;
    }

    // Failsafe: never allow the preloader to block desktop/slow connections past 4s
    const failsafeTimer = setTimeout(() => {
      heroPlayer.forceRedraw();
      finishPreloader();
    }, 4000);

    const initialCount = Math.min(cfg.preloader.initialHeroFrames, cfg.sequences.hero.frameCount);
    await heroPlayer.loadRange(0, initialCount - 1, mobile, 6, (pct) => {
      if (!preloaderFinished) {
        bar.style.transform = `scaleX(${pct})`;
        counter.textContent = padNum(Math.round(pct * 100), 3);
      }
    });
    clearTimeout(failsafeTimer);
    heroPlayer.drawFrame(0);
    finishPreloader();

    // Stream remaining hero frames, then look-closer frames in order
    if (initialCount < cfg.sequences.hero.frameCount) {
      await heroPlayer.loadRange(initialCount, cfg.sequences.hero.frameCount - 1, mobile, 4);
    }
    await lookPlayer.loadRange(0, cfg.sequences.lookCloser.frameCount - 1, mobile, 4);
  }

  /* --------------------------------------------------------------------------
     4. Scroll Mechanics + Single RAF Loop
     -------------------------------------------------------------------------- */
  const heroSection = document.getElementById('hero');
  const heroBlackout = document.getElementById('hero-blackout');
  const heroProgressBar = document.getElementById('hero-progress-bar');
  const hudChapterLabel = document.getElementById('hud-chapter-label');
  const hudSpeed = document.getElementById('hud-speed');
  const hudDistance = document.getElementById('hud-distance');

  const statementSection = document.getElementById('statement');
  const lookSection = document.getElementById('look-closer');
  const lookProgressBar = document.getElementById('look-progress-bar');
  const lookClosing = document.getElementById('look-closing');
  const siteNav = document.getElementById('site-nav');

  let heroChapterEls = [];
  let statementWordEls = [];
  let lookDots = [];
  let lookBoxes = [];
  let lookLines = [];
  let lastScrollY = window.scrollY;

  function cacheScrollRefs() {
    heroChapterEls = Array.from(document.querySelectorAll('.hero-chapter'));
    statementWordEls = Array.from(document.querySelectorAll('.statement-word'));
    lookDots = Array.from(document.querySelectorAll('[data-callout-dot]'));
    lookBoxes = Array.from(document.querySelectorAll('[data-callout-box]'));
    lookLines = Array.from(document.querySelectorAll('[data-callout-line]'));
  }

  function getPinnedProgress(sectionEl) {
    const rect = sectionEl.getBoundingClientRect();
    const scrollable = Math.max(1, sectionEl.offsetHeight - window.innerHeight);
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function updateLookCalloutLines() {
    const rect = lookPlayer.lastRect;
    const stageRect = document.getElementById('look-stage').getBoundingClientRect();
    if (!rect || !stageRect.width || !stageRect.height) return;
    const mob = isMobileViewport();

    cfg.lookCloser.callouts.forEach((c, i) => {
      const dot = lookDots[i];
      const box = lookBoxes[i];
      const line = lookLines[i];
      if (!dot || !box || !line) return;
      const px = rect.drawX + (c.dotX / 100) * rect.drawW;
      const py = rect.drawY + (c.dotY / 100) * rect.drawH;
      dot.style.left = `${px.toFixed(1)}px`;
      dot.style.top = `${py.toFixed(1)}px`;
      if (!mob) {
        const bRect = box.getBoundingClientRect();
        line.setAttribute('x1', px.toFixed(1));
        line.setAttribute('y1', py.toFixed(1));
        line.setAttribute('x2', (bRect.left - stageRect.left).toFixed(1));
        line.setAttribute('y2', (bRect.top - stageRect.top + 8).toFixed(1));
      }
    });
  }

  function onScroll() {
    if (isReducedMotion()) return;

    // Hero
    const hp = getPinnedProgress(heroSection);
    heroPlayer.setTargetByProgress(hp);
    heroProgressBar.style.transform = `scaleX(${hp})`;
    const fadeStart = cfg.sequences.hero.fadeOutStart;
    heroBlackout.style.opacity = hp > fadeStart ? clamp((hp - fadeStart) / (1 - fadeStart), 0, 1).toFixed(3) : '0';

    let activeCh = 0;
    cfg.hero.chapters.forEach((ch, idx) => {
      const inRange = hp >= ch.start && hp <= ch.end;
      const el = heroChapterEls[idx];
      if (el) {
        el.classList.toggle('is-active', inRange);
        el.classList.toggle('is-revealed', inRange);
      }
      if (hp >= ch.start) activeCh = idx;
    });
    hudChapterLabel.textContent = `${padNum(activeCh + 1, 2)}/${cfg.hero.hud.totalChapters}`;
    hudSpeed.textContent = `${padNum(Math.round(lerp(cfg.hero.hud.speedStart, cfg.hero.hud.speedEnd, hp)), 3)} KM/H`;
    hudDistance.textContent = `${lerp(cfg.hero.hud.distanceStart, cfg.hero.hud.distanceEnd, hp).toFixed(1)} KM`;

    // Statement word-by-word
    const sRect = statementSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const sp = clamp((vh * 0.78 - sRect.top) / (vh * 0.63), 0, 1);
    const totalW = statementWordEls.length;
    statementWordEls.forEach((el, idx) => {
      const ws = (idx / totalW) * 0.78;
      const wp = clamp((sp - ws) / 0.22, 0, 1);
      el.style.opacity = (0.15 + wp * 0.85).toFixed(3);
    });

    // Look closer
    const lp = getPinnedProgress(lookSection);
    lookPlayer.setTargetByProgress(lp);
    lookProgressBar.style.transform = `scaleX(${lp})`;
    if (lp > 0.01) document.querySelector('.look-header')?.classList.add('is-revealed');

    let anyVis = false;
    cfg.lookCloser.callouts.forEach((c, i) => {
      const vis = lp >= c.revealAt;
      if (vis) anyVis = true;
      lookDots[i]?.classList.toggle('is-visible', vis);
      lookBoxes[i]?.classList.toggle('is-visible', vis);
      lookLines[i]?.classList.toggle('is-visible', vis);
    });
    if (anyVis) updateLookCalloutLines();
    lookClosing?.classList.toggle('is-visible', lp >= cfg.lookCloser.closingStart);
  }

  /* --------------------------------------------------------------------------
     5. Custom Cursor ("The Headlight") + Film Grain + Reveals
     -------------------------------------------------------------------------- */
  const cursorEl = document.getElementById('headlight-cursor');
  const cursorLabelEl = cursorEl?.querySelector('.headlight-label');
  const useCustomCursor = () => finePointer.matches && !isReducedMotion();
  let cTargetX = -100,
    cTargetY = -100,
    cX = -100,
    cY = -100;

  function initCursor() {
    if (!cursorEl || !useCustomCursor()) return;
    document.documentElement.classList.add('has-custom-cursor');

    window.addEventListener(
      'mousemove',
      (e) => {
        cTargetX = e.clientX;
        cTargetY = e.clientY;
        cursorEl.classList.add('is-visible');
        const hit = e.target.closest('a, button, [data-cursor], select, input, textarea');
        if (hit) {
          cursorEl.classList.add('is-bar');
          cursorLabelEl.textContent =
            hit.getAttribute('data-cursor') || (hit.tagName === 'BUTTON' ? 'CONFIGURE' : 'VIEW');
        } else {
          cursorEl.classList.remove('is-bar');
          cursorLabelEl.textContent = '';
        }
      },
      { passive: true }
    );
    document.addEventListener('mouseleave', () => cursorEl.classList.remove('is-visible'));
    window.addEventListener('mousedown', () => {
      cursorEl.classList.add('is-pressed');
      setTimeout(() => cursorEl.classList.remove('is-pressed'), cfg.animations.cursorClickFlashMs);
    });
  }

  function initFilmGrain() {
    if (isReducedMotion()) return;
    const canvas = document.getElementById('grain-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 128;
    const tCtx = tile.getContext('2d');
    const imgData = tCtx.createImageData(128, 128);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      imgData.data[i] = v;
      imgData.data[i + 1] = v;
      imgData.data[i + 2] = v;
      imgData.data[i + 3] = 255;
    }
    tCtx.putImageData(imgData, 0, 0);

    let pattern = null;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      pattern = ctx.createPattern(tile, 'repeat');
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    setInterval(() => {
      if (document.hidden || !pattern) return;
      const ox = (Math.random() * 128) | 0;
      const oy = (Math.random() * 128) | 0;
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pattern;
      ctx.fillRect(ox, oy, canvas.width + 128, canvas.height + 128);
      ctx.restore();
    }, Math.round(1000 / cfg.animations.grainFps));
  }

  function initReveals() {
    const els = document.querySelectorAll('.reveal-block, .look-header, .lineup-heading, .reserve-heading');
    if (isReducedMotion()) {
      els.forEach((el) => el.classList.add('is-revealed'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-revealed');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    els.forEach((el) => io.observe(el));
  }

  function startRafLoop() {
    const loop = () => {
      if (!isReducedMotion()) {
        const prevLook = lookPlayer.lastDrawnIdx;
        heroPlayer.tick(cfg.animations.scrollLerp);
        lookPlayer.tick(cfg.animations.scrollLerp);
        if (lookPlayer.lastDrawnIdx !== prevLook) updateLookCalloutLines();
      }
      if (cursorEl && useCustomCursor()) {
        cX = lerp(cX, cTargetX, cfg.animations.cursorLerp);
        cY = lerp(cY, cTargetY, cfg.animations.cursorLerp);
        cursorEl.style.transform = `translate3d(${cX.toFixed(1)}px, ${cY.toFixed(1)}px, 0)`;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* --------------------------------------------------------------------------
     6. Mobile Drawer + Booking Enquiry & Legal Modals
     -------------------------------------------------------------------------- */
  function initDrawersAndModals() {
    const toggle = document.getElementById('nav-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    const closeDrawer = () => {
      drawer.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = 'MENU';
    };
    toggle.addEventListener('click', () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'CLOSE' : 'MENU';
    });
    drawer.addEventListener('click', (e) => {
      if (e.target.matches('a')) closeDrawer();
    });

    const bookingModal = document.getElementById('booking-modal');
    const legalModal = document.getElementById('legal-modal');
    const form = document.getElementById('booking-enquiry-form');
    const success = document.getElementById('bk-success');
    const errEl = document.getElementById('bk-error');
    const areaSel = document.getElementById('bk-area');
    const vehSel = document.getElementById('bk-vehicle');
    const pDate = document.getElementById('bk-pickup-date');
    const rDate = document.getElementById('bk-return-date');

    areaSel.innerHTML = rootCfg.pickupAreas.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
    vehSel.innerHTML =
      '<option value="">Select a vehicle</option>' +
      rootCfg.vehicles
        .map((v) => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.category.toUpperCase())})</option>`)
        .join('');

    const closeModals = () => {
      bookingModal.hidden = true;
      legalModal.hidden = true;
    };

    const openBooking = (vehicleName = '') => {
      closeModals();
      form.hidden = false;
      success.hidden = true;
      errEl.hidden = true;
      const minD = todayIso();
      pDate.min = minD;
      if (!pDate.value) pDate.value = minD;
      rDate.min = pDate.value;
      if (!rDate.value || rDate.value <= pDate.value) {
        rDate.value = new Date(new Date(pDate.value).getTime() + 86400000).toISOString().split('T')[0];
      }
      if (vehicleName) vehSel.value = vehicleName;
      bookingModal.hidden = false;
      document.getElementById('bk-name').focus();
    };

    const openLegal = (key) => {
      const content = rootCfg.legal[key];
      if (!content) return;
      closeModals();
      document.getElementById('lm-updated').textContent = content.updated;
      document.getElementById('lm-title').textContent = content.title;
      document.getElementById('lm-body').innerHTML = content.paragraphs
        .map((p) => `<p class="body-type" style="color:var(--fog);margin-bottom:14px;">${esc(p)}</p>`)
        .join('');
      legalModal.hidden = false;
    };

    document.addEventListener('click', (e) => {
      const bk = e.target.closest('[data-open-booking]');
      if (bk) {
        openBooking(bk.getAttribute('data-open-booking') || '');
        return;
      }
      const lg = e.target.closest('[data-open-legal]');
      if (lg) {
        openLegal(lg.getAttribute('data-open-legal'));
        return;
      }
      if (e.target.closest('[data-close-modal]') || e.target.classList.contains('modal-overlay')) {
        closeModals();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModals();
    });

    pDate.addEventListener('change', () => {
      rDate.min = pDate.value;
      if (rDate.value <= pDate.value) {
        rDate.value = new Date(new Date(pDate.value).getTime() + 86400000).toISOString().split('T')[0];
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errEl.hidden = true;
      const name = document.getElementById('bk-name').value.trim();
      const phone = document.getElementById('bk-phone').value.trim();
      const digits = phone.replace(/\D/g, '');
      const validPhone = digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
      const vehicle = vehSel.value;
      const area = areaSel.value;
      const pd = pDate.value;
      const pt = document.getElementById('bk-pickup-time').value;
      const rd = rDate.value;
      const rt = document.getElementById('bk-return-time').value;
      const note = document.getElementById('bk-message').value.trim();

      if (!name) {
        errEl.textContent = 'PLEASE ENTER YOUR FULL NAME.';
        errEl.hidden = false;
        return;
      }
      if (!validPhone) {
        errEl.textContent = 'PLEASE ENTER A VALID 10-DIGIT MOBILE NUMBER.';
        errEl.hidden = false;
        return;
      }
      if (!vehicle) {
        errEl.textContent = 'PLEASE SELECT YOUR PREFERRED VEHICLE.';
        errEl.hidden = false;
        return;
      }
      if (!pd || pd < todayIso()) {
        errEl.textContent = 'PICKUP DATE CANNOT BE EARLIER THAN TODAY.';
        errEl.hidden = false;
        return;
      }
      if (!rd || rd <= pd) {
        errEl.textContent = 'RETURN DATE MUST BE AFTER PICKUP DATE.';
        errEl.hidden = false;
        return;
      }

      const msg = [
        'Hello BlackGold Rent A Car, here is my booking enquiry:',
        `Name: ${name}`,
        `Mobile: ${phone}`,
        `Preferred Car: ${vehicle}`,
        `Pickup Area: ${area}`,
        `Pickup: ${pd} at ${pt}`,
        `Return: ${rd} at ${rt}`,
        note ? `Message: ${note}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const waUrl = buildWaUrl(msg);
      document.getElementById('bk-wa-dispatch').href = waUrl;
      document.getElementById('bk-success-detail').textContent =
        `Enquiry prepared for ${vehicle} (${pd} to ${rd}, ${area}). Booking is confirmed only after availability and document verification.`;
      form.hidden = true;
      success.hidden = false;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    document.getElementById('bk-reset-btn').addEventListener('click', () => {
      success.hidden = true;
      form.hidden = false;
    });
  }

  /* --------------------------------------------------------------------------
     7. Boot
     -------------------------------------------------------------------------- */
  populateHome();
  cacheScrollRefs();
  initDrawersAndModals();
  initReveals();
  initCursor();
  initFilmGrain();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener(
    'resize',
    () => {
      heroPlayer.resize();
      lookPlayer.resize();
      heroPlayer.forceRedraw();
      lookPlayer.forceRedraw();
      updateLookCalloutLines();
    },
    { passive: true }
  );

  onScroll();
  initPreloaderAndSequences().then(updateLookCalloutLines);
  startRafLoop();
})();
