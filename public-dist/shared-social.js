/**
 * ELAMAN TRAVEL — SHARED SOCIAL MEDIA SECTION (FOLLOW US ON SOCIAL MEDIA)
 * Automatically syncs the "Follow us on social media" section across:
 * - Group Tours (group-tours.html)
 * - Private Tours (private-tours.html)
 * - Dream Tour (dream-tour.html)
 * - Destinations (destinations.html)
 * - Attractions (attractions.html)
 *
 * Full 4-language support (TR, KY, EN, RU) powered by FastAPI & PostgreSQL.
 */
(function (global) {
  'use strict';

  let cachedSocialData = null;

  function getApiUrl() {
    if (typeof window !== 'undefined' && window.ELAMAN_API_URL) {
      return String(window.ELAMAN_API_URL).replace(/\/$/, '');
    }
    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    return isLocalDev ? 'http://localhost:8000' : 'https://api.elamantravel.com';
  }

  function resolveSocialImage(image, fallback) {
    if (!image || typeof image !== 'string') return fallback || '';
    let val = image.trim();
    if (!val) return fallback || '';

    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : '';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    if (!isLocalDev && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i.test(val)) {
      val = val.replace(/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/, getApiUrl());
    }

    let resolved = '';
    if (/^https?:\/\//i.test(val)) {
      resolved = val;
    } else if (val.startsWith('/media/')) {
      resolved = getApiUrl() + val;
    } else {
      const key = val.replace(/^\/+/, '').replace(/^media\/images\//, '');
      resolved = getApiUrl() + '/media/images/' + key.split('/').map(encodeURIComponent).join('/');
    }
    if (resolved.includes('/media/images/') && !resolved.includes('?')) {
      resolved += '?v=2';
    }
    return resolved;
  }

  function getCurrentLanguage() {
    try {
      if (window.elamanI18n && typeof window.elamanI18n.getLanguage === 'function') {
        const l = window.elamanI18n.getLanguage();
        if (l) return l.toLowerCase();
      }
      const saved = localStorage.getItem('elaman_lang') || localStorage.getItem('selectedLanguage');
      if (saved) return saved.toLowerCase();
    } catch (_) {}
    return 'tr';
  }

  function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    const str = String(text);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getBadgeClass(platform) {
    const p = (platform || 'instagram').toLowerCase();
    if (p === 'instagram') return 'ig-badge';
    if (p === 'youtube') return 'yt-badge';
    if (p === 'telegram') return 'tg-badge';
    if (p === 'whatsapp') return 'wa-badge';
    if (p === 'facebook') return 'fb-badge';
    return 'ig-badge';
  }

  function getPlatformSvg(platform) {
    const p = (platform || 'instagram').toLowerCase();
    if (p === 'instagram') {
      return `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      `;
    }
    if (p === 'youtube') {
      return `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      `;
    }
    if (p === 'telegram') {
      return `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.536-.194 1.006.131.832.946z" />
        </svg>
      `;
    }
    if (p === 'whatsapp') {
      return `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.301-.15-1.78-.879-2.056-.98-.276-.1-.477-.15-.677.15-.2.301-.777.98-.953 1.18-.175.201-.351.226-.652.076-.301-.151-1.27-.468-2.42-1.493-.896-.798-1.501-1.785-1.677-2.086-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.175.201-.301.301-.502.1-.201.05-.376-.025-.527-.076-.15-.678-1.633-.929-2.236-.244-.588-.493-.508-.678-.517-.175-.01-.376-.01-.577-.01-.201 0-.527.075-.803.376s-1.054 1.03-1.054 2.511c0 1.482 1.08 2.912 1.23 3.113.151.201 2.124 3.243 5.147 4.546.719.31 1.28.496 1.718.635.722.23 1.38.197 1.9.12.58-.087 1.78-.727 2.031-1.43.251-.703.251-1.305.176-1.43-.075-.126-.276-.201-.577-.352z" />
          <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.98-1.397C8.423 21.494 10.153 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2c-1.61 0-3.11-.47-4.38-1.28l-.31-.2-2.96.83.8-2.88-.21-.33C4.09 15.07 3.6 13.59 3.6 12c0-4.63 3.77-8.4 8.4-8.4 4.63 0 8.4 3.77 8.4 8.4 0 4.63-3.77 8.4-8.4 8.4z" />
        </svg>
      `;
    }
    if (p === 'facebook') {
      return `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      `;
    }
    // Default link icon
    return `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
      </svg>
    `;
  }

  function isSafeUrl(url) {
    if (!url) return false;
    const u = String(url).trim();
    if (!u || u === '#' || u.toLowerCase() === 'javascript:void(0)') return false;
    if (/^(javascript|data|vbscript):/i.test(u)) return false;
    return true;
  }

  function normalizeSocialUrl(platform, rawUrl) {
    if (!rawUrl) return '';
    let u = String(rawUrl).trim();
    if (!u || u === '#' || !isSafeUrl(u)) return '';

    const p = (platform || '').toLowerCase();
    if (p === 'whatsapp') {
      const stripped = u.replace(/^https?:\/\//i, '').trim();
      if (/^(www\.)?(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)/i.test(stripped)) {
        return 'https://' + stripped;
      }
      const digits = stripped.replace(/\D/g, '');
      if (digits.length >= 7) {
        return `https://wa.me/${digits}`;
      }
      return '';
    }

    if (/^https?:\/\//i.test(u)) return u;
    if (u.startsWith('@')) {
      const handle = u.slice(1);
      if (p === 'telegram') return `https://t.me/${handle}`;
      if (p === 'youtube') return `https://youtube.com/@${handle}`;
      if (p === 'facebook') return `https://facebook.com/${handle}`;
      return `https://instagram.com/${handle}`;
    }

    if (/^(www\.)?(instagram\.com|facebook\.com|t\.me|telegram\.me|youtube\.com|youtu\.be|tiktok\.com|wa\.me)/i.test(u)) {
      return 'https://' + u.replace(/^https?:\/\//i, '');
    }

    return 'https://' + u;
  }

  function applySocialData(data, lang) {
    if (!data) return;
    const sections = document.querySelectorAll('.nomads-social-section');
    if (!sections || !sections.length) return;

    const currentLang = (lang || getCurrentLanguage()).toLowerCase();
    const trans = (data.translations && (data.translations[currentLang] || data.translations['tr'] || data.translations['en'])) || {};
    const cardTrans = trans.cards || {};

    const sectionBadge = trans.badge || data.badge || 'Social Community';
    const sectionTitle = trans.title || data.title || 'Follow us on social media';
    const sectionDesc = trans.description || data.description || '';

    const rawCards = Array.isArray(data.cards) ? data.cards : [];

    sections.forEach(section => {
      // 1. Üst etiket (Badge)
      const badgeEl = section.querySelector('.slanted-badge');
      if (badgeEl && sectionBadge) {
        badgeEl.textContent = sectionBadge;
      }

      // 2. Ana Başlık (Headline)
      const titleEl = section.querySelector('.dest-headline');
      if (titleEl && sectionTitle) {
        titleEl.textContent = sectionTitle;
      }

      // 3. Açıklama metni (Subtext)
      const subtextEl = section.querySelector('.section-subtext');
      if (subtextEl && sectionDesc) {
        subtextEl.textContent = sectionDesc;
      }

      // 4. Kartlar Izgarası (.nomads-social-grid)
      const gridEl = section.querySelector('.nomads-social-grid');
      if (gridEl && rawCards.length > 0) {
        const siteSocial = (data && data.site_social) || {};
        const activeCards = rawCards
          .filter(c => {
            if (!c || c.is_active === false) return false;
            const p = (c.platform || 'instagram').toLowerCase();
            const cardUrl = (c.url && String(c.url).trim() !== '#') ? String(c.url).trim() : '';
            const raw = cardUrl || (siteSocial[p] || '').trim();
            const norm = normalizeSocialUrl(p, raw);
            return !!norm;
          })
          .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));

        if (activeCards.length > 0) {
          gridEl.innerHTML = '';

          activeCards.forEach(card => {
            const cid = String(card.id || '');
            const ct = cardTrans[cid] || {};
            const platform = (card.platform || 'instagram').toLowerCase();
            const cardUrl = (card.url && String(card.url).trim() !== '#') ? String(card.url).trim() : '';
            const rawUrl = cardUrl || siteSocial[platform] || '';
            const linkUrl = normalizeSocialUrl(platform, rawUrl);
            if (!linkUrl) return;

            const badgeLabel = ct.badge_label || card.badge_label || card.platform || 'Social';
            let cardTitle = ct.title || card.title || '';
            if (platform === 'whatsapp' && cardTitle === '+996 700 123 456' && siteSocial.whatsapp && siteSocial.whatsapp !== '+996 700 123 456') {
              cardTitle = siteSocial.whatsapp;
            }
            const cardSubtitle = ct.subtitle || card.subtitle || '';
            const btnText = ct.button_text || card.button_text || 'Follow';
            const imageUrl = resolveSocialImage(card.image_url, 'https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=800&auto=format&fit=crop&q=80');
            const badgeClass = getBadgeClass(platform);
            const iconSvg = getPlatformSvg(platform);

            const cardLink = document.createElement('a');
            cardLink.href = linkUrl;
            cardLink.target = '_blank';
            cardLink.rel = 'noopener noreferrer';
            cardLink.className = 'nomads-social-card';

            cardLink.innerHTML = `
              <div class="nomads-social-thumb">
                <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(badgeLabel)}" loading="lazy" />
                <div class="nomads-social-gradient"></div>
                <div class="nomads-social-badge-top ${badgeClass}">
                  ${iconSvg}
                  <span>${escapeHtml(badgeLabel)}</span>
                </div>
                <div class="nomads-social-info-overlay">
                  <span class="social-meta-sub">${escapeHtml(cardSubtitle)}</span>
                  <h4 class="social-meta-title">${escapeHtml(cardTitle)}</h4>
                </div>
              </div>
              <div class="nomads-social-bar">
                <span>${escapeHtml(btnText)}</span>
                <div class="social-arrow-circle">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </div>
              </div>
            `;

            gridEl.appendChild(cardLink);
          });
        }
      }
    });
  }

  async function loadSharedSocialMedia(lang) {
    const activeLang = (lang || getCurrentLanguage()).toLowerCase();
    const apiUrl = getApiUrl();

    try {
      const res = await fetch(`${apiUrl}/settings/social-media?lang=${encodeURIComponent(activeLang)}`, {
        cache: 'no-cache',
      });
      if (res.ok) {
        const data = await res.json();
        cachedSocialData = data;
        applySocialData(data, activeLang);
      }
    } catch (err) {
      console.warn('[Elaman Social] Could not fetch live social settings, keeping fallback HTML:', err);
    }
  }

  // React to language switch dynamically
  window.addEventListener('languageChanged', function (e) {
    const newLang = (e && e.detail && e.detail.lang) || getCurrentLanguage();
    if (cachedSocialData) {
      applySocialData(cachedSocialData, newLang);
    } else {
      loadSharedSocialMedia(newLang);
    }
  });

  // Initial load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      loadSharedSocialMedia();
    });
  } else {
    loadSharedSocialMedia();
  }

  // Expose global methods
  global.loadSharedSocialMedia = loadSharedSocialMedia;
  global.applySocialData = applySocialData;

})(typeof window !== 'undefined' ? window : this);
