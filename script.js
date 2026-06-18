'use strict';

/* ============================================================
   script.js — NovaMind AI
   Modules (all self-contained IIFEs):
   1.  Navbar scroll state
   2.  Mobile menu toggle
   3.  Smooth scroll (navbar-offset aware)
   4.  Scroll-spy (active nav link)
   5.  Scroll reveal (IntersectionObserver)
   6.  Scroll-to-top button
   7.  Hero — build bar chart
   8.  Hero — metric counter animation
   9.  Hero — agent feed cycling
   10. Pricing toggle (monthly / annual)
   11. Product section — agent step cycling
   12. Testimonials marquee (reduced-motion guard)
   13. Footer — dynamic copyright year
   ============================================================ */

const $ = (sel, scope = document) => scope.querySelector(sel);
const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];

/* ── 1. NAVBAR SCROLL STATE ─────────────────────────────────── */
(function initNavbarScroll() {
  const navbar = $('#navbar');
  if (!navbar) return;

  let ticking = false;
  const update = () => navbar.classList.toggle('scrolled', window.scrollY > 10);

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });

  update(); // run once on load
})();


/* ── 2. MOBILE MENU TOGGLE ──────────────────────────────────── */
(function initMobileMenu() {
  const btn  = $('#menuToggle');
  const menu = $('#mobileMenu');
  const links = $$('.mobile-nav-link');
  if (!btn || !menu) return;

  let open = false;

  const openMenu = () => {
    open = true;
    btn.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    menu.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    open = false;
    btn.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('hidden', '');
    document.body.style.overflow = '';
  };

  btn.addEventListener('click', () => open ? closeMenu() : openMenu());
  links.forEach(l => l.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) closeMenu(); });
  document.addEventListener('click', e => { if (open && !e.target.closest('.navbar')) closeMenu(); });
})();


/* ── 3. SMOOTH SCROLL ───────────────────────────────────────── */
(function initSmoothScroll() {
  const OFFSET = 64 + 16; // navbar height + breathing room

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - OFFSET, behavior: 'smooth' });
  });
})();


/* ── 4. SCROLL-SPY ──────────────────────────────────────────── */
(function initScrollSpy() {
  const sections = $$('section[id]');
  const links    = $$('.nav-link[href^="#"]');
  if (!sections.length || !links.length) return;

  let ticking = false;
  const update = () => {
    let activeId = null;
    sections.forEach(s => {
      if (s.getBoundingClientRect().top <= 80) activeId = s.id;
    });
    links.forEach(l => {
      const match = l.getAttribute('href').replace('#', '') === activeId;
      l.classList.toggle('nav-link--active', match);
      l.style.color = match ? 'var(--text)' : '';
    });
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { update(); ticking = false; }); ticking = true; }
  }, { passive: true });
})();


/* ══════════════════════════════════════════════════════════════
   ANIMATION SYSTEM — modules 5 onwards
   5.  Scroll reveal — multi-direction + stagger-children
   5b. Section header label wipe reveal
   6.  Scroll-to-top button
   6b. Scroll progress bar
   6c. Cursor trail (desktop only)
   6d. Magnetic buttons
   6e. Parallax on data-parallax elements
   6f. Hover shine auto-apply
══════════════════════════════════════════════════════════════ */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── 5. SCROLL REVEAL ───────────────────────────────────────── */
(function initScrollReveal() {
  if (reducedMotion) {
    $$('.reveal, .stagger-children, .section-header').forEach(el => {
      el.classList.add('visible');
    });
    return;
  }

  // Single shared observer — efficient, one callback for everything
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.10, rootMargin: '0px 0px -48px 0px' });

  // .reveal elements — all direction variants handled by CSS
  $$('.reveal').forEach(el => observer.observe(el));

  // .stagger-children containers — observer triggers CSS cascade
  $$('.stagger-children').forEach(el => observer.observe(el));

  // section-header — triggers the label wipe animation
  $$('.section-header').forEach(el => observer.observe(el));
})();


/* ── 5b. CHAR SPLIT AUTO-VISIBLE ────────────────────────────── */
(function initCharSplit() {
  // Hero headline already has .word spans — we just mark it visible
  // after fonts load so the animation fires cleanly
  if (reducedMotion) return;
  const el = document.getElementById('heroHeadline');
  if (!el) return;
  // Words are already in the DOM; add visible class after a short frame
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { el.classList.add('visible'); });
  });
})();


