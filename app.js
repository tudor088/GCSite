// ==============================
// Navbar & Dropdown Interactions
// ==============================

// Elements
const burgerBtn   = document.getElementById('burger-btn');
const navbarRight = document.getElementById('navbar-right');
const navLinks    = navbarRight.querySelectorAll('a, button.nav-link');
const mdUp        = window.matchMedia('(min-width: 768px)');

// Dropdown (Departamente)
const depItem   = document.querySelector('.has-dropdown');
const depToggle = document.querySelector('.has-dropdown > .dropdown-toggle');

// ---------- Mobile menu helpers

function closeAllSubmenus() {
  document.querySelectorAll('.has-dropdown').forEach(li => li.classList.remove('open'));
  document.querySelectorAll('.dropdown-toggle').forEach(btn => btn.setAttribute('aria-expanded', 'false'));
}

function openMenu() {
  navbarRight.classList.add('show');
  burgerBtn.classList.add('open');
  burgerBtn.setAttribute('aria-expanded', 'true');
  navbarRight.style.maxHeight = navbarRight.scrollHeight + 'px';
}

function closeMenu() {
  navbarRight.style.maxHeight = navbarRight.scrollHeight + 'px';
  // force reflow
  // eslint-disable-next-line no-unused-expressions
  navbarRight.offsetHeight;
  navbarRight.style.maxHeight = '0px';

  navbarRight.classList.remove('show');
  burgerBtn.classList.remove('open');
  burgerBtn.setAttribute('aria-expanded', 'false');

  closeAllSubmenus();
}

function toggleMenu(force) {
  const isOpen   = navbarRight.classList.contains('show');
  const willOpen = typeof force === 'boolean' ? force : !isOpen;
  willOpen ? openMenu() : closeMenu();
}

// ---------- Event wiring (mobile)

burgerBtn.addEventListener('click', () => toggleMenu());

// Close on link click (except tapping the Departamente toggle on mobile)
navLinks.forEach(el => {
  el.addEventListener('click', () => {
    if (el === depToggle && !mdUp.matches) return;
    closeMenu();
  });
});

// Resize to desktop: clear inline height + close
mdUp.addEventListener('change', (e) => {
  if (e.matches) {
    navbarRight.style.maxHeight = '';
    closeMenu();
  }
});

// ESC closes menu
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});

// Click outside to close (mobile)
document.addEventListener('click', (e) => {
  const inside = e.target.closest('.navbar');
  if (!inside && navbarRight.classList.contains('show') && !mdUp.matches) {
    closeMenu();
  }
});

/* ============================
   Departamente dropdown logic
   - Desktop: opens via CSS (hover/focus)
   - Mobile: tap to toggle class "open"
   ============================ */
if (depToggle && depItem) {
  depToggle.addEventListener('click', (e) => {
    if (mdUp.matches) return; // only handle on mobile
    e.preventDefault();
    const willOpen = !depItem.classList.contains('open');
    depItem.classList.toggle('open', willOpen);
    depToggle.setAttribute('aria-expanded', String(willOpen));
    if (navbarRight.classList.contains('show')) {
      navbarRight.style.maxHeight = navbarRight.scrollHeight + 'px';
    }
  });

  // Keyboard toggle support (Enter/Space)
  depToggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const willOpen = !depItem.classList.contains('open');
      depItem.classList.toggle('open', willOpen);
      depToggle.setAttribute('aria-expanded', String(willOpen));
      if (navbarRight.classList.contains('show')) {
        navbarRight.style.maxHeight = navbarRight.scrollHeight + 'px';
      }
    }
  });
}

