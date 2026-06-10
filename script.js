/* =========================================================
   DERAILED — script.js
   Hybrid Motion (vanilla) + native JS
   ========================================================= */

import {
  animate,
  inView,
  stagger,
  scroll,
} from 'https://cdn.jsdelivr.net/npm/motion@11.18.0/+esm';

document.documentElement.classList.add('motion-ready');

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeOut = [0.16, 1, 0.3, 1];

/* =========================================================
   1. STICKY HEADER + SCROLL PROGRESS
   ========================================================= */
const header = document.getElementById('header');
const scrollProgress = document.getElementById('scrollProgress');

const onScroll = () => {
  const y = window.scrollY;
  if (y > 60) header.classList.add('is-scrolled');
  else header.classList.remove('is-scrolled');

  if (scrollProgress) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (y / docHeight) * 100 : 0;
    scrollProgress.style.setProperty('--p', pct + '%');
  }
};
document.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* =========================================================
   2. MOBILE NAV
   ========================================================= */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

const closeMobileNav = () => {
  hamburger.classList.remove('is-active');
  mobileNav.classList.remove('is-open');
  mobileNav.setAttribute('aria-hidden', 'true');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

hamburger.addEventListener('click', () => {
  const isOpen = mobileNav.classList.contains('is-open');
  if (isOpen) {
    closeMobileNav();
  } else {
    hamburger.classList.add('is-active');
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
});

mobileNav.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', closeMobileNav);
});

/* =========================================================
   3. CUSTOM CURSOR
   ========================================================= */
const cursor = document.querySelector('.cursor');
const dot = cursor.querySelector('.cursor__dot');
const ring = cursor.querySelector('.cursor__ring');
const isTouch = matchMedia('(hover: none)').matches || window.innerWidth < 900;

if (!isTouch && cursor) {
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  const render = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    requestAnimationFrame(render);
  };
  render();

  document.addEventListener('mouseleave', () => (cursor.style.opacity = '0'));
  document.addEventListener('mouseenter', () => (cursor.style.opacity = '1'));

  const setCursorMode = (mode) => {
    cursor.classList.remove('is-link', 'is-cta', 'is-card', 'is-artist');
    if (mode) cursor.classList.add(`is-${mode}`);
  };

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    const mode = el.getAttribute('data-cursor');
    el.addEventListener('mouseenter', () => setCursorMode(mode));
    el.addEventListener('mouseleave', () => setCursorMode(null));
  });
} else if (cursor) {
  cursor.style.display = 'none';
}

/* =========================================================
   4. HERO ENTRANCE — Letter-by-letter spring stagger (Motion)
   ========================================================= */
if (!reduceMotion) {
  // Letter-by-letter springs
  animate(
    '.hero__letter',
    { opacity: [0, 1], y: ['110%', '0%'] },
    {
      delay: (i) => 0.3 + i * 0.06,
      type: 'spring',
      stiffness: 90,
      damping: 14,
    }
  );

  // Secondary hero elements fade-in
  animate(
    '.hero-fade',
    { opacity: [0, 1], y: [24, 0] },
    {
      delay: (i) => 1.1 + i * 0.15,
      duration: 0.9,
      ease: easeOut,
    }
  );
} else {
  document.querySelectorAll('.hero__letter, .hero-fade').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

/* =========================================================
   5. SCROLL REVEALS — Motion inView() with stagger
   ========================================================= */
const revealSelector = '.reveal';
const revealEls = document.querySelectorAll(revealSelector);

if (reduceMotion) {
  revealEls.forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
} else {
  // Group reveals by parent section so stagger feels coherent
  const groups = new Map();
  revealEls.forEach((el) => {
    const section = el.closest('section') || document.body;
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push(el);
  });

  groups.forEach((els, section) => {
    inView(
      section,
      () => {
        animate(
          els,
          { opacity: [0, 1], y: [30, 0] },
          {
            delay: stagger(0.08),
            duration: 0.9,
            ease: easeOut,
          }
        );
      },
      { amount: 0.1, margin: '0px 0px -80px 0px' }
    );
  });
}

/* =========================================================
   6. BUTTONS — Spring physics on hover & tap (Motion)
   ========================================================= */
document.querySelectorAll('.btn').forEach((btn) => {
  const isPrimary = btn.classList.contains('btn--primary') || btn.classList.contains('btn--mega');

  btn.addEventListener('mouseenter', () => {
    animate(
      btn,
      { y: isPrimary ? -4 : -2, scale: 1.02 },
      { type: 'spring', stiffness: 400, damping: 20 }
    );
  });
  btn.addEventListener('mouseleave', () => {
    animate(
      btn,
      { y: 0, scale: 1 },
      { type: 'spring', stiffness: 300, damping: 22 }
    );
  });
  btn.addEventListener('mousedown', () => {
    animate(btn, { scale: 0.96 }, { duration: 0.1 });
  });
  btn.addEventListener('mouseup', () => {
    animate(btn, { scale: 1.02 }, { type: 'spring', stiffness: 400, damping: 17 });
  });
});

/* =========================================================
   6b. MAGNETIC CTAs — cursor attracts primary buttons (Motion)
   ========================================================= */
if (!isTouch && !reduceMotion) {
  const magneticEls = document.querySelectorAll('.btn--primary, .btn--mega, .nav__cta');
  magneticEls.forEach((el) => {
    const strength = el.classList.contains('btn--mega') ? 0.18 : 0.25;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
      animate(el, { x, y: y - 2 }, { type: 'spring', stiffness: 200, damping: 18 });
    });
    el.addEventListener('mouseleave', () => {
      animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 200, damping: 22 });
    });
  });
}

/* =========================================================
   7. PARCOURS CARDS — Icon spring on hover (Motion)
   ========================================================= */
