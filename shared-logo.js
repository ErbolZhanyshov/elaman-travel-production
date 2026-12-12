/**
 * ELAMAN TRAVEL — UNIVERSAL SITE LOGO & FAVICON SYNCHRONIZER
 * Automatically applies and synchronizes the official site logo and browser tab favicon:
 * - index.html
 * - group-tours.html
 * - private-tours.html
 * - tour.html
 * - destinations.html
 * - attractions.html
 * - dream-tour.html
 */
(function () {
  'use strict';

  function getApiBase() {
    if (typeof window !== 'undefined' && window.ELAMAN_API_URL) {
      return String(window.ELAMAN_API_URL).replace(/\/$/, '');
    }
    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    if (isLocalDev) {
      return 'http://localhost:8000';
    }
    return 'https://api.elamantravel.com';
  }

  function resolveLogoUrl(rawUrl, apiBase) {
    if (!rawUrl) return '';
    let url = String(rawUrl).trim();
    if (!url) return '';
    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    url = url.replace(/^https?:\/\/(localhost|127\.0\.0\.1):8000/i, isLocalDev ? 'http://localhost:8000' : 'https://api.elamantravel.com');
    if (/^(https?|file):\/\//i.test(url) || url.startsWith('data:')) {
      if (url.includes('/media/images/') && !url.includes('?')) {
        return `${url}?v=2`;
      }
      return url;
    }
    const clean = url.replace(/^\/+/, '').replace(/^media\/images\//, '');
    const prefix = (apiBase || 'https://api.elamantravel.com').replace(/\/+$/, '');
    return `${prefix}/media/images/${clean.split('/').map(encodeURIComponent).join('/')}?v=2`;
  }

  function updateFavicon(iconUrl) {
    if (typeof document === 'undefined') return;
    const head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;

    let target = (iconUrl && String(iconUrl).trim()) ? String(iconUrl).trim() : 'favicon.png';

    let mimeType = 'image/png';
    const clean = target.split('?')[0].toLowerCase();
    if (clean.endsWith('.svg') || target.startsWith('data:image/svg')) {
      mimeType = 'image/svg+xml';
    } else if (clean.endsWith('.ico')) {
      mimeType = 'image/x-icon';
    } else if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) {
      mimeType = 'image/jpeg';
    } else if (clean.endsWith('.webp')) {
      mimeType = 'image/webp';
    }

    const existingFavicon = document.getElementById('siteFavicon');
    if (existingFavicon && existingFavicon.getAttribute('href') === target) {
      return;
    }

    const oldLinks = document.querySelectorAll("link[rel*='icon']");
    oldLinks.forEach((el) => {
      try {
        el.remove();
      } catch (_) {
        if (el.parentNode) el.parentNode.removeChild(el);
      }
    });

    const link = document.createElement('link');
    link.id = 'siteFavicon';
    link.rel = 'icon';
    link.type = mimeType;
    link.href = target;
    head.appendChild(link);

    const shortcut = document.createElement('link');
    shortcut.id = 'siteFaviconShortcut';
    shortcut.rel = 'shortcut icon';
    shortcut.type = mimeType;
    shortcut.href = target;
    head.appendChild(shortcut);

    const apple = document.createElement('link');
    apple.id = 'siteFaviconApple';
    apple.rel = 'apple-touch-icon';
    apple.href = target;
    head.appendChild(apple);
  }

  let activeLogo = '';
  let activeFavicon = '';
  let activeHideText = false;

  try {
    activeLogo = localStorage.getItem('elaman_site_logo') || '';
    activeFavicon = localStorage.getItem('elaman_site_favicon') || '';
    activeHideText = localStorage.getItem('elaman_site_logo_hide_text') === 'true';
  } catch (_) {}

  function applySiteLogo(logoUrl, hideText) {
    let url = (logoUrl !== undefined && logoUrl !== null) ? String(logoUrl).trim() : activeLogo;
    if (url && url.includes('/media/images/') && !url.includes('?')) {
      url += '?v=2';
    }
    const shouldHide = (hideText !== undefined && hideText !== null) ? (hideText === true || String(hideText) === 'true') : activeHideText;

    // Browser tab favicon should always be dedicated favicon (never wide banner logo)
    updateFavicon(activeFavicon || 'favicon.png');

    const logos = document.querySelectorAll('.navbar__logo');
    if (!logos || !logos.length) return;

    logos.forEach((logoEl) => {
      const iconEl = logoEl.querySelector('.logo-icon');
      const textEl = logoEl.querySelector('.logo-text');
      let customImg = logoEl.querySelector('.site-custom-logo');
      const isFooter = !!(logoEl.closest && logoEl.closest('.footer, .footer-brand, .footer-brand-col'));

      if (url) {
        if (!customImg) {
          customImg = document.createElement('img');
          customImg.className = 'site-custom-logo';
          customImg.alt = 'Elaman Travel';

          customImg.onerror = function () {
            console.warn('[SiteLogo] Logo image failed to load from:', this.src);
            this.dataset.failedSrc = this.src;
            this.style.setProperty('display', 'none', 'important');
            if (iconEl) iconEl.style.display = '';
            if (textEl) textEl.style.display = '';
          };

          customImg.onload = function () {
            delete this.dataset.failedSrc;
            this.style.display = 'inline-block';
            if (this.naturalWidth > 0 && this.naturalHeight > 0 && (this.naturalWidth / this.naturalHeight) > 1.8) {
              this.classList.add('site-custom-logo--wide');
            } else {
              this.classList.remove('site-custom-logo--wide');
            }
            if (iconEl) iconEl.style.display = 'none';
            if (textEl) textEl.style.display = shouldHide ? 'none' : '';
          };

          if (iconEl) {
            logoEl.insertBefore(customImg, iconEl);
          } else {
            logoEl.prepend(customImg);
          }
        }

        if (customImg.src !== url) {
          delete customImg.dataset.failedSrc;
          customImg.src = url;
        }
        if (customImg.dataset.failedSrc === customImg.src) {
          customImg.style.display = 'none';
          if (iconEl) iconEl.style.display = '';
          if (textEl) textEl.style.display = '';
          return;
        }
        customImg.style.display = 'inline-block';
        if (customImg.complete && customImg.naturalWidth > 0 && customImg.naturalHeight > 0) {
          if ((customImg.naturalWidth / customImg.naturalHeight) > 1.8) {
            customImg.classList.add('site-custom-logo--wide');
          } else {
            customImg.classList.remove('site-custom-logo--wide');
          }
        }

        if (iconEl) {
          iconEl.style.display = 'none';
        }
        if (textEl) {
          textEl.style.display = shouldHide ? 'none' : '';
        }
      } else {
        if (customImg) {
          customImg.style.display = 'none';
        }
        if (iconEl) {
          iconEl.style.display = '';
        }
        if (textEl) {
          textEl.style.display = '';
        }
      }
    });
  }

  async function fetchAndApplyLogo() {
    const apiBase = getApiBase();
    const applyFromData = (data, base) => {
      if (data && (data.site_logo !== undefined || data.site_favicon !== undefined)) {
        const resolved = data.site_logo ? resolveLogoUrl(data.site_logo, base) : '';
        const resolvedFav = data.site_favicon ? resolveLogoUrl(data.site_favicon, base) : '';
        const hide = String(data.site_logo_hide_text) === 'true';
        activeLogo = resolved;
        activeFavicon = resolvedFav;
        activeHideText = hide;
        try {
          localStorage.setItem('elaman_site_logo', resolved);
          if (resolvedFav) localStorage.setItem('elaman_site_favicon', resolvedFav);
          else localStorage.removeItem('elaman_site_favicon');
          localStorage.setItem('elaman_site_logo_hide_text', hide ? 'true' : 'false');
        } catch (_) {}
        updateFavicon(resolvedFav || 'favicon.png');
        applySiteLogo(resolved, hide);
        return true;
      }
      return false;
    };

    if (typeof window !== 'undefined' && typeof window.getElamanSettings === 'function') {
      try {
        const sharedData = await window.getElamanSettings();
        if (applyFromData(sharedData, apiBase)) return;
      } catch (_) {}
    }

    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    const candidates = [apiBase, ...(isLocalDev ? ['http://localhost:8000', 'http://127.0.0.1:8000'] : ['https://api.elamantravel.com'])].filter(Boolean);

    for (const base of candidates) {
      try {
        const res = await fetch(`${base}/settings/`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (applyFromData(data, base)) return;
        }
      } catch (_) {
        // next candidate
      }
    }
  }

  window.applySiteLogo = applySiteLogo;
  window.fetchAndApplyLogo = fetchAndApplyLogo;
  window.updateFavicon = updateFavicon;

  // Immediate execution for cached logo & tab favicon
  updateFavicon(activeFavicon || 'favicon.png');
  applySiteLogo();

  // On DOM ready and window load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applySiteLogo();
      fetchAndApplyLogo();
    });
  } else {
    applySiteLogo();
    fetchAndApplyLogo();
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    // MutationObserver for any dynamically inserted navbar elements safely
    if (typeof MutationObserver !== 'undefined') {
      let logoObserverTimer = null;
      let isApplyingLogo = false;
      const observer = new MutationObserver((mutations) => {
        if (isApplyingLogo) return;
        let hasNavbar = false;
        for (const m of mutations) {
          if (m.addedNodes && m.addedNodes.length) {
            for (const n of m.addedNodes) {
              if (n.nodeType === 1 && (n.classList?.contains('navbar__logo') || (n.querySelector && n.querySelector('.navbar__logo')))) {
                hasNavbar = true;
                break;
              }
            }
          }
          if (hasNavbar) break;
        }
        if (!hasNavbar) return;

        if (logoObserverTimer) clearTimeout(logoObserverTimer);
        logoObserverTimer = setTimeout(() => {
          if (isApplyingLogo) return;
          isApplyingLogo = true;
          try {
            applySiteLogo();
          } finally {
            isApplyingLogo = false;
          }
        }, 200);
      });
      const attach = () => {
        if (document.body) {
          observer.observe(document.body, { childList: true, subtree: true });
        }
      };
      if (document.body) {
        attach();
      } else {
        document.addEventListener('DOMContentLoaded', attach);
      }
    }

    window.addEventListener('load', () => {
      applySiteLogo();
    });

    window.addEventListener('storage', (e) => {
      if (e.key === 'elaman_site_logo' || e.key === 'elaman_site_logo_hide_text' || e.key === 'elaman_site_favicon') {
        try {
          activeLogo = localStorage.getItem('elaman_site_logo') || '';
          activeFavicon = localStorage.getItem('elaman_site_favicon') || '';
          activeHideText = localStorage.getItem('elaman_site_logo_hide_text') === 'true';
          updateFavicon(activeFavicon || 'favicon.png');
          applySiteLogo(activeLogo, activeHideText);
        } catch (_) {}
      }
    });

    window.addEventListener('site-logo-updated', (e) => {
      if (e && e.detail) {
        activeLogo = e.detail.site_logo || '';
        activeFavicon = e.detail.site_favicon || '';
        activeHideText = String(e.detail.site_logo_hide_text) === 'true';
        updateFavicon(activeFavicon || 'favicon.png');
        applySiteLogo(activeLogo, activeHideText);
      }
    });
  }
})();