// ====== Smart navbar: hide after 500ms when scrolling down; show on scroll up or top hover ======
(() => {
  const wrapper = document.querySelector('.navbar-wrapper');
  const bar     = document.querySelector('.navbar');
  const spacer  = document.getElementById('nav-spacer');
  const hotzone = document.getElementById('nav-hover-zone');

  if (!wrapper || !bar || !spacer || !hotzone) return;

  // --- config
  const HIDE_DELAY_MS = 8; // delay before hiding after scrolling down

  // measure + keep layout stable
  function syncNavHeight() {
    const h = bar.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--nav-h', `${h}px`);
    spacer.style.height = `${h}px`;
  }
  syncNavHeight();
  window.addEventListener('resize', syncNavHeight);

  let lastY = window.scrollY;
  let ticking = false;
  let hideTimer = null;

  function showNav() {
    clearTimeout(hideTimer);
    bar.classList.remove('navbar--hidden');
  }

  function hideNavImmediate() {
    if (window.scrollY <= 8) { showNav(); return; } // never hide at very top
    bar.classList.add('navbar--hidden');
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideNavImmediate, HIDE_DELAY_MS);
  }

  // Scroll logic: schedule hide when scrolling down, show immediately when scrolling up
  function onScroll() {
    const y = window.scrollY;
    const delta = y - lastY;

    if (Math.abs(delta) > 4) {
      if (delta > 0) {
        scheduleHide();
      } else {
        showNav();
      }
      lastY = y;
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  // Hotzone hover or interacting with navbar → show now & cancel any pending hide
  hotzone.addEventListener('mouseenter', showNav);
  wrapper.addEventListener('mouseenter', showNav);
  wrapper.addEventListener('focusin', showNav);

  // Escape also reveals
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showNav(); });

  // Ensure visible at start/top
  if (window.scrollY <= 8) showNav();
})();

/* ==========================================
   Hero rotating word (per-letter animation)
   ========================================== */
(() => {
  const el = document.getElementById('hero-rotating');
  if (!el) return;

  const words = [
    { text: 'educație',   cls: 'hl-blue'   },
    { text: 'siguranță',  cls: 'hl-green'  },
    { text: 'inovație',   cls: 'hl-red'    },
    { text: 'excelență',  cls: 'hl-yellow' }
  ];

  let i = 0;
  let playing = false;

  // create spans for letters with outgoing animation
  function animateTo(next) {
    if (playing) return;
    playing = true;

    const currentLetters = Array.from(el.querySelectorAll('.letter'));
    // mark current letters as "out" with stagger
    currentLetters.forEach((span, idx) => {
      requestAnimationFrame(() => {
        setTimeout(() => span.classList.add('out'), idx * 35);
      });
    });

    // after a small lead, replace content and animate in
    const startInAfter = Math.max(120, currentLetters.length * 18);
    setTimeout(() => {
      // set class for color theme
      el.classList.remove('hl-blue','hl-green','hl-red','hl-yellow');
      el.classList.add(next.cls);

      // rebuild letters
      el.innerHTML = '';
      next.text.split('').forEach((ch, idx) => {
        const s = document.createElement('span');
        s.className = 'letter';
        s.textContent = ch;
        el.appendChild(s);

        // staggered "in"
        requestAnimationFrame(() => {
          setTimeout(() => s.classList.add('in'), idx * 45);
        });
      });

      // allow next transition after animation completes
      const totalIn = next.text.length * 45 + 520;
      setTimeout(() => { playing = false; }, totalIn);
    }, startInAfter);
  }

  // initialize letters for first word
  function setInitial(word) {
    el.classList.add(word.cls);
    el.innerHTML = '';
    word.text.split('').forEach((ch) => {
      const s = document.createElement('span');
      s.className = 'letter in';
      s.textContent = ch;
      el.appendChild(s);
    });
  }

  setInitial(words[0]);

  // cycle through words
  function loop() {
    i = (i + 1) % words.length;
    animateTo(words[i]);
    // display time per word
    const dwell = 5000; // ms the word stays visible before changing
    setTimeout(loop, dwell);
  }

  // start after a moment so users see the first word
  setTimeout(loop, 1800);
})();