document.querySelectorAll('.card').forEach((card) => {
  const icon = card.querySelector('.card__icon');
  const num = card.querySelector('.card__num');
  if (!icon) return;

  card.addEventListener('mouseenter', () => {
    animate(icon, { scale: 1.15, rotate: -6 }, { type: 'spring', stiffness: 200, damping: 12 });
    if (num) animate(num, { x: 6 }, { type: 'spring', stiffness: 300, damping: 18 });
  });
  card.addEventListener('mouseleave', () => {
    animate(icon, { scale: 1, rotate: 0 }, { type: 'spring', stiffness: 200, damping: 14 });
    if (num) animate(num, { x: 0 }, { type: 'spring', stiffness: 300, damping: 18 });
  });
});

/* =========================================================
   8. ARTISTS — Image zoom + IG reveal spring (Motion)
   ========================================================= */
document.querySelectorAll('.artist').forEach((artist) => {
  const img = artist.querySelector('.artist__img img');
  const ig = artist.querySelector('.artist__ig');
  const info = artist.querySelector('.artist__info');

  artist.addEventListener('mouseenter', () => {
    if (img) animate(img, { scale: 1.1 }, { duration: 0.7, ease: easeOut });
    if (ig) animate(ig, { opacity: 1, y: 0 }, { type: 'spring', stiffness: 300, damping: 20 });
    if (info) animate(info, { y: -6 }, { type: 'spring', stiffness: 200, damping: 18 });
  });
  artist.addEventListener('mouseleave', () => {
    if (img) animate(img, { scale: 1 }, { duration: 0.7, ease: easeOut });
    if (ig) animate(ig, { opacity: 0, y: 8 }, { duration: 0.25 });
    if (info) animate(info, { y: 0 }, { type: 'spring', stiffness: 200, damping: 18 });
  });
});

/* =========================================================
   9. HERO BACKGROUND PARALLAX — scroll-linked (Motion)
   ========================================================= */
if (!reduceMotion) {
  const heroBg = document.querySelector('.hero__bg img');
  const heroSection = document.querySelector('.hero');
  if (heroBg && heroSection) {
    scroll(
      animate(heroBg, { y: ['0%', '18%'] }, { ease: 'linear' }),
      { target: heroSection, offset: ['start start', 'end start'] }
    );
  }
}

/* =========================================================
   10. COUNTDOWN — Saturday October 3rd, 2026 — 14:00 CET
   ========================================================= */
const countdownNum = document.getElementById('countdownNum');
if (countdownNum) {
  const eventDate = new Date('2026-10-03T14:00:00+02:00');
  const updateCountdown = () => {
    const now = new Date();
    const diffMs = eventDate - now;
    if (diffMs <= 0) {
      countdownNum.textContent = '00';
      const label = document.querySelector('.hero__countdown-label');
      if (label) label.textContent = "c'est aujourd'hui";
      return;
    }
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    countdownNum.textContent = String(days).padStart(2, '0');
  };
  updateCountdown();
  setInterval(updateCountdown, 1000 * 60 * 60);
}

/* =========================================================
   11. FORM SUBMISSION with spring feedback (Motion)
   ========================================================= */
const form = document.getElementById('form');
const success = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const firstname = form.querySelector('#firstname');
    const email = form.querySelector('#email');
    const parcours = form.querySelector('input[name="parcours"]:checked');

    let valid = true;
    [firstname, email].forEach((input) => input.classList.remove('is-error'));

    if (!firstname.value.trim()) {
      firstname.classList.add('is-error');
      animate(firstname, { x: [0, -10, 10, -10, 10, 0] }, { duration: 0.45 });
      valid = false;
    }
    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.classList.add('is-error');
      animate(email, { x: [0, -10, 10, -10, 10, 0] }, { duration: 0.45 });
      valid = false;
    }
    if (!parcours) {
      const boxes = form.querySelectorAll('.radio__box');
      boxes.forEach((b) => {
        b.style.borderColor = 'var(--provelo)';
        setTimeout(() => (b.style.borderColor = ''), 1600);
      });
      animate(form.querySelector('.form__radios'), { x: [0, -8, 8, -8, 8, 0] }, { duration: 0.45 });
      valid = false;
    }

    if (!valid) {
      const firstError = form.querySelector('.is-error');
      if (firstError) firstError.focus();
      return;
    }

    success.classList.add('is-active');
    form.querySelector('button[type="submit"]').setAttribute('disabled', 'true');

    animate(
      success,
      { opacity: [0, 1], scale: [0.92, 1] },
      { type: 'spring', stiffness: 260, damping: 18 }
    );

    setTimeout(() => {
      form.reset();
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 200);
  });

  form.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => input.classList.remove('is-error'));
  });
}

/* =========================================================
   11b. STICKY FLOATING RSVP — show after hero, hide on inscription
   ========================================================= */
const stickyCta = document.getElementById('stickyCta');
const heroSectionEl = document.getElementById('hero');
const inscriptionSection = document.getElementById('inscription');

if (stickyCta && 'IntersectionObserver' in window) {
  let heroOut = false;
  let inscriptionIn = false;

  const updateSticky = () => {
    if (heroOut && !inscriptionIn) stickyCta.classList.add('is-visible');
    else stickyCta.classList.remove('is-visible');
  };

  new IntersectionObserver((entries) => {
    heroOut = !entries[0].isIntersecting;
    updateSticky();
  }, { threshold: 0.05 }).observe(heroSectionEl);

  new IntersectionObserver((entries) => {
    inscriptionIn = entries[0].isIntersecting;
    updateSticky();
  }, { threshold: 0.15 }).observe(inscriptionSection);
}

/* =========================================================
   12. SMOOTH SCROLL with header offset
   ========================================================= */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href === '#' || href.length < 2) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 40;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
