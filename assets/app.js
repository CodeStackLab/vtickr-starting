(function () {
  const THEME_KEY = 'vtickr_theme';
  const CONSENT_KEY = 'vtickr_consent_v2';

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(isDark));
      const label = btn.querySelector('.theme-label');
      if (label) label.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(saved);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    }
  }

  function initNav() {
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('primary-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  function updateGoogleConsent(prefs) {
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'update', {
      ad_storage: prefs.ads ? 'granted' : 'denied',
      ad_user_data: prefs.ads ? 'granted' : 'denied',
      ad_personalization: prefs.personalized ? 'granted' : 'denied',
      analytics_storage: prefs.analytics ? 'granted' : 'denied'
    });
  }

  function saveConsent(prefs) {
    const record = { ...prefs, updatedAt: new Date().toISOString(), version: 2 };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
    updateGoogleConsent(record);
    const banner = document.getElementById('vtickr-cmp-banner');
    const modal = document.getElementById('vtickr-cmp-modal');
    if (banner) banner.classList.remove('open');
    if (modal) modal.classList.remove('open');
  }

  function openCmpModal() {
    const modal = document.getElementById('vtickr-cmp-modal');
    if (!modal) return;
    let current = { ads: false, personalized: false, analytics: false };
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (raw) current = JSON.parse(raw);
    } catch (_) {}
    const adsEl = document.getElementById('cmp-ads');
    const persEl = document.getElementById('cmp-personalized');
    const anaEl = document.getElementById('cmp-analytics');
    if (adsEl) adsEl.checked = Boolean(current.ads);
    if (persEl) persEl.checked = Boolean(current.personalized);
    if (anaEl) anaEl.checked = Boolean(current.analytics);
    modal.classList.add('open');
  }

  function initCmp() {
    const banner = document.getElementById('vtickr-cmp-banner');
    if (!banner) return;

    let saved = null;
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {}

    if (saved) {
      updateGoogleConsent(saved);
    } else if (!sessionStorage.getItem('vtickr_cmp_later')) {
      banner.classList.add('open');
    }

    document.getElementById('cmp-accept-all')?.addEventListener('click', () => {
      saveConsent({ ads: true, personalized: true, analytics: true });
    });
    document.getElementById('cmp-reject-all')?.addEventListener('click', () => {
      saveConsent({ ads: false, personalized: false, analytics: false });
    });
    document.getElementById('cmp-later')?.addEventListener('click', () => {
      try { sessionStorage.setItem('vtickr_cmp_later', '1'); } catch (_) {}
      banner.classList.remove('open');
    });
    document.getElementById('cmp-customize')?.addEventListener('click', openCmpModal);
    document.getElementById('footer-cmp-trigger')?.addEventListener('click', openCmpModal);
    document.getElementById('cmp-modal-close')?.addEventListener('click', () => {
      document.getElementById('vtickr-cmp-modal')?.classList.remove('open');
    });
    document.getElementById('cmp-save-prefs')?.addEventListener('click', () => {
      saveConsent({
        ads: Boolean(document.getElementById('cmp-ads')?.checked),
        personalized: Boolean(document.getElementById('cmp-personalized')?.checked),
        analytics: Boolean(document.getElementById('cmp-analytics')?.checked)
      });
    });
  }

  function initBlogFilters() {
    const buttons = document.querySelectorAll('.filter-pill[data-category]');
    const cards = Array.from(document.querySelectorAll('.post-card[data-category]'));
    const searchInput = document.getElementById('blog-search');
    if (!buttons.length || !cards.length) return;

    const PER_PAGE = 9;
    let activeCategory = 'all';
    let searchQuery = '';
    let currentPage = 1;

    let nav = document.getElementById('blog-pagination');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'blog-pagination';
      nav.className = 'pagination';
      nav.setAttribute('aria-label', 'Blog pagination');
      cards[0].parentElement.insertAdjacentElement('afterend', nav);
    }

    function render() {
      const q = searchQuery.trim().toLowerCase();
      const matching = cards.filter((c) => {
        const catMatch = activeCategory === 'all' || c.dataset.category === activeCategory;
        if (!catMatch) return false;
        if (!q) return true;
        return (c.textContent || '').toLowerCase().includes(q);
      });
      const totalPages = Math.max(1, Math.ceil(matching.length / PER_PAGE));
      if (currentPage > totalPages) currentPage = totalPages;
      const start = (currentPage - 1) * PER_PAGE;
      const visibleSet = new Set(matching.slice(start, start + PER_PAGE));

      cards.forEach((c) => c.classList.toggle('hidden', !visibleSet.has(c)));

      nav.innerHTML = '';
      if (totalPages <= 1) return;

      const makeBtn = (label, page, disabled, isCurrent) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'page-btn';
        b.textContent = label;
        if (disabled) b.disabled = true;
        if (isCurrent) b.setAttribute('aria-current', 'page');
        b.addEventListener('click', () => {
          currentPage = page;
          render();
          document.querySelector('.filter-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return b;
      };

      nav.appendChild(makeBtn('Prev', currentPage - 1, currentPage === 1, false));
      for (let i = 1; i <= totalPages; i++) {
        nav.appendChild(makeBtn(String(i), i, false, i === currentPage));
      }
      nav.appendChild(makeBtn('Next', currentPage + 1, currentPage === totalPages, false));
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.category || 'all';
        currentPage = 1;
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value || '';
        currentPage = 1;
        render();
      });
    }

    render();
  }

  function initReadProgress() {
    const article = document.querySelector('article.prose');
    if (!article) return;
    const bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    window.addEventListener('scroll', () => {
      const rect = article.getBoundingClientRect();
      const total = article.offsetHeight - window.innerHeight * 0.5;
      const passed = Math.max(0, -rect.top);
      const pct = total > 0 ? Math.min(100, (passed / total) * 100) : 0;
      bar.style.width = pct.toFixed(1) + '%';
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNav();
    initCmp();
    initBlogFilters();
    initReadProgress();
  });
})();