/* ── 6. SCROLL-TO-TOP BUTTON ────────────────────────────────── */
(function initScrollTop() {
  const btn = $('#scrollTopBtn');
  if (!btn) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const show = window.scrollY > 400;
        if (show) {
          btn.removeAttribute('hidden');
          requestAnimationFrame(() => btn.classList.add('visible'));
        } else {
          btn.classList.remove('visible');
          btn.addEventListener('transitionend', () => {
            if (!btn.classList.contains('visible')) btn.setAttribute('hidden', '');
          }, { once: true });
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();


/* ── 6b. SCROLL PROGRESS BAR ────────────────────────────────── */
(function initScrollProgress() {
  const bar = $('#scrollProgress');
  if (!bar || reducedMotion) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        const total    = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (total > 0 ? (scrolled / total) * 100 : 0) + '%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ── 6c. CURSOR TRAIL ───────────────────────────────────────── */
(function initCursorTrail() {
  const dot  = $('#cursorDot');
  const ring = $('#cursorRing');
  if (!dot || !ring) return;
  // Only on non-touch, non-reduced-motion desktop
  if (reducedMotion) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;
  let rafId;

  // Show on first move
  let visible = false;
  const show = () => {
    if (!visible) {
      visible = true;
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    }
  };

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    show();
    // Dot follows instantly
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  }, { passive: true });

  // Ring lags behind using lerp in rAF loop
  const lerp = (a, b, t) => a + (b - a) * t;
  const trackRing = () => {
    ringX = lerp(ringX, mouseX, 0.12);
    ringY = lerp(ringY, mouseY, 0.12);
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    rafId = requestAnimationFrame(trackRing);
  };
  trackRing();

  // State classes for interactive elements
  const LINK_SELECTORS = 'a, button, [role="button"], label, .tsm-card, .fc--glass, .pricing-card';
  const BTN_SELECTORS  = '.btn, .cta__submit, .footer__newsletter-btn';

  document.addEventListener('mouseover', e => {
    if (e.target.closest(BTN_SELECTORS)) {
      document.body.classList.add('cursor-on-btn');
      document.body.classList.remove('cursor-on-link');
    } else if (e.target.closest(LINK_SELECTORS)) {
      document.body.classList.add('cursor-on-link');
      document.body.classList.remove('cursor-on-btn');
    }
  }, { passive: true });

  document.addEventListener('mouseout', () => {
    document.body.classList.remove('cursor-on-link', 'cursor-on-btn');
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
    visible = false;
  }, { passive: true });

  document.addEventListener('mouseenter', show, { passive: true });
})();


/* ── 6d. MAGNETIC BUTTONS ───────────────────────────────────── */
(function initMagneticButtons() {
  if (reducedMotion) return;
  if (window.matchMedia('(hover: none)').matches) return;

  const MAG_STRENGTH = 0.35; // 0 = no pull, 1 = full pull

  $$('.btn--magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) * MAG_STRENGTH;
      const dy   = (e.clientY - cy) * MAG_STRENGTH;
      btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-2px) scale(1.015)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();


/* ── 6e. PARALLAX ───────────────────────────────────────────── */
(function initParallax() {
  if (reducedMotion) return;
  if (window.matchMedia('(hover: none)').matches) return;

  const els = $$('[data-parallax]');
  if (!els.length) return;

  let ticking = false;
  const update = () => {
    els.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.15;
      const rect  = el.getBoundingClientRect();
      const cy    = rect.top + rect.height / 2 - window.innerHeight / 2;
      el.style.transform = `translateY(${cy * speed}px)`;
    });
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
})();


/* ── 6f. AUTO HOVER-SHINE ON CARDS ─────────────────────────── */
(function initHoverShine() {
  if (reducedMotion) return;
  // Apply hover-shine to all glass cards and testimonial cards
  $$('.fc--glass, .tsm-card, .pricing-card, .product__visual-card').forEach(el => {
    el.classList.add('hover-shine');
  });
})();


/* ── 6g. BUTTON CLICK RIPPLE (global) ──────────────────────── */
(function initButtonRipples() {
  if (reducedMotion) return;

  document.addEventListener('click', e => {
    const btn = e.target.closest('.btn:not(.cta__submit)');
    if (!btn) return;

    // Don't double-ripple if CTA already has its own
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute;
      border-radius:50%;
      background:rgba(255,255,255,0.22);
      pointer-events:none;
      transform:scale(0);
      animation:btn-ripple-kf 0.5s ease-out forwards;
      width:80px; height:80px;
      left:${e.offsetX - 40}px;
      top:${e.offsetY  - 40}px;
    `;
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });

  // Inject keyframe once
  if (!document.getElementById('rippleStyle')) {
    const style = document.createElement('style');
    style.id = 'rippleStyle';
    style.textContent = `
      @keyframes btn-ripple-kf {
        0%   { transform: scale(0); opacity: 1; }
        100% { transform: scale(5); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
})();


/* ── 7. HERO — BUILD CHART BARS ─────────────────────────────── */
(function initChartBars() {
  const wrap = $('#chartBars');
  if (!wrap) return;

  const data = [38, 52, 45, 61, 58, 70, 65, 80, 74, 88, 82, 95];
  const max  = Math.max(...data);

  data.forEach((v, i) => {
    const bar = document.createElement('div');
    bar.className = 'chart__bar' + (i === data.length - 1 ? ' chart__bar--hi' : '');
    bar.style.height = Math.round((v / max) * 100) + '%';
    bar.style.animationDelay = (0.3 + i * 0.06).toFixed(2) + 's';
    wrap.appendChild(bar);
  });
})();


/* ── 8. HERO — METRIC COUNTER ANIMATION ─────────────────────── */
(function initMetricCounters() {
  const config = [
    { id: 'metricTasks', target: 847,  suffix: '',  decimals: 0 },
    { id: 'metricHrs',   target: 3.2,  suffix: 'k', decimals: 1 },
    { id: 'metricAcc',   target: 99.1, suffix: '%', decimals: 1 },
  ];

  function countUp(el, target, suffix, decimals, duration) {
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      const val      = target * eased;
      el.textContent = (decimals > 0 ? val.toFixed(decimals) : Math.round(val)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Delay start slightly so user sees the animation
  setTimeout(() => {
    config.forEach(({ id, target, suffix, decimals }) => {
      const el = document.getElementById(id);
      if (el) countUp(el, target, suffix, decimals, 1800);
    });
  }, 700);
})();


/* ── 9. HERO — AGENT FEED CYCLING ───────────────────────────── */
(function initAgentFeedCycle() {
  const steps = [
    { cls: 'done',    iconText: '✓', text: '<strong>Read</strong> Slack #q4-planning — 34 messages parsed',        time: '42s ago' },
    { cls: 'done',    iconText: '✓', text: '<strong>Summarised</strong> into 5 action items with owners',           time: '28s ago' },
    { cls: 'active',  iconText: '⟳', text: '<strong>Creating</strong> Jira tickets for each action item',           time: 'Now'     },
    { cls: 'pending', iconText: '○', text: 'Notify owners via Slack DM',                                            time: 'Pending approval' },
  ];

  const items = $$('.feed__item');
  if (!items.length) return;

  let activeIdx = 2;

  function refresh() {
    activeIdx = (activeIdx + 1) % steps.length;

    items.forEach((item, i) => {
      const step    = steps[i];
      const isCur   = i === activeIdx;
      const isDone  = i < activeIdx;
      const cls     = isDone ? 'done' : isCur ? 'active' : 'pending';

      item.className = `feed__item feed__item--${cls}`;

      const iconEl = item.querySelector('.feed__icon');
      const textEl = item.querySelector('.feed__text');
      const timeEl = item.querySelector('.feed__time');

      if (iconEl) { iconEl.className = `feed__icon feed__icon--${cls}`; iconEl.textContent = step.iconText; }
      if (textEl) { textEl.innerHTML = step.text + (isCur ? '<span class="cursor"></span>' : ''); }
      if (timeEl) { timeEl.textContent = isCur ? 'Now' : step.time; }
    });
  }

  setInterval(refresh, 3000);
})();


/* ── 10. PRICING TOGGLE ─────────────────────────────────────── */
(function initPricingToggle() {
  const toggle  = $('#billingToggle');
  const amounts = $$('.price__amount[data-monthly]');
  if (!toggle) return;

  let annual = false;

  toggle.addEventListener('click', () => {
    annual = !annual;
    toggle.setAttribute('aria-checked', annual ? 'true' : 'false');
    amounts.forEach(el => {
      const val = annual ? el.dataset.annual : el.dataset.monthly;
      if (val) el.textContent = val;
    });
  });
})();


/* ── 11. PRODUCT — AGENT STEP CYCLING ───────────────────────── */
(function initProductAgentCycle() {
  const section = $('#product');
  if (!section) return;

  const steps = section.querySelectorAll('.agent-step');
  if (steps.length < 2) return;

  let activeIdx = 2;
  let interval  = null;

  function cycle() {
    activeIdx = (activeIdx + 1) % steps.length;
    steps.forEach((step, i) => {
      step.classList.remove('agent-step--done', 'agent-step--active', 'agent-step--pending');
      if      (i < activeIdx)  step.classList.add('agent-step--done');
      else if (i === activeIdx) step.classList.add('agent-step--active');
      else                      step.classList.add('agent-step--pending');
    });
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        interval = interval || setInterval(cycle, 2000);
      } else {
        clearInterval(interval);
        interval = null;
      }
    });
  }, { threshold: 0.3 });

  observer.observe(section);
})();


/* ── 12. TESTIMONIALS — REDUCED MOTION GUARD ────────────────── */
(function initMarquee() {
  const track = $('#marqueeTrack');
  if (!track) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    track.style.animation = 'none';
  }
})();


/* ── 13. FOOTER — DYNAMIC YEAR ──────────────────────────────── */
(function initYear() {
  const el = $('#currentYear');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ══════════════════════════════════════════════════════════════
   FEATURES SECTION — dedicated JS modules
   14. Mouse-tracking glow spotlight on each glow-card
   15. Feature stats counter animation
   16. Subtle 3-D tilt on glass cards
   17. Orchestration diagram — cycle active node
══════════════════════════════════════════════════════════════ */

/* ── 14. GLOW-CARD MOUSE SPOTLIGHT ──────────────────────────── */
(function initGlowCards() {
  const cards = $$('.glow-card');
  if (!cards.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  cards.forEach(card => {
    const spotlight = card.querySelector('.glow-card__spotlight');
    if (!spotlight) return;

    // Read per-card glow colour (r,g,b from data attr)
    const gc = card.dataset.glowColor || '104,85,246';
    spotlight.style.setProperty('--gc', gc);

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      spotlight.style.setProperty('--mx', x + '%');
      spotlight.style.setProperty('--my', y + '%');
    });

    card.addEventListener('mouseleave', () => {
      // Reset to centre so re-enter fades in cleanly
      spotlight.style.setProperty('--mx', '50%');
      spotlight.style.setProperty('--my', '50%');
    });
  });
})();


/* ── 15. FEATURE STATS COUNTER ───────────────────────────────── */
(function initFeatureStats() {
  const stats = $$('.fstat__value');
  if (!stats.length) return;

  function countUp(el, target, duration) {
    const start = performance.now();
    function tick(now) {
      const p     = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Only fire once when the stats bar enters the viewport
  const statsBar = $('.features__stats');
  if (!statsBar) return;

  let fired = false;
  const obs = new IntersectionObserver(entries => {
    if (fired || !entries[0].isIntersecting) return;
    fired = true;
    stats.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      if (!isNaN(target)) countUp(el, target, 1600);
    });
  }, { threshold: 0.5 });

  obs.observe(statsBar);
})();


/* ── 16. GLASS CARD 3-D TILT ────────────────────────────────── */
(function initCardTilt() {
  const cards = $$('.fc--glass');
  if (!cards.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Disable on touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  const MAX_TILT = 6; // degrees

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2); // -1 to +1
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const tiltX  =  dy * MAX_TILT * -1;
      const tiltY  =  dx * MAX_TILT;
      card.style.transform = `translateY(-4px) perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


/* ── 17. ORCHESTRATION NODE ACTIVITY ────────────────────────── */
(function initOrchDiagram() {
  const diagram = $('#orchDiagram');
  if (!diagram) return;

  const pulses   = diagram.querySelectorAll('.orch-spoke__pulse');
  const statuses = diagram.querySelectorAll('.orch-node__status');

  // Statuses cycle: active → done → idle → active …
  const states = ['orch-node__status--active', 'orch-node__status--done', 'orch-node__status--idle'];

  let step = 0;
  const cycle = () => {
    statuses.forEach((dot, i) => {
      dot.className = 'orch-node__status ' + states[(i + step) % states.length];
    });
    step++;
  };

  // Only run when diagram is visible
  let interval = null;
  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      interval = interval || setInterval(cycle, 1800);
    } else {
      clearInterval(interval);
      interval = null;
    }
  }, { threshold: 0.3 });

  obs.observe(diagram);
})();

/* ══════════════════════════════════════════════════════════════
   WORKFLOW SECTION — JS Modules
   18. Tab switching + animated SVG progress line
   19. Typewriter effect (panel 2)
   20. Ship bar chart build (panel 4)
   21. Ship metric counters (panel 4)
══════════════════════════════════════════════════════════════ */

/* ── 18. WORKFLOW TABS ───────────────────────────────────────── */
(function initWorkflowTabs() {
  const tabs   = $$('.wf-tab');
  const panels = $$('.wf-panel');
  const line   = $('#wfProgressLine');
  if (!tabs.length || !panels.length) return;

  // Inject SVG gradient once
  const svg = $('.wf-tabs__line-svg');
  if (svg) {
    const ns   = 'http://www.w3.org/2000/svg';
    const defs = document.createElementNS(ns, 'defs');
    const grad = document.createElementNS(ns, 'linearGradient');
    grad.setAttribute('id', 'wfGrad');
    grad.setAttribute('x1', '0'); grad.setAttribute('y1', '0');
    grad.setAttribute('x2', '1'); grad.setAttribute('y2', '0');
    const s1 = document.createElementNS(ns, 'stop');
    s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', '#6855f6');
    const s2 = document.createElementNS(ns, 'stop');
    s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', '#22d3ee');
    grad.appendChild(s1); grad.appendChild(s2);
    defs.appendChild(grad); svg.prepend(defs);
  }

  function setProgress(idx) {
    if (!line) return;
    const pct    = idx === 0 ? 0 : idx / (tabs.length - 1);
    line.style.strokeDashoffset = 1000 - 1000 * pct;
  }

  function activateTab(index) {
    tabs.forEach((t, i) => {
      const on = i === index;
      t.classList.toggle('wf-tab--active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach((p, i) => {
      const on = i === index;
      p.classList.toggle('wf-panel--active', on);
      on ? p.removeAttribute('hidden') : p.setAttribute('hidden', '');
    });
    setProgress(index);
    if (index === 1) startTypewriter();
    if (index === 3) { buildShipBars(); startShipCounters(); }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(i));
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); const n=(i+1)%tabs.length; activateTab(n); tabs[n].focus(); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); const n=(i-1+tabs.length)%tabs.length; activateTab(n); tabs[n].focus(); }
    });
  });

  setProgress(0);

  // Auto-advance when workflow section first enters view
  const section = $('#workflow');
  if (!section) return;
  let played = false;
  const obs = new IntersectionObserver(entries => {
    if (played || !entries[0].isIntersecting) return;
    played = true;
    let i = 0;
    const advance = () => { activateTab(i++); if (i < tabs.length) setTimeout(advance, 2000); };
    setTimeout(advance, 500);
  }, { threshold: 0.35 });
  obs.observe(section);
})();


/* ── 19. TYPEWRITER (panel 2) ────────────────────────────────── */
let _twRunning = false;
function startTypewriter() {
  if (_twRunning) return;
  _twRunning = true;
  const el = $('#promptText');
  if (!el) return;
  const msg = 'Every morning, read #standup in Slack, summarise blockers and action items, post the summary to our Notion sprint page, and create a Jira ticket for each blocker.';
  let i = 0;
  el.textContent = '';
  const tick = () => {
    if (i < msg.length) { el.textContent += msg[i++]; setTimeout(tick, i < 50 ? 36 : 20); }
  };
  tick();
}


/* ── 20. SHIP BAR CHART ─────────────────────────────────────── */
let _shipBarsBuilt = false;
function buildShipBars() {
  if (_shipBarsBuilt) return;
  _shipBarsBuilt = true;
  const wrap = $('#shipBars');
  if (!wrap) return;
  const vals = [5,7,6,8,7,9,8,10,9,11,10,12];
  const max  = Math.max(...vals);
  vals.forEach((v, i) => {
    const b = document.createElement('div');
    b.className = 'wvs__bar' + (i === vals.length - 1 ? ' wvs__bar--hi' : '');
    b.style.height = Math.round(v / max * 100) + '%';
    b.style.setProperty('--d', (i * 0.045) + 's');
    wrap.appendChild(b);
  });
}


/* ── 21. SHIP METRIC COUNTERS ────────────────────────────────── */
let _shipDone = false;
function startShipCounters() {
  if (_shipDone) return;
  _shipDone = true;
  function cu(el, tgt, suf, dec, dur) {
    if (!el) return;
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      const v = tgt * (1 - Math.pow(1 - p, 3));
      el.textContent = (dec ? v.toFixed(dec) : Math.round(v)) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  setTimeout(() => {
    cu($('#shipVal1'), 47,   '',  0, 1400);
    cu($('#shipVal2'), 18,   'h', 0, 1600);
    cu($('#shipVal3'), 99.1, '%', 1, 1800);
  }, 300);
}


/* ══════════════════════════════════════════════════════════════
   CTA SECTION — JS Modules
   22. Particle canvas animation
   23. Email form — validation, ripple, success state
══════════════════════════════════════════════════════════════ */

/* ── 22. PARTICLE CANVAS ─────────────────────────────────────── */
(function initCtaParticles() {
  const canvas = document.getElementById('ctaCanvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles, raf;

  // Palette from design tokens
  const COLORS = [
    'rgba(104,85,246,VAL)',
    'rgba(34,211,238,VAL)',
    'rgba(167,139,250,VAL)',
    'rgba(52,211,153,VAL)',
  ];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width  = rect.width;
    H = canvas.height = rect.height;
  }

  function mkParticle() {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return {
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.8 + 0.4,
      vx:   (Math.random() - 0.5) * 0.35,
      vy:   (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.6 + 0.1,
      da:   (Math.random() - 0.5) * 0.004,
      color,
    };
  }

  function init() {
    resize();
    const count = Math.min(Math.floor((W * H) / 8000), 90);
    particles = Array.from({ length: count }, mkParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha += p.da;
      if (p.alpha <= 0.05 || p.alpha >= 0.75) p.da *= -1;
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace('VAL', p.alpha.toFixed(2));
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }

  // Only run when CTA is visible
  const section = document.getElementById('cta');
  let running = false;
  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !running) {
      running = true;
      init();
      draw();
    } else if (!entries[0].isIntersecting && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }, { threshold: 0.1 });
  if (section) obs.observe(section);

  window.addEventListener('resize', () => {
    if (running) { resize(); }
  }, { passive: true });
})();


/* ── 23. CTA FORM — VALIDATION + RIPPLE + SUCCESS ────────────── */
(function initCtaForm() {
  const form    = document.getElementById('ctaForm');
  const input   = document.getElementById('ctaEmail');
  const errorEl = document.getElementById('ctaError');
  const submit  = document.getElementById('ctaSubmit');
  const ripple  = document.getElementById('ctaRipple');
  const success = document.getElementById('ctaSuccess');
  if (!form || !input) return;

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  }

  function showError(msg) {
    input.classList.add('cta__input--error');
    errorEl.textContent = msg;
    errorEl.classList.add('visible');
  }

  function clearError() {
    input.classList.remove('cta__input--error');
    errorEl.classList.remove('visible');
    setTimeout(() => { errorEl.textContent = ''; }, 200);
  }

  input.addEventListener('input', () => {
    if (input.value) clearError();
  });

  // Ripple on click
  submit.addEventListener('click', e => {
    const rect = submit.getBoundingClientRect();
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top  = (e.clientY - rect.top)  + 'px';
    ripple.classList.remove('ripple-go');
    void ripple.offsetWidth; // force reflow
    ripple.classList.add('ripple-go');
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    clearError();

    const val = input.value.trim();

    if (!val) {
      showError('Please enter your work email.');
      input.focus();
      return;
    }
    if (!isValidEmail(val)) {
      showError('That doesn\'t look like a valid email address.');
      input.focus();
      return;
    }

    // Simulate async submission
    submit.disabled = true;
    submit.style.opacity = '0.7';
    submit.querySelector('.cta__submit-text').textContent = 'Sending…';

    setTimeout(() => {
      form.setAttribute('hidden', '');
      success.removeAttribute('hidden');
    }, 900);
  });
})();


/* ══════════════════════════════════════════════════════════════
   FOOTER — JS Module
   24. Newsletter mini-form (footer)
══════════════════════════════════════════════════════════════ */
(function initFooterNewsletter() {
  const form    = document.getElementById('footerNewsletterForm');
  const input   = document.getElementById('footerEmail');
  const success = document.getElementById('footerNlSuccess');
  if (!form || !input) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      input.style.borderColor = 'rgba(248,113,113,0.5)';
      input.focus();
      return;
    }
    input.style.borderColor = '';
    // Simulate success
    setTimeout(() => {
      form.setAttribute('hidden', '');
      success.removeAttribute('hidden');
    }, 600);
  });

  input.addEventListener('input', () => {
    input.style.borderColor = '';
  });
})();