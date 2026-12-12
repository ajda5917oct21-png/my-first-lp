/* =========================================================
   CAFÉ MORI — script.js
   ========================================================= */
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const toTop = document.getElementById('toTop');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile navigation ---------- */
  const setNav = (open) => {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  navToggle.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setNav(false);
  });

  /* ---------- Smooth scroll (with fixed-header offset) ---------- */
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const smoothScrollTo = (targetY, duration = 900) => {
    if (prefersReduced) {
      window.scrollTo(0, targetY);
      return;
    }
    const startY = window.scrollY;
    const diff = targetY - startY;
    let start = null;
    const step = (ts) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      window.scrollTo({ top: startY + diff * easeInOutCubic(progress), behavior: 'instant' });
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  document.querySelectorAll('a[data-scroll][href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      setNav(false);
      const offset = id === '#hero' ? 0 : header.offsetHeight - 1;
      const y = target.getBoundingClientRect().top + window.scrollY - offset;
      smoothScrollTo(Math.max(0, y));
      history.replaceState(null, '', id);
    });
  });

  toTop.addEventListener('click', () => smoothScrollTo(0));

  /* ---------- Header state & back-to-top ---------- */
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    toTop.classList.toggle('is-visible', y > window.innerHeight * 0.8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Current section highlight ---------- */
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = [...navLinks]
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        navLinks.forEach((l) => l.classList.toggle('is-current', l.getAttribute('href') === id));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el, i) => {
    // stagger siblings slightly
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    revealObserver.observe(el);
  });

  /* ---------- Menu tabs ---------- */
  const tabs = document.querySelectorAll('.menu__tab');
  const panels = document.querySelectorAll('.menu__panel');

  const activateTab = (tab) => {
    const name = tab.dataset.tab;
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });
    panels.forEach((p) => {
      const active = p.dataset.panel === name;
      p.hidden = !active;
      p.classList.toggle('is-active', active);
      if (active) p.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      activateTab(next);
    });
  });

  /* ---------- Open / closed status ---------- */
  const statusEl = document.getElementById('openStatus');
  const updateStatus = () => {
    const now = new Date();
    const day = now.getDay(); // 0: Sun ... 3: Wed
    const minutes = now.getHours() * 60 + now.getMinutes();
    const isWeekend = day === 0 || day === 6;
    const [open, close] = isWeekend ? [9 * 60, 18 * 60] : [8 * 60, 19 * 60];

    if (day === 3) {
      statusEl.textContent = '本日は定休日です';
      statusEl.classList.remove('is-open');
    } else if (minutes >= open && minutes < close) {
      statusEl.textContent = `ただいま営業中（${close / 60}:00 まで）`;
      statusEl.classList.add('is-open');
    } else {
      statusEl.textContent = minutes < open ? `本日は ${open / 60}:00 から営業します` : '本日の営業は終了しました';
      statusEl.classList.remove('is-open');
    }
  };
  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  /* ---------- Contact form validation ---------- */
  const contactForm = document.getElementById('contactForm');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const fieldRules = [
    {
      input: document.getElementById('contactName'),
      validate: (v) => (v ? '' : 'お名前を入力してください'),
    },
    {
      input: document.getElementById('contactEmail'),
      validate: (v) => {
        if (!v) return 'メールアドレスを入力してください';
        if (!EMAIL_RE.test(v)) return 'メールアドレスの形式が正しくありません（例：example@mori.cafe）';
        return '';
      },
    },
    {
      input: document.getElementById('contactMessage'),
      validate: (v) => (v ? '' : 'お問い合わせ内容を入力してください'),
    },
  ];

  const checkField = ({ input, validate }) => {
    const message = validate(input.value.trim());
    const errorEl = document.getElementById(input.getAttribute('aria-describedby'));
    errorEl.textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  };

  const clearField = ({ input }) => {
    input.removeAttribute('aria-invalid');
    document.getElementById(input.getAttribute('aria-describedby')).textContent = '';
  };

  // Once a field has been flagged, re-check it live as the user corrects it.
  fieldRules.forEach((rule) => {
    rule.input.addEventListener('input', () => {
      if (rule.input.hasAttribute('aria-invalid')) checkField(rule);
    });
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = fieldRules.map(checkField);
    const firstInvalid = fieldRules.find((_, i) => !results[i]);
    if (firstInvalid) {
      firstInvalid.input.focus();
      return;
    }
    alert('送信しました');
    contactForm.reset();
    fieldRules.forEach(clearField);
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
