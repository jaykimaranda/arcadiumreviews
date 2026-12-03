/* =========================================================
   Arcadium Reviews · Landing v2 (trust)
   Vanilla JS + GSAP 3 / ScrollTrigger (loaded from CDN).
   Everything interactive (menu, accordion, nav state) works
   without GSAP; GSAP only layers motion on top.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const root = document.documentElement;

  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animate = () => hasGSAP && !reduceMotion.matches;

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    // Don't re-measure every time the mobile address bar shows/hides.
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  // If GSAP failed to load (offline / blocked CDN), reveal everything immediately.
  if (!hasGSAP) root.classList.remove('motion');

  /* -------------------------------------------------------
     Mobile menu
     ------------------------------------------------------- */
  const header = $('[data-header]');
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');

  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    $('.sr-only', toggle).textContent = open ? 'Close menu' : 'Open menu';
    if (open) {
      menu.hidden = false;
      if (animate()) {
        gsap.fromTo(menu, { autoAlpha: 0, y: -10, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' });
        gsap.fromTo($$('li, .btn', menu), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power2.out', delay: 0.05 });
      }
    } else if (animate() && !menu.hidden) {
      gsap.to(menu, { autoAlpha: 0, y: -8, duration: 0.25, ease: 'power2.in', onComplete: () => { menu.hidden = true; } });
    } else {
      menu.hidden = true;
    }
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('[data-nav-wrap]')) setMenu(false);
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* -------------------------------------------------------
     Nav: active section + sliding indicator
     ------------------------------------------------------- */
  const navList = $('[data-nav-links]');
  const indicator = $('[data-nav-indicator]');
  const navLinks = $$('[data-nav-link]');
  let activeLink = null;

  const moveIndicator = (link) => {
    if (!indicator) return;
    if (!link) {
      if (hasGSAP) gsap.to(indicator, { opacity: 0, duration: 0.25, overwrite: true });
      else indicator.style.opacity = 0;
      return;
    }
    const li = link.parentElement;
    const x = li.offsetLeft - 4;
    const width = li.offsetWidth;
    if (hasGSAP) {
      const wasHidden = Number(gsap.getProperty(indicator, 'opacity')) < 0.05;
      if (wasHidden || !animate()) gsap.set(indicator, { x, width });
      gsap.to(indicator, { x, width, opacity: 1, duration: animate() ? 0.5 : 0, ease: 'power3.out', overwrite: true });
    } else {
      Object.assign(indicator.style, { transform: `translateX(${x}px)`, width: `${width}px`, opacity: 1 });
    }
  };
  const setActive = (id) => {
    const link = id ? navLinks.find((a) => a.getAttribute('href') === `#${id}`) : null;
    if (link === activeLink) return;
    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a === link);
      if (a === link) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    activeLink = link;
    moveIndicator(link);
  };

  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const visible = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => visible.set(en.target.id, en.isIntersecting));
    const current = sections.find((s) => visible.get(s.id));
    setActive(current ? current.id : null);
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));

  navLinks.forEach((a) => a.addEventListener('mouseenter', () => moveIndicator(a)));
  navList && navList.addEventListener('mouseleave', () => moveIndicator(activeLink));
  window.addEventListener('resize', () => moveIndicator(activeLink));

  /* -------------------------------------------------------
     FAQ accordion (single open)
     ------------------------------------------------------- */
  const items = $$('.acc');
  const setItem = (item, open) => {
    const btn = $('.acc__btn', item);
    const panel = $('.acc__panel', item);
    if ((btn.getAttribute('aria-expanded') === 'true') === open) return;
    btn.setAttribute('aria-expanded', String(open));
    item.classList.toggle('is-open', open);

    if (!animate()) { panel.hidden = !open; return; }
    gsap.killTweensOf(panel);
    if (open) {
      panel.hidden = false;
      gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.55, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
      gsap.fromTo(panel.firstElementChild, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, delay: 0.1, ease: 'power2.out' });
    } else {
      gsap.to(panel, { height: 0, duration: 0.4, ease: 'power3.inOut', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'height' }); ScrollTrigger.refresh(); } });
    }
  };
  items.forEach((item) => {
    $('.acc__btn', item).addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((other) => other !== item && setItem(other, false));
      setItem(item, willOpen);
    });
  });

  if (!hasGSAP) return;

  /* -------------------------------------------------------
     Motion (only when the user allows it)
     ------------------------------------------------------- */
  const mm = gsap.matchMedia();

  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
    large: '(min-width: 900px)',
  }, (ctx) => {
    if (ctx.conditions.reduce) { root.classList.remove('motion'); return; }
    // Scrubbed parallax and idle floats only on larger screens: phones and small tablets
    // get the reveals but skip continuous per-frame work.
    const large = ctx.conditions.large;

    /* ---- Split helpers ---- */
    const splitWords = (el) => {
      if (el.dataset.splitDone) return $$('.word', el);
      const label = el.textContent.trim();
      el.setAttribute('aria-label', label);
      el.innerHTML = label.split(/\s+/).map((w) => `<span class="word" aria-hidden="true">${w}</span>`).join(' ');
      el.dataset.splitDone = '1';
      return $$('.word', el);
    };
    const splitChars = (el) => {
      if (el.dataset.splitDone) return $$('.char', el);
      const walk = (node) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            [...n.textContent].forEach((c) => {
              const s = document.createElement('span');
              s.className = 'char';
              s.textContent = c === ' ' ? ' ' : c;
              frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(el);
      el.dataset.splitDone = '1';
      return $$('.char', el);
    };

    /* ---- Intro: announce, nav, hero ---- */
    const heroWords = splitWords($('[data-split]'));
    const stageCards = $$('[data-stage-card]');
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
      .from('.announce', { autoAlpha: 0, yPercent: -100, duration: 0.5 }, 0)
      .from('.site-header .nav', { autoAlpha: 0, y: -24, duration: 0.7 }, 0.05)
      .from('.brand__mark', { rotate: -90, scale: 0.4, duration: 0.8, ease: 'back.out(1.8)' }, '<0.1')
      .from('.nav__links li:not(.nav__indicator), .btn--nav, .nav__toggle', { autoAlpha: 0, y: -8, stagger: 0.06, duration: 0.5 }, '<0.1')
      .from('[data-hero-item]:first-child', { autoAlpha: 0, y: 20, duration: 0.6 }, 0.1)
      .set('[data-split]', { visibility: 'visible' }, '<')
      .from(heroWords, { autoAlpha: 0, yPercent: 60, rotateX: -40, transformOrigin: '50% 100%', stagger: 0.07, duration: 0.9 }, '<0.1')
      .from('.hero__lede, .hero__cta', { autoAlpha: 0, y: 24, stagger: 0.1, duration: 0.7 }, '-=0.55')
      .from('[data-stage-grid]', { autoAlpha: 0, duration: 1.2, ease: 'power1.out' }, '-=0.5')
      .from('[data-stage-photo] img', { scale: 1.18, duration: 1.4, ease: 'expo.out' }, '<')
      .from('.hero-stage__tri', { autoAlpha: 0, x: -80, rotate: -8, duration: 1, ease: 'expo.out' }, '<0.1')
      .from('.hero-stage__stripes', { autoAlpha: 0, x: 80, duration: 1, ease: 'expo.out' }, '<')
      .from('.hero-stage__square', { autoAlpha: 0, scale: 0, transformOrigin: '50% 100%', duration: 0.7, ease: 'back.out(2)' }, '<0.2')
      .from(stageCards, { autoAlpha: 0, y: 40, scale: 0.92, stagger: 0.15, duration: 0.9, ease: 'back.out(1.4)' }, '<0.1')
      .from($$('.stars svg', $('[data-hero-stage]')), { scale: 0, rotate: -45, stagger: 0.03, duration: 0.4, ease: 'back.out(3)' }, '<0.3')
      .add(() => {
        // Idle float on the hero cards
        if (large) stageCards.forEach((card, i) => gsap.to(card, { y: i ? 8 : -8, duration: 3 + i * 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
      });

    /* ---- Hero parallax on scroll ---- */
    if (large) {
    const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.to('.hero-stage__tri', { yPercent: -18, rotate: -4, ease: 'none', scrollTrigger: heroST });
    gsap.to('.hero-stage__stripes', { yPercent: -26, ease: 'none', scrollTrigger: heroST });
    gsap.to('.hero-stage__square', { yPercent: -60, ease: 'none', scrollTrigger: heroST });
    gsap.to('[data-stage-photo] img', { yPercent: 8, ease: 'none', scrollTrigger: heroST });
    }

    /* ---- Header: shadow + hide on scroll down, show on scroll up ---- */
    let hidden = false;
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        header.classList.toggle('is-scrolled', y > 60);
        const menuOpen = toggle.getAttribute('aria-expanded') === 'true';
        const shouldHide = self.direction === 1 && y > 480 && !menuOpen && !header.contains(document.activeElement);
        if (shouldHide !== hidden) {
          hidden = shouldHide;
          gsap.to(header, { yPercent: hidden ? -130 : 0, duration: hidden ? 0.45 : 0.6, ease: hidden ? 'power2.in' : 'power3.out', overwrite: true });
        }
      },
    });
    header.addEventListener('focusin', () => { hidden = false; gsap.to(header, { yPercent: 0, duration: 0.3 }); });

    /* Scroll-driven setup runs once the browser is idle, so it doesn't compete with first paint. */
    const setupScroll = () => {
      /* ---- Generic reveals ---- */
      const START = 'top 88%';

      $$('[data-stagger]').forEach((group) => {
        const kids = Array.from(group.children);
        const tl = gsap.timeline({ scrollTrigger: { trigger: group, start: START, once: true } });
        tl.from(kids, { autoAlpha: 0, y: 36, duration: 0.9, stagger: 0.09, ease: 'power3.out' });
        const icons = $$('[data-icon]', group);
        if (icons.length) tl.from(icons, { scale: 0.4, rotate: -20, duration: 0.7, stagger: 0.09, ease: 'back.out(2.2)' }, 0.15);
        const nums = $$('.p-card__num, .step__num', group);
        if (nums.length) tl.from(nums, { autoAlpha: 0, x: 16, duration: 0.8, stagger: 0.09, ease: 'power3.out' }, 0.2);
        const stars = $$('.stars svg', group);
        if (stars.length) tl.from(stars, { scale: 0, duration: 0.35, stagger: 0.02, ease: 'back.out(3)' }, 0.3);
      });

      $$('[data-reveal]').forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: START, once: true } });
        tl.from(el, { autoAlpha: 0, y: 40, duration: 0.9, ease: 'power3.out' });
        const icons = $$('[data-icon]', el);
        if (icons.length) tl.from(icons, { scale: 0.4, rotate: -20, duration: 0.7, ease: 'back.out(2.2)' }, 0.2);
      });

      /* ---- Photo panels: clip reveal + inner zoom + parallax ---- */
      $$('[data-reveal-panel]').forEach((panel) => {
        const img = $('[data-parallax-photo] img', panel);
        const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top 85%', once: true } });
        tl.from(panel, { autoAlpha: 0, clipPath: 'inset(10% 6% 10% 6% round 28px)', duration: 1.2, ease: 'expo.out' });
        if (img) tl.from(img, { scale: 1.2, duration: 1.6, ease: 'expo.out' }, 0);
        const floats = $$('[data-float]', panel);
        if (floats.length) tl.from(floats, { autoAlpha: 0, y: 40, scale: 0.94, duration: 0.9, ease: 'back.out(1.4)' }, 0.35);
        const chip = $('.caption-chip', panel);
        if (chip) tl.from(chip, { autoAlpha: 0, x: -20, duration: 0.6, ease: 'power3.out' }, 0.7);
      });

      if (large) $$('[data-parallax-photo] img').forEach((img) => {
        gsap.fromTo(img, { yPercent: -5 }, {
          yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: img.closest('[data-parallax-photo]'), start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        });
      });

      if (large) $$('[data-float]').forEach((el, i) => {
        gsap.to(el, { y: i % 2 ? 6 : -6, duration: 3.2 + (i % 3) * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 });
      });

      /* ---- Problem chips: slide in from the left ---- */
      // (handled by [data-stagger]; add a subtle extra stagger on stars)

      /* ---- Safeguard flow: sequential steps + drawing line ---- */
      const flow = $('[data-flow]');
      if (flow) {
        const steps = $$('.flow__step', flow);
        const tl = gsap.timeline({ scrollTrigger: { trigger: flow, start: 'top 80%', once: true } });
        tl.from(flow, { autoAlpha: 0, y: 30, duration: 0.7, ease: 'power3.out' });
        steps.forEach((step, i) => {
          tl.from(step, { autoAlpha: 0, x: -16, duration: 0.5, ease: 'power3.out' }, i ? '-=0.15' : '-=0.3')
            .from($('.flow__num', step), { scale: 0.5, duration: 0.5, ease: 'back.out(2.5)' }, '<');
          const line = $('.flow__line', step);
          if (line) tl.from(line, { scaleY: 0, duration: 0.4, ease: 'power2.inOut' }, '-=0.1');
        });
        const activeNum = $('.flow__step--active .flow__num', flow);
        if (activeNum) {
          tl.add(() => {
            gsap.to(activeNum, { boxShadow: '0 0 0 10px rgba(27,107,255,0)', startAt: { boxShadow: '0 0 0 0 rgba(27,107,255,0.55)' }, duration: 1.6, repeat: -1, ease: 'power2.out' });
          });
        }
      }

      /* ---- Pricing: count-up + drifting cards ---- */
      const countEl = $('[data-count]');
      if (countEl) {
        const target = Number(countEl.dataset.count);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target, duration: 1.8, ease: 'power3.out',
          scrollTrigger: { trigger: countEl, start: 'top 85%', once: true },
          onUpdate: () => { countEl.textContent = Math.round(obj.v); },
        });
      }
      gsap.from('.price__per', { autoAlpha: 0, x: -20, duration: 0.8, ease: 'power3.out', delay: 0.6, scrollTrigger: { trigger: '.price', start: 'top 85%', once: true } });

      if (large) $$('[data-drift]').forEach((el) => {
        const dir = Number(el.dataset.drift) || 1;
        gsap.fromTo(el, { y: 60 * dir }, { y: -60 * dir, ease: 'none', scrollTrigger: { trigger: '.pricing', start: 'top bottom', end: 'bottom top', scrub: 1 } });
      });

      /* ---- Final CTA: squares pop, stripes slide ---- */
      const finalPanel = $('[data-final]');
      if (finalPanel) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: finalPanel, start: 'top 80%', once: true } });
        tl.from(finalPanel, { scale: 0.96, autoAlpha: 0, duration: 1, ease: 'expo.out' })
          .from($$('.final__squares span', finalPanel), { scale: 0, duration: 0.6, ease: 'back.out(2)', stagger: { each: 0.06, from: 'random' } }, 0.2)
          .from('.final__stripes', { x: 160, autoAlpha: 0, duration: 1.1, ease: 'expo.out' }, 0.3);
        if (large) gsap.to('.final__stripes', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: finalPanel, start: 'top bottom', end: 'bottom top', scrub: 1 } });
      }

      /* ---- Footer wordmark: characters rise ---- */
      const wordmark = $('[data-wordmark]');
      if (wordmark) {
        const chars = splitChars(wordmark);
        gsap.from(chars, {
          yPercent: 100, autoAlpha: 0, rotate: 6, duration: 1, ease: 'expo.out', stagger: 0.035,
          scrollTrigger: { trigger: wordmark, start: 'top 95%', once: true },
        });
      }
      gsap.from('.footer__squares span', { scale: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.08, scrollTrigger: { trigger: '.footer', start: 'top 80%', once: true } });
      ScrollTrigger.refresh();
    };
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
    idle(() => ctx.add(setupScroll), { timeout: 900 });

    /* ---- Magnetic primary CTAs (pointer devices only) ---- */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      $$('.btn--xl, .btn--lg').forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.18);
          yTo((e.clientY - r.top - r.height / 2) * 0.28);
        });
        btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
      });
    }

    window.__arcadiumAnimated = true;

    // Re-measure after web fonts and lazy images settle.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh());

    return () => { root.classList.remove('motion'); };
  });

  window.__arcadiumAnimated = true;
})();
