/**
 * ELAMAN TRAVEL — DESTINATIONS DATA & DYNAMIC LOADER
 * Seamlessly integrates destinations.html with FastAPI Backend & PostgreSQL
 * Handles Hero Header & Benefits, Travel Hubs & Destination Country Cards
 */
(function (global) {
  'use strict';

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

  function resolveDestinationImage(image, fallback) {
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

    if (/^https?:\/\//i.test(val)) {
      return val;
    }

    if (val.startsWith('/media/')) {
      return getApiUrl() + val;
    }

    const key = val.replace(/^\/+/, '').replace(/^media\/images\//, '');
    return getApiUrl() + '/media/images/' + key.split('/').map(encodeURIComponent).join('/');
  }

  function getCurrentLanguage() {
    try {
      if (window.elamanI18n && typeof window.elamanI18n.getLanguage === 'function') {
        const l = window.elamanI18n.getLanguage();
        if (l) return l.toLowerCase();
      }
      const saved = localStorage.getItem('elaman_lang');
      if (saved) return saved.toLowerCase();
    } catch (_) {}
    return 'en';
  }

  const I18N_META_LABELS = {
    ky: {
      capitalHub: 'Борбор / Хаб:',
      bestSeason: 'Ыңгайлуу мезгил:',
      landscape: 'Ландшафты:',
      topHighlights: 'Негизги жерлери:',
      exploreTours: '{country} турларын көрүү',
    },
    en: {
      capitalHub: 'Capital / Hub:',
      bestSeason: 'Best Season:',
      landscape: 'Landscape:',
      topHighlights: 'Top Highlights:',
      exploreTours: 'Explore {country} Tours',
    },
    ru: {
      capitalHub: 'Столица / Хаб:',
      bestSeason: 'Лучший сезон:',
      landscape: 'Ландшафт:',
      topHighlights: 'Главные места:',
      exploreTours: 'Туры в {country}',
    },
    tr: {
      capitalHub: 'Başkent / Merkez:',
      bestSeason: 'En İyi Sezon:',
      landscape: 'Doğal Yapı:',
      topHighlights: 'Öne Çıkanlar:',
      exploreTours: '{country} Turlarını Keşfet',
    },
  };

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let destinationsCache = null;

  // ─────────────────────────────────────────────────────────────
  // 0. HERO SECTION (ÜST BAŞLIK, AÇIKLAMA VE 4 ÖZELLİK)
  // ─────────────────────────────────────────────────────────────
  function renderHeroConfig(config) {
    if (!config || config.is_published === false) return;

    const heroSection = document.querySelector('.group-tours-hero-page');
    if (!heroSection) return;

    if (config.badge) {
      const badgeEl = heroSection.querySelector('.slanted-badge');
      if (badgeEl) badgeEl.textContent = config.badge;
    }

    if (config.title) {
      const titleEl = heroSection.querySelector('h1.dest-headline');
      if (titleEl) titleEl.textContent = config.title;
    }

    if (config.description) {
      const subEl = heroSection.querySelector('p.group-tours-hero-sub');
      if (subEl) subEl.textContent = config.description;
    }

    if (Array.isArray(config.benefits) && config.benefits.length > 0) {
      const benefitsRow = heroSection.querySelector('.group-hero-benefits-row');
      if (benefitsRow) {
        benefitsRow.innerHTML = config.benefits.map(function (b) {
          return (
            '<div class="group-benefit-item">' +
              '<span class="g-ben-icon">' + escapeHtml(b.icon || '🏔️') + '</span>' +
              '<span class="g-ben-text">' + escapeHtml(b.text || '') + '</span>' +
            '</div>'
          );
        }).join('\n');
      }
    }
  }

  async function fetchLiveHeroConfig() {
    const lang = getCurrentLanguage();
    try {
      const response = await fetch(getApiUrl() + '/destinations/page-config?lang=' + encodeURIComponent(lang));
      if (!response.ok) return;
      const data = await response.json();
      if (data && data.is_published !== false) {
        renderHeroConfig(data);
      }
    } catch (_) {
      // Offline fallback: keep static HTML elements untouched
    }
  }

  // ─────────────────────────────────────────────────────────────
  // 1. EN POPÜLER SEYAHAT MERKEZLERİ (MOST POPULAR TRAVEL HUBS)
  // ─────────────────────────────────────────────────────────────
  function renderTravelHubs(data) {
    if (!data) return;

    const section = document.querySelector('.private-benefits-section');
    if (!section) return;

    // Header elements
    if (data.header) {
      if (data.header.badge) {
        const badgeEl = section.querySelector('.slanted-badge');
        if (badgeEl) badgeEl.textContent = data.header.badge;
      }
      if (data.header.title) {
        const titleEl = section.querySelector('h2.dest-headline');
        if (titleEl) titleEl.textContent = data.header.title;
      }
      if (data.header.subtitle) {
        const subEl = section.querySelector('p.section-subtext');
        if (subEl) subEl.textContent = data.header.subtitle;
      }
    }

    // Grid cards
    const items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
    if (items.length > 0) {
      const grid = section.querySelector('.private-benefits-grid');
      if (grid) {
        grid.innerHTML = items.map(function (hub) {
          const iconContent = hub.image_url
            ? '<img src="' + escapeHtml(resolveDestinationImage(hub.image_url)) + '" alt="' + escapeHtml(hub.title) + '" style="width:100%;height:100%;object-fit:cover;border-radius:16px;" />'
            : escapeHtml(hub.icon || '🌊');

          return (
            '<div class="private-benefit-card" data-id="' + escapeHtml(hub.id) + '">' +
              '<div class="private-benefit-icon">' + iconContent + '</div>' +
              '<h3 class="private-benefit-title">' + escapeHtml(hub.title) + '</h3>' +
              '<p class="private-benefit-text">' + escapeHtml(hub.description) + '</p>' +
            '</div>'
          );
        }).join('\n');
      }
    }
  }

  async function fetchLiveTravelHubs() {
    try {
      const response = await fetch(getApiUrl() + '/destinations/travel-hubs');
      if (!response.ok) return;
      const data = await response.json();
      renderTravelHubs(data);
    } catch (err) {
      console.warn('[Elaman Destinations] Live travel hubs warning:', err);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // 2. DESTINATIONS (SIGNATURE LANDS SHOWCASE)
  // ─────────────────────────────────────────────────────────────
  function renderDestinations(items, lang) {
    const container = document.querySelector('.dest-countries-showcase');
    if (!container) return;

    if (!Array.isArray(items) || items.length === 0) {
      return;
    }

    const currentLang = (lang || getCurrentLanguage()).toLowerCase();
    const labels = I18N_META_LABELS[currentLang] || I18N_META_LABELS.en;

    const cardsHtml = items.map(function (dest) {
      let name = dest.name || '';
      let title = dest.title || name;
      let description = dest.description || '';
      let capitalHub = dest.capital_hub || '';
      let bestSeason = dest.best_season || '';
      let landscape = dest.landscape || '';
      let topHighlights = dest.top_highlights || '';
      let ctaText = dest.cta_text || '';
      let tags = [];
      if (Array.isArray(dest.highlight_tags)) {
        tags = dest.highlight_tags;
      } else if (typeof dest.highlight_tags === 'string' && dest.highlight_tags.trim()) {
        try { tags = JSON.parse(dest.highlight_tags); } catch (_) { tags = [dest.highlight_tags.trim()]; }
      }

      let trans = dest.translations;
      if (typeof trans === 'string' && trans.trim()) {
        try { trans = JSON.parse(trans); } catch (_) { trans = {}; }
      }
      if (trans && typeof trans === 'object' && trans[currentLang]) {
        const t = trans[currentLang];
        if (t.name) name = t.name;
        if (t.title) title = t.title;
        if (t.description) description = t.description;
        if (t.capital_hub) capitalHub = t.capital_hub;
        if (t.best_season) bestSeason = t.best_season;
        if (t.landscape) landscape = t.landscape;
        if (t.top_highlights) topHighlights = t.top_highlights;
        if (t.cta_text) ctaText = t.cta_text;
        let transTags = null;
        if (Array.isArray(t.highlight_tags) && t.highlight_tags.length > 0) {
          transTags = t.highlight_tags;
        } else if (typeof t.highlight_tags === 'string' && t.highlight_tags.trim()) {
          try {
            const parsed = JSON.parse(t.highlight_tags);
            if (Array.isArray(parsed) && parsed.length > 0) transTags = parsed;
          } catch (_) {}
        }
        // Only adopt translated tags if they match canonical tag count (avoids showing stale deleted tags)
        if (transTags && tags.length > 0 && transTags.length === tags.length) {
          tags = transTags;
        }
      }

      if (!ctaText) {
        const template = (labels && labels.exploreTours) ? labels.exploreTours : 'Explore {country} Tours';
        ctaText = template.replace('{country}', name);
      }

      const flag = dest.flag || '📍';
      const defaultDestFallback = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80';
      const imageUrl = resolveDestinationImage(dest.image_url, defaultDestFallback);
      const ctaLink = dest.cta_link || ('group-tours.html?country=' + encodeURIComponent(name));

      if (!Array.isArray(dest.highlight_tags) && (!tags || tags.length === 0) && topHighlights && typeof topHighlights === 'string') {
        const parts = topHighlights.split(/[,&]/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (parts.length > 0) {
          tags = parts;
        }
      }

      const tagsHtml = tags
        .filter(function (t) { return t && String(t).trim(); })
        .map(function (t) {
          return '<span class="dest-highlight-tag">' + escapeHtml(t) + '</span>';
        })
        .join('');

      return (
        '<article class="dest-country-card" data-slug="' + escapeHtml(dest.slug || '') + '" data-id="' + escapeHtml(dest.id) + '">' +
          '<div class="dest-country-media">' +
            '<img src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(title) + '" loading="lazy" onerror="this.src=\'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80\'" />' +
            '<div class="dest-country-flag-badge">' +
              '<span>' + escapeHtml(flag) + '</span> ' + escapeHtml(name) +
            '</div>' +
          '</div>' +
          '<div class="dest-country-body">' +
            '<h3 class="dest-country-title">' + escapeHtml(title) + '</h3>' +
            '<p class="dest-country-desc">' + escapeHtml(description) + '</p>' +
            '<div class="dest-country-meta-list">' +
              '<div class="dest-country-meta-item">' +
                '<span>' + escapeHtml(labels.capitalHub) + '</span>' +
                '<strong>' + escapeHtml(capitalHub || '—') + '</strong>' +
              '</div>' +
              '<div class="dest-country-meta-item">' +
                '<span>' + escapeHtml(labels.bestSeason) + '</span>' +
                '<strong>' + escapeHtml(bestSeason || '—') + '</strong>' +
              '</div>' +
              '<div class="dest-country-meta-item">' +
                '<span>' + escapeHtml(labels.landscape) + '</span>' +
                '<strong>' + escapeHtml(landscape || '—') + '</strong>' +
              '</div>' +
              '<div class="dest-country-meta-item">' +
                '<span>' + escapeHtml(labels.topHighlights) + '</span>' +
                '<strong>' + escapeHtml(topHighlights || '—') + '</strong>' +
              '</div>' +
            '</div>' +
            '<div class="dest-highlights-tags">' +
              tagsHtml +
            '</div>' +
            '<a href="' + escapeHtml(ctaLink) + '" class="dest-country-cta">' +
              '<span>' + escapeHtml(ctaText) + '</span>' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>' +
            '</a>' +
          '</div>' +
        '</article>'
      );
    }).join('\n');

    container.innerHTML = cardsHtml;
  }

  async function fetchLiveDestinations() {
    const lang = getCurrentLanguage();
    try {
      const response = await fetch(getApiUrl() + '/destinations/?lang=' + encodeURIComponent(lang));
      if (!response.ok) return;
      const data = await response.json();
      const items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
      if (items.length > 0) {
        destinationsCache = items;
        renderDestinations(items, lang);
      }
    } catch (err) {
      console.warn('[Elaman Destinations] Live fetch warning:', err);
    }
  }

  function onLanguageChanged(e) {
    const lang = (e && e.detail && e.detail.lang) || getCurrentLanguage();
    if (destinationsCache && destinationsCache.length > 0) {
      renderDestinations(destinationsCache, lang);
    }
    fetchLiveHeroConfig();
    fetchLiveDestinations();
    fetchLiveTravelHubs();
  }

  window.addEventListener('languageChanged', onLanguageChanged);

  function runAllInits() {
    fetchLiveHeroConfig();
    fetchLiveTravelHubs();
    fetchLiveDestinations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAllInits);
  } else {
    runAllInits();
  }

  window.addEventListener('load', runAllInits);

  global.elamanDestinations = {
    fetchLive: fetchLiveDestinations,
    fetchTravelHubs: fetchLiveTravelHubs,
    fetchHeroConfig: fetchLiveHeroConfig,
    render: renderDestinations,
  };
})(window);
