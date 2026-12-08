(function () {
  const STORAGE_KEY = 'tacticalfootball_site_lang';
  const root = document.documentElement;

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get('lang') || '').toLowerCase();
      if (q === 'ja' || q === 'en') return q;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'ja' || saved === 'en') return saved;
    } catch (_) {
      // ignore storage/URL errors
    }
    const nav = (navigator.language || 'en').toLowerCase();
    return nav.startsWith('ja') ? 'ja' : 'en';
  }

  function applyLang(lang, persist) {
    const safeLang = lang === 'ja' ? 'ja' : 'en';
    root.lang = safeLang;

    // Update page title & meta description if data attributes are provided
    const titleJa = root.getAttribute('data-title-ja');
    const titleEn = root.getAttribute('data-title-en');
    if (titleJa && titleEn) {
      document.title = safeLang === 'ja' ? titleJa : titleEn;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      const descJa = metaDesc.getAttribute('data-desc-ja');
      const descEn = metaDesc.getAttribute('data-desc-en');
      if (descJa && descEn) {
        metaDesc.setAttribute('content', safeLang === 'ja' ? descJa : descEn);
      }
    }

    // Toggle language switch buttons
    document.querySelectorAll('.lang-btn[data-set-lang]').forEach(function (btn) {
      const active = btn.getAttribute('data-set-lang') === safeLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Swap localized images
    document.querySelectorAll('img[data-src-ja][data-src-en]').forEach(function (img) {
      const nextSrc = safeLang === 'ja' ? img.getAttribute('data-src-ja') : img.getAttribute('data-src-en');
      if (nextSrc && img.getAttribute('src') !== nextSrc) {
        img.setAttribute('src', nextSrc);
      }
      const nextAlt = safeLang === 'ja' ? img.getAttribute('data-alt-ja') : img.getAttribute('data-alt-en');
      if (nextAlt) {
        img.setAttribute('alt', nextAlt);
      }
    });

    // Update mailto support template links if present
    document.querySelectorAll('a[data-mailto-ja][data-mailto-en]').forEach(function (link) {
      link.setAttribute('href', safeLang === 'ja' ? link.getAttribute('data-mailto-ja') : link.getAttribute('data-mailto-en'));
    });

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, safeLang);
      } catch (_) {
        // ignore
      }
    }
  }

  // Bind language buttons
  document.querySelectorAll('.lang-btn[data-set-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLang(btn.getAttribute('data-set-lang'), true);
    });
  });

  // Mobile navigation toggle
  const menuBtn = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      const open = navLinks.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Lightbox for screenshots
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const shotTriggers = Array.from(document.querySelectorAll('[data-lightbox-index]'));
  const galleryItems = Array.from(document.querySelectorAll('.shot-card[data-lightbox-index]'));
  let currentIdx = 0;

  function renderLightbox(index) {
    if (!galleryItems.length || !lbImg || !lbCaption) return;
    currentIdx = (index + galleryItems.length) % galleryItems.length;
    const card = galleryItems[currentIdx];
    const img = card.querySelector('img');
    const lang = root.lang === 'ja' ? 'ja' : 'en';
    const src = lang === 'ja' ? img.getAttribute('data-src-ja') : img.getAttribute('data-src-en');
    const cap = lang === 'ja' ? card.getAttribute('data-caption-ja') : card.getAttribute('data-caption-en');
    lbImg.src = src || img.src;
    lbImg.alt = cap || '';
    lbCaption.textContent = cap || '';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (lightbox && galleryItems.length) {
    shotTriggers.forEach(function (el) {
      el.addEventListener('click', function () {
        const idx = parseInt(el.getAttribute('data-lightbox-index') || '0', 10);
        openLightbox(idx);
      });
      if (el.tagName !== 'BUTTON') {
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const idx = parseInt(el.getAttribute('data-lightbox-index') || '0', 10);
            openLightbox(idx);
          }
        });
      }
    });

    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', function () { renderLightbox(currentIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { renderLightbox(currentIdx + 1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(currentIdx - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentIdx + 1);
    });
  }

  applyLang(detectInitialLang(), false);
})();
