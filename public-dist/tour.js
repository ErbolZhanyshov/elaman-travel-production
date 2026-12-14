/* ============================================================

   TRAVELI — TOUR DETAILS PAGE SCRIPT (tour.js)

   Dynamically loads tour data matching nomadsarea.com/group-tours/57

   ============================================================ */

'use strict';

/* Elaman Travel API integration: public booking creation. */

const defaultApiHost = (() => {
  if (typeof window !== 'undefined' && window.ELAMAN_API_URL) {
    return String(window.ELAMAN_API_URL).replace(/\/$/, '');
  }
  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? String(window.location.hostname).toLowerCase()
    : 'elamantravel.com';
  const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
  if (isLocalDev) return 'http://localhost:8000';
  return 'https://api.elamantravel.com';
})();
const ELAMAN_API_BASE = (window.ELAMAN_API_URL || defaultApiHost).replace(/\/$/, '');
window.ELAMAN_SITE_WHATSAPP = window.ELAMAN_SITE_WHATSAPP || '+996 700 123 456';
window.ELAMAN_SITE_FAQ = window.ELAMAN_SITE_FAQ || [
  {
    question: 'How do I book a tour?',
    answer: 'Choose the tour you love, select your dates, and send a message via WhatsApp or the booking form. Our team will confirm availability and guide you through the next steps.'
  },
  {
    question: 'Can I customize a private trip?',
    answer: 'Yes. We can build a private itinerary for couples, families, friends, or photographers according to your travel dates and interests.'
  },
  {
    question: 'Do you offer support during the trip?',
    answer: 'Yes. Every tour includes local support, 4x4 transport, and direct WhatsApp assistance for any urgent issue during the journey.'
  }
];

function normalizeWhatsAppNumber(value) {
  if (typeof window.normalizeWhatsAppNumber === 'function' && window.normalizeWhatsAppNumber !== normalizeWhatsAppNumber) {
    return window.normalizeWhatsAppNumber(value);
  }
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return '996700123456';
  if (digits.startsWith('996')) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `996${digits.slice(1)}`;
  return digits;
}

function buildWhatsAppLink(text = '') {
  if (typeof window.buildWhatsAppLink === 'function' && window.buildWhatsAppLink !== buildWhatsAppLink) {
    return window.buildWhatsAppLink(text);
  }
  const phone = normalizeWhatsAppNumber(window.ELAMAN_SITE_WHATSAPP || '+996 700 123 456');
  const base = `https://wa.me/${phone}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

function getCurrentTourLanguage() {
  if (typeof window.elamanI18n !== 'undefined' && window.elamanI18n.getLanguage) {
    return window.elamanI18n.getLanguage();
  }
  try {
    const saved = localStorage.getItem('elaman_lang');
    if (saved) return saved;
  } catch (_) {}
  return 'en';
}

function parseFaqItems(rawValue) {
  if (Array.isArray(rawValue)) return rawValue.filter(Boolean);
  if (!rawValue) return window.ELAMAN_SITE_FAQ || [];

  try {
    const parsed = JSON.parse(String(rawValue));
    if (Array.isArray(parsed)) return parsed.filter(Boolean);
  } catch (_) {
    // ignore invalid JSON and keep fallback list
  }

  return window.ELAMAN_SITE_FAQ || [];
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function toggleFaq(btnOrEvent) {
  let target = btnOrEvent;
  if (btnOrEvent && btnOrEvent.currentTarget) target = btnOrEvent.currentTarget;
  else if (btnOrEvent && btnOrEvent.target) target = btnOrEvent.target;

  const item = target && target.closest ? target.closest('.faq-item') : null;
  if (!item) return;

  const container = item.closest('.faq-accordion, .faq-accordion-box') || item.parentElement;
  const isAlreadyOpen = item.classList.contains('open') || item.classList.contains('active');

  // Close all open items in this accordion container
  const siblings = container ? container.querySelectorAll('.faq-item') : document.querySelectorAll('.faq-item');
  siblings.forEach((el) => {
    el.classList.remove('open');
    el.classList.remove('active');
    const ans = el.querySelector('.faq-answer, .faq-body');
    if (ans) ans.style.display = 'none';
  });

  // If clicked item was closed, open it
  if (!isAlreadyOpen) {
    item.classList.add('open');
    item.classList.add('active');
    const ans = item.querySelector('.faq-answer, .faq-body');
    if (ans) ans.style.display = 'block';
  }
}
window.toggleFaq = toggleFaq;

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('.faq-question, .faq-trigger');
  if (trigger && !trigger.hasAttribute('onclick')) {
    toggleFaq(trigger);
  }
});

function renderFaqAccordion(items = window.ELAMAN_SITE_FAQ || []) {
  const container = document.querySelector('.faq-accordion-box, .faq-accordion');
  if (!container) return;

  const faqItems = parseFaqItems(items);
  if (!faqItems.length) return;

  container.innerHTML = faqItems.map((item, index) => {
    const question = item?.question || `Question ${index + 1}`;
    const answer = item?.answer || '';
    const isOpen = index === 0;
    return `
      <div class="faq-item ${isOpen ? 'open active' : ''}" data-no-i18n="1">
        <button class="faq-trigger" type="button" onclick="toggleFaq(this)" data-no-i18n="1">
          <span data-no-i18n="1">${escapeHtml(question)}</span>
          <svg class="faq-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="faq-body" style="display: ${isOpen ? 'block' : 'none'};" data-no-i18n="1">
          <p data-no-i18n="1">${escapeHtml(answer)}</p>
        </div>
      </div>
    `;
  }).join('');
}

function renderFaqForLanguage(targetLang) {
  const lang = (targetLang || getCurrentTourLanguage() || 'en').toLowerCase();
  const rawList = window.ELAMAN_RAW_FAQS;
  if (Array.isArray(rawList) && rawList.length) {
    const localized = rawList.map((item) => {
      let trans = item?.translations || {};
      if (typeof trans === 'string') {
        try { trans = JSON.parse(trans); } catch (_) { trans = {}; }
      }
      const t = trans[lang] || trans[lang.toUpperCase()] || {};
      let q = (t?.question || '').trim();
      let a = (t?.answer || '').trim();

      if (!q || !a) {
        if (lang === 'ky') {
          q = q || (trans.ky?.question || item.question || '');
          a = a || (trans.ky?.answer || item.answer || '');
        } else if (lang === 'en') {
          q = q || (trans.en?.question || item.question || '');
          a = a || (trans.en?.answer || item.answer || '');
        } else if (lang === 'tr') {
          q = q || (trans.tr?.question || item.question || '');
          a = a || (trans.tr?.answer || item.answer || '');
        } else {
          q = q || (trans.ru?.question || trans.en?.question || item.question || '');
          a = a || (trans.ru?.answer || trans.en?.answer || item.answer || '');
        }
      }

      return {
        question: q || item?.question || '',
        answer: a || item?.answer || '',
      };
    }).filter((item) => item.question && item.answer);

    if (localized.length) {
      window.ELAMAN_SITE_FAQ = localized;
      renderFaqAccordion(localized);
      return;
    }
  }

  renderFaqAccordion(window.ELAMAN_SITE_FAQ);
}

async function loadSiteSettings() {
  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? String(window.location.hostname).toLowerCase()
    : 'elamantravel.com';
  const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
  const protocol = (typeof window !== 'undefined' && window.location && window.location.protocol)
    ? window.location.protocol
    : 'https:';
  const apiCandidates = [
    window.ELAMAN_API_URL,
    ...(isLocalDev ? ['http://localhost:8000', 'http://127.0.0.1:8000'] : ['https://api.elamantravel.com'])
  ].filter(Boolean);

  const activeLang = getCurrentTourLanguage();

  const applySiteSettings = (settings) => {
    if (!settings) return;
    if (settings.whatsapp) {
      window.ELAMAN_SITE_WHATSAPP = settings.whatsapp;
      if (typeof window.updateAllWhatsAppLinks === 'function') {
        window.updateAllWhatsAppLinks();
      }
    }
    if (typeof window.updateAllSocialLinksOnPage === 'function') {
      window.updateAllSocialLinksOnPage(settings);
    }
    if (typeof window.updateFooterContactsOnPage === 'function') {
      window.updateFooterContactsOnPage(settings);
    }
  };

  // Reuse single-flight /settings/ loader from public-config.js instead of duplicate 420KB fetch
  if (typeof window.getElamanSettings === 'function') {
    window.getElamanSettings(false).then(applySiteSettings).catch(() => {});
  }

  for (const candidate of apiCandidates) {
    const base = candidate.replace(/\/$/, '');
    try {
      if (typeof window.getElamanSettings !== 'function') {
        fetch(`${base}/settings/`)
          .then((r) => (r.ok ? r.json() : null))
          .then(applySiteSettings)
          .catch(() => {});
      }

      const faqResponse = await fetch(`${base}/faqs/?section=tour_detail&lang=${encodeURIComponent(activeLang)}`);
      if (faqResponse.ok) {
        const faqData = await faqResponse.json();
        const items = Array.isArray(faqData?.items) ? faqData.items : [];
        if (items.length) {
          window.ELAMAN_RAW_FAQS = items;
          renderFaqForLanguage(activeLang);
          return;
        }
      }
    } catch (_) {
      // Try next candidate
    }
  }

  renderFaqAccordion(window.ELAMAN_SITE_FAQ);
}

window.addEventListener('languageChanged', (e) => {
  const newLang = (e && e.detail && e.detail.lang) || getCurrentTourLanguage();
  renderFaqForLanguage(newLang);
});

window.buildWhatsAppLink = buildWhatsAppLink;
window.loadSiteSettings = loadSiteSettings;
window.renderFaqAccordion = renderFaqAccordion;

function elamanImageUrl(value, fallbackImage) {
  if (!value || typeof value !== 'string') {
    return fallbackImage;
  }

  let image = value.trim();

  if (!image) {
    return fallbackImage;
  }

  // Rewrite localhost / 127.0.0.1 image URLs if running in production
  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? String(window.location.hostname).toLowerCase()
    : '';
  const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
  if (!isLocalDev && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i.test(image)) {
    image = image.replace(/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/, ELAMAN_API_BASE);
  }

  // Eski kayıtlar tam URL kullanıyorsa onları koru.
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  if (image.startsWith('/media/')) {
    return `${ELAMAN_API_BASE}${image}`;
  }

  // R2 nesne anahtarlarını backend üzerinden göster.
  const key = image.replace(/^\/+/, '').replace(/^media\/images\//, '');

  return `${ELAMAN_API_BASE}/media/images/${key
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
}

function elamanNormalize(value) {

  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')

    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

}

function elamanDateToISO(value) {

  const text = String(value || '').trim();

  // If text contains an ISO date YYYY-MM-DD anywhere (e.g. 'Private Start: 2026-11-15' or range)
  const match = text.match(/\d{4}-\d{2}-\d{2}/);
  if (match) return match[0];

  // Date ranges in the UI start with the requested departure date.
  const firstDate = text.split(/\s+[–—-]\s+/)[0].trim();

  const parsed = new Date(firstDate);

  if (Number.isNaN(parsed.getTime())) return null;

  const year = parsed.getFullYear();

  const month = String(parsed.getMonth() + 1).padStart(2, '0');

  const day = String(parsed.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;

}

function elamanFormatDepartureDate(value) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

async function elamanFindDatabaseTour({ legacyId, title }) {

  const response = await fetch(`${ELAMAN_API_BASE}/tours/`);

  if (!response.ok) throw new Error('Tur listesi API üzerinden alınamadı.');

  const tours = await response.json();

  const normalizedTitle = elamanNormalize(title);

  const legacySlugs = {

    'ala-kul': 'ala-kul',

    'issyk-kul': 'issyk-kul',

    '57': 'sary-chelek',

    '51': 'oriental-bazaars-of-uzbekistan',

    '50': 'samarkand-and-bukhara-express',

    '49': 'classic-samarkand',

    '45': 'astana-for-the-weekend',

    '44': 'kolsai-and-kaindy',

    '43': 'almaty-and-charyn-canyon',

    '39': 'son-kul-and-the-life-of-nomads',

    '38': 'issyk-kul-and-tien-shan-mountains',

    '37': 'classic-tour-of-kyrgyzstan'

  };

  const expectedSlug = legacySlugs[String(legacyId || '')] || elamanNormalize(legacyId) || elamanNormalize(title);

  return tours.find(t => t.is_active && elamanNormalize(t.slug) === expectedSlug)

    || tours.find(t => t.is_active && elamanNormalize(t.title) === normalizedTitle)

    || null;

}

async function elamanCreateBooking({ legacyId, title, dateRange, fullName, phone, adults, children, comments, services, email }) {

  const tour = await elamanFindDatabaseTour({ legacyId, title });

  if (!tour) {

    throw new Error(`“${title}” turu henüz veritabanındaki aktif turlarla eşleşmiyor. Admin panelinden bu turu ekleyip slug alanını kontrol edin; rezervasyon kaydedilmedi.`);

  }

  const preferredDate = elamanDateToISO(dateRange);

  if (!preferredDate) throw new Error('Tur tarihi okunamadı. Lütfen geçerli bir tarih seçin.');

  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);

  if (parts.length < 2) throw new Error('Lütfen adınızı ve soyadınızı ayrı ayrı girin.');

  const adultCount = Math.max(0, Number.parseInt(adults, 10) || 0);

  const childCount = Math.max(0, Number.parseInt(children, 10) || 0);

  if (adultCount + childCount < 1) throw new Error('En az bir katılımcı seçmelisiniz.');

  const messageParts = [];

  // Keep the complete admin-selected date range in the booking record.
  messageParts.push(`Selected tour dates: ${String(dateRange || '').trim()}`);

  if (childCount) messageParts.push(`Children: ${childCount}`);

  if (email) messageParts.push(`Email: ${email}`);

  if (services?.length) messageParts.push(`Extra services: ${services.join(', ')}`);

  if (comments) messageParts.push(`Comments: ${comments}`);

  messageParts.push(`Estimated tour currency: ${tour.currency}; listed price: ${tour.price}`);

  const response = await fetch(`${ELAMAN_API_BASE}/bookings/`, {

    method: 'POST',

    headers: { 'Content-Type': 'application/json' },

    body: JSON.stringify({

      tour_id: tour.id,

      first_name: parts[0],

      last_name: parts.slice(1).join(' '),

      phone: String(phone || '').trim(),

      email: email ? String(email).trim() : null,

      preferred_date: preferredDate,

      people_count: adultCount + childCount,

      message: messageParts.join('\n').slice(0, 2000) || null

    })

  });

  let payload = {};

  try { payload = await response.json(); } catch (_) { }

  if (!response.ok) {
    try {
      const fbRes = await fetch(`${ELAMAN_API_BASE}/private-inquiries/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: `${parts[0]} ${parts.slice(1).join(' ')}`.trim() || 'Guest',
          phone: String(phone || '').trim() || '+996000000000',
          email: email ? String(email).trim() : 'guest@elamantravel.kg',
          message: `Booking for ${tour.title} (Date: ${preferredDate}, People: ${adultCount + childCount})\n${messageParts.join('\n')}`,
          source_page: 'tour.html'
        })
      });
      if (fbRes.ok) return await fbRes.json();
    } catch (_) {}
    const detail = payload.detail;

    throw new Error(typeof detail === 'string' ? detail : 'Rezervasyon API tarafından kabul edilmedi.');

  }

  return payload;

}

function elamanShowBookingError(message, form) {

  let errorBox = document.getElementById('elamanBookingError');

  if (!errorBox) {

    errorBox = document.createElement('div');

    errorBox.id = 'elamanBookingError';

    errorBox.setAttribute('role', 'alert');

    errorBox.style.cssText = 'margin:12px 0;padding:12px 14px;border:1px solid #e5a3a3;border-radius:8px;background:#fff2f2;color:#8a1c1c;font-size:14px;';

    (form || document.getElementById('bookingModalForm') || document.body).prepend(errorBox);

  }

  errorBox.textContent = message;

  errorBox.style.display = 'block';

}

function elamanClearBookingError() {

  const box = document.getElementById('elamanBookingError');

  if (box) { box.textContent = ''; box.style.display = 'none'; }

}

const toursFullData = {

  'sary-chelek': {

    id: '57',

    title: 'Тур по Сары-Челек (Sary-Chelek Biosphere Reserve)',

    category: 'Kyrgyzstan',

    heroImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=900&auto=format&fit=crop&q=80',

    duration: '2 days / 1 night',

    groupSize: 'Up to 10 persons',

    difficulty: 'Easy',

    season: 'Warm (May – Oct)',

    price: '1,000',

    currency: 'USD',

    dates: [

      '10 May 2026 – 11 May 2026',

      '24 May 2026 – 25 May 2026',

      '07 Jun 2026 – 08 Jun 2026',

      '21 Jun 2026 – 22 Jun 2026',

      '05 Jul 2026 – 06 Jul 2026',

      '19 Jul 2026 – 20 Jul 2026'

    ],

    overviewDesc: 'Sary-Chelek Biosphere Reserve is one of Central Asia’s most sacred and pristine ecological sanctuaries. Enclosed by the Chatkal mountain range, this alpine paradise is famed for its 7 sapphire lakes, ancient walnut forests, and rare flora and fauna.',

    programme: [

      {

        day: 1,

        title: 'Meeting with guide, scenic transfer & arrival at yurt camp',

        desc: 'Meet your guide and professional 4x4 driver in Bishkek/Osh. Scenic drive through picturesque valleys, panoramic photo stops at Toktogul reservoir, and traditional welcome tea at the foot of Sary-Chelek.',

        image: 'https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=600&auto=format&fit=crop&q=80',

        tags: ['Meeting', 'Transfer', 'Scenic Drive'],

        stats: { altitude: '763 m', walking: '2 km', byCar: '310–330 km', accommodation: 'Heated Eco-Yurt' }

      },

      {

        day: 2,

        title: 'Arrival at Sary-Chelek main lake & 7 lakes forest hike',

        desc: 'Morning sunrise over the mountains. Boat ride on the mirror-like surface of Sary-Chelek lake, followed by a gentle hike through relic walnut groves to Kalha-Kul and Iri-Kul lakes. Fresh trout lunch and evening farewell.',

        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',

        tags: ['Boat Cruise', 'Hiking', 'Swimming', 'Photography'],

        stats: { altitude: '1,876 m', walking: '12–15 km', byCar: '15 km', accommodation: 'Departure' }

      }

    ],

    places: [

      {

        name: 'Sary-Chelek Main Lake',

        location: 'Chatkal Range',

        desc: 'A crystal clear alpine lake with turquoise waters, surrounded by dramatic rock pinnacles.',

        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=80'

      },

      {

        name: 'Relic Walnut Forests',

        location: 'Arkyt Valley',

        desc: 'Ancient biosphere sanctuary containing native walnut, wild apple, and pistachio groves.',

        image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=500&auto=format&fit=crop&q=80'

      },

      {

        name: 'Iri-Kul & Kalha-Kul Lakes',

        location: 'Upper Plateau',

        desc: 'Quiet hidden glacial lakes where water temperatures allow summer swimming and fishing.',

        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&auto=format&fit=crop&q=80'

      }

    ],

    included: [

      'All transfers in comfortable 4x4 / Sprinter with A/C',

      'Accommodation in traditional eco-yurts or guest house',

      '3 meals a day (authentic Kyrgyz traditional cuisine)',

      'Certified multilingual guide and ranger accompaniment',

      'Entrance permits and ecology fees for Sary-Chelek Reserve',

      'Scenic motorboat excursion across the main lake'

    ],

    notIncluded: [

      'International airfares to/from Kyrgyzstan',

      'Personal medical insurance',

      'Alcoholic beverages and personal expenses',

      'Tips for drivers and mountain guides'

    ]

  },

  'issyk-kul': {

    id: 'issyk-kul',

    title: 'Issyk-Kul Lake & Canyons Explorer',

    category: 'Kyrgyzstan',

    heroImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',

    duration: '5 days / 4 nights',

    groupSize: 'Up to 12 persons',

    difficulty: 'Easy',

    season: 'May – October',

    price: '450',

    currency: 'USD',

    dates: [

      '12 May 2026 – 16 May 2026',

      '26 May 2026 – 30 May 2026',

      '09 Jun 2026 – 13 Jun 2026',

      '23 Jun 2026 – 27 Jun 2026',

      '07 Jul 2026 – 11 Jul 2026',

      '21 Jul 2026 – 25 Jul 2026'

    ],

    overviewDesc: 'Known as the "Pearl of Tien Shan", Issyk-Kul is the second-largest alpine lake in the world. This circuit tour explores both the tranquil sandy northern shore and the wild southern shore with red sandstone fairy tale canyons, waterfalls, and eagle hunting demonstrations.',

    programme: [

      {

        day: 1,

        title: 'Bishkek to Cholpon-Ata via Ancient Burana Tower',

        desc: 'Departure from Bishkek. Visit the 11th-century Burana Tower on the ancient Silk Road. Arrive at Cholpon-Ata resort on the lake shore.',

        image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=600&auto=format&fit=crop&q=80',

        tags: ['Silk Road', 'Petroglyphs', 'Lake Shore'],

        stats: { altitude: '1,607 m', walking: '3 km', byCar: '260 km', accommodation: 'Lakeside Boutique Resort' }

      },

      {

        day: 2,

        title: 'Grigoriev & Semenov Gorges Exploration',

        desc: 'Explore evergreen pine-covered canyons, try fresh mountain honey, and taste fresh river trout beside rushing mountain streams.',

        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',

        tags: ['Gorges', 'Horse Riding', 'Trout Lunch'],

        stats: { altitude: '2,100 m', walking: '6 km', byCar: '120 km', accommodation: 'Resort' }

      },

      {

        day: 3,

        title: 'Karakol City Tour & Jeti-Oguz Red Cliffs',

        desc: 'Visit the unique wooden Dungan Mosque built without a single nail and Holy Trinity Cathedral. Drive to the iconic Seven Bulls red rock formation.',

        image: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=600&auto=format&fit=crop&q=80',

        tags: ['Culture', 'History', 'Red Rocks'],

        stats: { altitude: '1,760 m', walking: '4 km', byCar: '140 km', accommodation: 'Hotel in Karakol' }

      },

      {

        day: 4,

        title: 'Fairy Tale (Skazka) Canyon & Eagle Hunter Masterclass',

        desc: 'Hike through alien-like red and yellow canyon formations. In Bokonbaevo, witness a traditional golden eagle and falconry demonstration.',

        image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80',

        tags: ['Canyons', 'Eagle Hunting', 'Yurt Camp'],

        stats: { altitude: '1,650 m', walking: '5 km', byCar: '180 km', accommodation: 'Authentic Yurt Camp' }

      },

      {

        day: 5,

        title: 'Morning Lake Swim & Return to Bishkek',

        desc: 'Enjoy a refreshing swim in the crystal lake, buy local souvenirs in Kochkor, and scenic transfer back to Bishkek.',

        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',

        tags: ['Lake Swim', 'Handicrafts', 'Return Transfer'],

        stats: { altitude: '800 m', walking: '2 km', byCar: '270 km', accommodation: 'Bishkek Hotel / Flight' }

      }

    ],

    places: [

      {

        name: 'Skazka (Fairy Tale) Canyon',

        location: 'South Shore',

        desc: 'Whimsical red rock formations carved by millions of years of wind and water.',

        image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=500&auto=format&fit=crop&q=80'

      },

      {

        name: 'Jeti-Oguz Red Rocks',

        location: 'Karakol',

        desc: 'Legendary Seven Bulls and Broken Heart crimson geological marvels.',

        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&auto=format&fit=crop&q=80'

      },

      {

        name: 'Barskoon Waterfalls',

        location: 'Barskoon Gorge',

        desc: 'Towering mountain cascades nestled among Tien Shan fir trees.',

        image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=500&auto=format&fit=crop&q=80'

      }

    ],

    included: [

      'Modern Mercedes-Benz Sprinter / SUV throughout',

      'Hotels and heated yurt camp accommodations',

      'Breakfasts, lunches, and dinners included daily',

      'Professional English/Russian speaking guide',

      'Eagle hunting folklore show ticket',

      'All national park & museum entry fees'

    ],

    notIncluded: [

      'Flights to/from Manas International Airport',

      'Alcoholic beverages and personal shopping',

      'Single room supplement (optional)'

    ]

  },

  'ala-kul': {

    id: 'ala-kul',

    title: 'Ala-Kul Alpine Lake Trekking Expedition',

    category: 'Trekking',

    heroImage: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80',

    duration: '4 days / 3 nights',

    groupSize: 'Up to 8 persons',

    difficulty: 'Moderate / Challenging',

    season: 'June – September',

    price: '360',

    currency: 'USD',

    dates: [

      '15 Jun 2026 – 18 Jun 2026',

      '29 Jun 2026 – 02 Jul 2026',

      '13 Jul 2026 – 16 Jul 2026',

      '27 Jul 2026 – 30 Jul 2026',

      '10 Aug 2026 – 13 Aug 2026',

      '24 Aug 2026 – 27 Aug 2026'

    ],

    overviewDesc: 'Ascend to the world-famous Ala-Kul glacial lake perched at 3,560 meters altitude in the Terskey Alatoo range. Cross the scenic Ala-Kul pass (3,914m) and descend into the paradise of Altyn-Arashan valley with natural radon hot springs.',

    programme: [

      {

        day: 1,

        title: 'Karakol Valley to Sirota Camp',

        desc: 'Start trekking along the rushing Karakol River through fir forests to the rustic wooden shelter of Sirota camp.',

        image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&auto=format&fit=crop&q=80',

        tags: ['Hiking', 'Forest Trail', 'Wilderness'],

        stats: { altitude: '2,800 m', walking: '14 km', byCar: '15 km', accommodation: 'Tents / Mountain Camp' }

      },

      {

        day: 2,

        title: 'Ala-Kul Lake & Over the 3,914m Pass',

        desc: 'Hike up to the breathtaking turquoise Ala-Kul lake. Traverse the panoramic pass with views of Palatka peak (5,016m) and descend to Altyn-Arashan.',

        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',

        tags: ['Pass Crossing', 'Glacial Lake', 'Panorama'],

        stats: { altitude: '3,914 m', walking: '18 km', byCar: '0 km', accommodation: 'Mountain Guest House / Yurt' }

      },

      {

        day: 3,

        title: 'Thermal Hot Springs & Altyn-Arashan Valley',

        desc: 'Soak tired muscles in private natural hot spring baths. Horse riding excursions up the valley toward Peak Palatka.',

        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',

        tags: ['Hot Springs', 'Recovery', 'Horseback'],

        stats: { altitude: '2,600 m', walking: '6 km', byCar: '0 km', accommodation: 'Guest House' }

      },

      {

        day: 4,

        title: 'Descent to Ak-Suu & Return to Karakol',

        desc: 'Walk or off-road UAZ transfer down the picturesque gorge to Ak-Suu village and return to Karakol town for a victory dinner.',

        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',

        tags: ['Descent', 'Offroad UAZ', 'Celebration'],

        stats: { altitude: '1,760 m', walking: '10 km', byCar: '25 km', accommodation: 'Karakol Hotel' }

      }

    ],

    places: [

      {

        name: 'Ala-Kul Glacial Lake',

        location: '3,560 meters',

        desc: 'A vivid turquoise lake reflecting dramatic surrounding snowy peaks.',

        image: 'https://images.unsplash.com/photo-1596793393989-9a1ac5a66574?w=500&auto=format&fit=crop&q=80'

      },

      {

        name: 'Altyn-Arashan Valley',

        location: 'Golden Spa Valley',

        desc: 'A lush alpine valley celebrated for natural mineral hot baths and wooden chalets.',

        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=80'

      }

    ],

    included: [

      'Certified high-altitude mountain guide',

      'Camp gear (tents, mats, cooking equipment)',

      'All meals on the trek cooked by camp chef',

      'Altyn-Arashan thermal hot spring entries',

      'Military 4x4 UAZ transfer in the gorge'

    ],

    notIncluded: ['Personal trekking gear (boots, sleeping bag)', 'Porter service (available on request)']

  },

  '51': {

    id: '51',

    title: 'Oriental bazaars of Uzbekistan',

    category: 'Uzbekistan',

    heroImage: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=900&auto=format&fit=crop&q=80',

    duration: '4 days / 3 nights',

    groupSize: 'Up to 14 persons',

    difficulty: 'Easy',

    season: 'Spring & Autumn (Best: Sep–Nov)',

    price: '690',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 22 Oct 2026',

      '05 Nov 2026 – 08 Nov 2026',

      '15 Mar 2027 – 18 Mar 2027',

      '10 Apr 2027 – 13 Apr 2027'

    ],

    overviewDesc: 'Step into the vibrant colors and aromas of ancient Silk Road bazaars. Explore Samarkand’s sapphire domes, Bukhara’s medieval trading domes, authentic spice markets, artisan ceramic workshops, and legendary Silk Road caravanserais.',

    programme: [

      {

        day: 1,

        title: 'Arrival in Tashkent & Metro Architecture Tour',

        desc: 'Welcome to Tashkent. Explore the Chorsu Bazaar and the stunning subterranean palaces of the Tashkent Metro.',

        image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&auto=format&fit=crop&q=80',

        tags: ['Capital', 'Bazaar', 'Metro'],

        stats: { altitude: '450 m', walking: '4 km', byCar: '30 km', accommodation: '4* Tashkent Hotel' }

      },

      {

        day: 2,

        title: 'High-Speed Afrosiyob Train to Samarkand',

        desc: 'Morning express train to Samarkand. Marvel at the world-famous Registan Square and Gur-e-Amir Mausoleum.',

        image: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=600&auto=format&fit=crop&q=80',

        tags: ['Bullet Train', 'Registan', 'Mausoleum'],

        stats: { altitude: '702 m', walking: '5 km', byCar: 'Train 300 km', accommodation: 'Boutique Hotel Samarkand' }

      },

      {

        day: 3,

        title: 'Shahi Zinda Necropolis & Bibi-Khanym Mosque',

        desc: 'Avenue of blue tiled mausoleums at Shahi-Zinda and tasting traditional Samarkand plov at local chaikhana.',

        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',

        tags: ['Tilework', 'Architecture', 'Gastronomy'],

        stats: { altitude: '702 m', walking: '6 km', byCar: '20 km', accommodation: 'Boutique Hotel Samarkand' }

      },

      {

        day: 4,

        title: 'Bukhara Express & Farewell Bazaar Shopping',

        desc: 'Visit ancient silk and carpet markets, buy spices and saffron, and transfer for departure.',

        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',

        tags: ['Old Town', 'Shopping', 'Departure'],

        stats: { altitude: '450 m', walking: '3 km', byCar: '35 km', accommodation: 'Departure' }

      }

    ],

    places: [

      { name: 'Registan Square', location: 'Samarkand', desc: 'The iconic triumvirate of blue-mosaic madrassahs dating back to the 15th-17th centuries.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=500&auto=format&fit=crop&q=80' },

      { name: 'Chorsu Bazaar', location: 'Tashkent', desc: 'Enormous domed oriental market overflowing with fresh bread, spices, and dried fruits.', image: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=500&auto=format&fit=crop&q=80' }

    ],

    included: [

      'Boutique 4-star hotels in Tashkent & Samarkand',

      'All high-speed Afrosiyob bullet train tickets',

      'Full buffet breakfasts and authentic plov tasting',

      'Certified English/Russian speaking historian guides',

      'All museum and madrassah entry tickets'

    ],

    notIncluded: ['International flights to Tashkent', 'Lunches & personal shopping', 'Tips for guides and drivers']

  },

  '50': {

    id: '50',

    title: 'Samarkand and Bukhara express',

    category: 'Uzbekistan',

    heroImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&auto=format&fit=crop&q=80',

    duration: '5 days / 4 nights',

    groupSize: 'Up to 12 persons',

    difficulty: 'Easy',

    season: 'March – November',

    price: '840',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 23 Oct 2026',

      '12 Nov 2026 – 16 Nov 2026',

      '22 Mar 2027 – 26 Mar 2027',

      '15 Apr 2027 – 19 Apr 2027'

    ],

    overviewDesc: 'An enchanting express odyssey through the twin gems of Islamic Central Asia. Journey by high-speed bullet train between Samarkand and Bukhara, marveling at towering minarets, ancient fortress citadels, and timeless bazaar domes.',

    programme: [

      { day: 1, title: 'Arrival in Samarkand & Evening Illumination', desc: 'Transfer to boutique hotel. Evening stroll through Registan illuminated in glowing gold light.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&auto=format&fit=crop&q=80', tags: ['Samarkand', 'Evening Tour'], stats: { altitude: '702 m', walking: '3 km', byCar: '20 km', accommodation: 'Boutique Hotel' } },

      { day: 2, title: 'Grand Samarkand: Gur-e-Amir & Shahi Zinda', desc: 'Tomb of Tamerlane, Bibi-Khanym mosque, and the sacred cobalt alley of Shahi Zinda.', image: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=600&auto=format&fit=crop&q=80', tags: ['History', 'Architecture'], stats: { altitude: '702 m', walking: '6 km', byCar: '15 km', accommodation: 'Boutique Hotel' } },

      { day: 3, title: 'Afrosiyob Train to Bukhara & Lyabi-Hauz', desc: 'Express train across the steppe to Bukhara. Evening tea under mulberry trees at Lyabi-Hauz.', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80', tags: ['Bullet Train', 'Old Bukhara'], stats: { altitude: '225 m', walking: '4 km', byCar: 'Train 270 km', accommodation: 'Madrassah Hotel' } },

      { day: 4, title: 'Ark Fortress, Kalyan Minaret & Trading Domes', desc: 'Full-day exploration of UNESCO-listed Old Bukhara, copper craft shops, and Kalyan mosque.', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80', tags: ['Fortress', 'Minaret'], stats: { altitude: '225 m', walking: '5 km', byCar: '10 km', accommodation: 'Madrassah Hotel' } },

      { day: 5, title: 'Summer Palace of the Emir & Departure', desc: 'Visit Sitorai Mokhi-Khosa palace of the last Emir of Bukhara before departure transfer.', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80', tags: ['Palace', 'Departure'], stats: { altitude: '225 m', walking: '2 km', byCar: '25 km', accommodation: 'Airport' } }

    ],

    places: [

      { name: 'Kalyan Minaret', location: 'Bukhara', desc: 'Magnificent 12th-century tower standing 45.6 meters above the desert.', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&auto=format&fit=crop&q=80' },

      { name: 'Registan Square', location: 'Samarkand', desc: 'World renown ensemble of Ulugh Beg, Sher-Dor, and Tilya-Kori madrassahs.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['4 nights in authentic boutique heritage hotels', 'Afrosiyob bullet train tickets', 'Daily breakfasts & 2 traditional dinners', 'All entrance tickets and guided excursions'],

    notIncluded: ['International flights', 'Personal purchases', 'Tips for drivers and guides']

  },

  '49': {

    id: '49',

    title: 'Classic Samarkand',

    category: 'Uzbekistan',

    heroImage: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&auto=format&fit=crop&q=80',

    duration: '3 days / 2 nights',

    groupSize: 'Up to 15 persons',

    difficulty: 'Easy',

    season: 'All Year',

    price: '560',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 21 Oct 2026',

      '02 Nov 2026 – 04 Nov 2026',

      '14 Mar 2027 – 16 Mar 2027'

    ],

    overviewDesc: 'A compact weekend getaway to the storied capital of Tamerlane. Behold the turquoise tiles of Registan, uncover medieval astronomy at Ulugh Beg Observatory, and taste authentic Silk Road bread and plov.',

    programme: [

      { day: 1, title: 'Arrival & Registan Masterpiece', desc: 'Welcome to Samarkand, check-in, and guided discovery of Registan Square.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&auto=format&fit=crop&q=80', tags: ['Registan'], stats: { altitude: '702 m', walking: '4 km', byCar: '20 km', accommodation: 'Boutique Hotel' } },

      { day: 2, title: 'Shahi Zinda, Gur-e-Amir & Siab Bazaar', desc: 'Necropolis of royal mausoleums and bustling Siab bread and dried fruit market.', image: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=600&auto=format&fit=crop&q=80', tags: ['Tilework', 'Market'], stats: { altitude: '702 m', walking: '5 km', byCar: '15 km', accommodation: 'Boutique Hotel' } },

      { day: 3, title: 'Silk Paper Factory & Departure', desc: 'Traditional Konigil mulberry paper workshop demonstration and departure transfer.', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80', tags: ['Crafts', 'Transfer'], stats: { altitude: '702 m', walking: '2 km', byCar: '25 km', accommodation: 'Airport' } }

    ],

    places: [

      { name: 'Registan Square', location: 'Samarkand', desc: 'Heart of ancient Samarkand with three ornate Islamic colleges.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['2 nights boutique hotel accommodation', 'Guided tours with certified historian', 'All entrance permits & transfers', 'Breakfasts included'],

    notIncluded: ['International flights', 'Meals not specified', 'Personal items']

  },

  '45': {

    id: '45',

    title: 'Astana for the weekend',

    category: 'Kazakhstan',

    heroImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&auto=format&fit=crop&q=80',

    duration: '3 days / 2 nights',

    groupSize: 'Up to 12 persons',

    difficulty: 'Easy',

    season: 'May – October',

    price: '540',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 21 Oct 2026',

      '06 Nov 2026 – 08 Nov 2026',

      '15 May 2027 – 17 May 2027'

    ],

    overviewDesc: 'Discover the futuristic skyline of Kazakhstan’s cutting-edge capital. Marvel at Baiterek Tower, Norman Foster’s Khan Shatyr tent, the Palace of Peace and Reconciliation, and the world’s largest sphere building at Nur Alem.',

    programme: [

      { day: 1, title: 'Futuristic Architecture & Baiterek Tower', desc: 'Arrival in Astana. Ascend Baiterek Tower for sweeping panoramic views of the modern capital.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80', tags: ['Skyline', 'Baiterek'], stats: { altitude: '347 m', walking: '4 km', byCar: '25 km', accommodation: '5* Modern Hotel' } },

      { day: 2, title: 'EXPO Sphere, Grand Mosque & Khan Shatyr', desc: 'Visit the world’s largest spherical building Nur Alem, the breathtaking Grand Mosque, and Khan Shatyr.', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&auto=format&fit=crop&q=80', tags: ['EXPO', 'Mosque'], stats: { altitude: '347 m', walking: '5 km', byCar: '30 km', accommodation: '5* Modern Hotel' } },

      { day: 3, title: 'National Museum of Kazakhstan & Departure', desc: 'Explore the Hall of Gold and the famous Golden Man artifact before airport departure.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80', tags: ['Museum', 'Departure'], stats: { altitude: '347 m', walking: '3 km', byCar: '20 km', accommodation: 'Airport' } }

    ],

    places: [

      { name: 'Baiterek Monument', location: 'Astana', desc: 'The 105-meter symbol of Kazakh renewal, representing the sacred Samruk tree.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['4/5* hotel in Astana center', 'All transfers in premium vehicle', 'Museum and monument tickets', 'Breakfasts included'],

    notIncluded: ['Airfares to Astana', 'Personal expenses']

  },

  '44': {

    id: '44',

    title: 'Kolsai and Kaindy',

    category: 'Kazakhstan',

    heroImage: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&auto=format&fit=crop&q=80',

    duration: '4 days / 3 nights',

    groupSize: 'Up to 10 persons',

    difficulty: 'Moderate',

    season: 'May – October',

    price: '720',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 22 Oct 2026',

      '14 Nov 2026 – 17 Nov 2026',

      '18 May 2027 – 21 May 2027'

    ],

    overviewDesc: 'Venture into the heart of the Tien Shan mountains in Kazakhstan. Witness the ethereal sunken birch forest of Lake Kaindy, the deep sapphire alpine pearls of Kolsai Lakes, and traditional Kazakh village hospitality in Saty.',

    programme: [

      { day: 1, title: 'Almaty to Saty Village via Black Canyon', desc: 'Scenic drive from Almaty through Charyn and Black Canyon to rustic guest houses in Saty village.', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&auto=format&fit=crop&q=80', tags: ['Scenic Drive', 'Village'], stats: { altitude: '1,500 m', walking: '2 km', byCar: '290 km', accommodation: 'Eco Guest House in Saty' } },

      { day: 2, title: 'Sunken Forest of Lake Kaindy', desc: '4x4 excursion up the gorge to Lake Kaindy, famous for submerged spruce trunks protruding through crystal water.', image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600&auto=format&fit=crop&q=80', tags: ['Sunken Forest', '4x4'], stats: { altitude: '1,867 m', walking: '6 km', byCar: '30 km', accommodation: 'Eco Guest House' } },

      { day: 3, title: 'Kolsai Lake 1 & Hike to Kolsai 2', desc: 'Pristine emerald waters of Kolsai Lake. Optional boat ride or horseback riding along the pine-fringed trail.', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80', tags: ['Alpine Lake', 'Horseback'], stats: { altitude: '1,818 m', walking: '8 km', byCar: '25 km', accommodation: 'Eco Guest House' } },

      { day: 4, title: 'Charyn Canyon Grand Vista & Return to Almaty', desc: 'Walk down the Valley of Castles in Charyn Canyon before returning to Almaty.', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&auto=format&fit=crop&q=80', tags: ['Canyon', 'Almaty'], stats: { altitude: '800 m', walking: '4 km', byCar: '280 km', accommodation: 'Almaty Hotel / Flight' } }

    ],

    places: [

      { name: 'Lake Kaindy', location: 'Tien Shan', desc: 'Natural wonder created by an earthquake in 1911, preserving a sunken spruce forest.', image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['4x4 mountain transportation', '3 nights eco guest house with home-cooked meals', 'All national park eco fees', 'Experienced English-speaking guide'],

    notIncluded: ['Personal gear', 'Horse rentals', 'Tips']

  },

  '43': {

    id: '43',

    title: 'Almaty and Charyn Canyon',

    category: 'Kazakhstan',

    heroImage: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&auto=format&fit=crop&q=80',

    duration: '3 days / 2 nights',

    groupSize: 'Up to 12 persons',

    difficulty: 'Easy',

    season: 'Year Round',

    price: '590',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 21 Oct 2026',

      '10 Nov 2026 – 12 Nov 2026',

      '14 Apr 2027 – 16 Apr 2027'

    ],

    overviewDesc: 'Experience the cultural capital of Kazakhstan nestled against the snow-capped Zailiyskiy Alatau mountains. Combine city elegance, Medeu ice arena, and the dramatic red sandstone "Valley of Castles" in Charyn Canyon.',

    programme: [

      { day: 1, title: 'Almaty City & Green Bazaar', desc: 'Ascension Cathedral in Panfilov Park, Green Bazaar, and Kok Tobe cable car sunset.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&auto=format&fit=crop&q=80', tags: ['City Tour', 'Bazaar'], stats: { altitude: '850 m', walking: '4 km', byCar: '25 km', accommodation: '4* Hotel Almaty' } },

      { day: 2, title: 'Charyn Canyon Valley of Castles Expedition', desc: 'Full-day trip to Charyn Canyon. Hike along the dramatic sandstone river gorge.', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&auto=format&fit=crop&q=80', tags: ['Canyon', 'Hiking'], stats: { altitude: '1,000 m', walking: '5 km', byCar: '400 km roundtrip', accommodation: '4* Hotel Almaty' } },

      { day: 3, title: 'Medeu High-Altitude Rink & Shymbulak Peak', desc: 'Cable car to Shymbulak ski resort (3,200m) for breathtaking glacial panoramas.', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80', tags: ['Mountains', 'Cable Car'], stats: { altitude: '3,200 m', walking: '3 km', byCar: '35 km', accommodation: 'Airport' } }

    ],

    places: [

      { name: 'Charyn Canyon', location: 'Almaty Region', desc: 'A 90km canyon comparable in splendor to the American Grand Canyon.', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['2 nights 4-star hotel in Almaty', 'All transport and cable car tickets', 'National park entry permits', 'Guide accompaniment'],

    notIncluded: ['Flights to Almaty', 'Lunches & dinners']

  },

  '39': {

    id: '39',

    title: 'Son-Kul and the life of nomads',

    category: 'Kyrgyzstan',

    heroImage: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=900&auto=format&fit=crop&q=80',

    duration: '4 days / 3 nights',

    groupSize: 'Up to 10 persons',

    difficulty: 'Moderate',

    season: 'June – September',

    price: '520',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 22 Oct 2026',

      '10 Jun 2026 – 13 Jun 2026',

      '01 Jul 2026 – 04 Jul 2026',

      '20 Jul 2026 – 23 Jul 2026'

    ],

    overviewDesc: 'Live the legendary lifestyle of ancient nomads on the high-altitude pastures of Son-Kul Lake (3,016m). Sleep in authentic felt yurts, drink fresh kymyz, ride horses across boundless steppe, and gaze at unpolluted starry night skies.',

    programme: [

      { day: 1, title: 'Bishkek to Kochkor via Burana Tower', desc: 'Silk Road Burana minaret stop, traditional felt carpet making workshop in Kochkor.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&auto=format&fit=crop&q=80', tags: ['Silk Road', 'Felt Craft'], stats: { altitude: '1,800 m', walking: '3 km', byCar: '220 km', accommodation: 'Homestay Kochkor' } },

      { day: 2, title: 'Kalmak-Ashuu Pass to High Alpine Son-Kul', desc: 'Ascend over the 3,446m pass to the boundless shores of Son-Kul lake. Settle in traditional yurt camp.', image: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=600&auto=format&fit=crop&q=80', tags: ['Pass', 'Yurt Camp'], stats: { altitude: '3,016 m', walking: '4 km', byCar: '120 km', accommodation: 'Felt Yurt by the Lake' } },

      { day: 3, title: 'Nomadic Life, Horseback Riding & Sunset', desc: 'Experience milking mares, watch national horse games, ride across alpine pastures, and stargazing.', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80', tags: ['Horseback', 'Nomad Life'], stats: { altitude: '3,016 m', walking: '6 km', byCar: '10 km', accommodation: 'Felt Yurt' } },

      { day: 4, title: '33 Parrots Pass & Return to Bishkek', desc: 'Descend through serpentine 33 Parrots pass and lush waterfall canyon back to Bishkek.', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80', tags: ['Pass', 'Return'], stats: { altitude: '800 m', walking: '2 km', byCar: '320 km', accommodation: 'Bishkek Hotel / Flight' } }

    ],

    places: [

      { name: 'Son-Kul Alpine Lake', location: 'Naryn Region', desc: 'Pristine highland lake enclosed by virgin summer pastures where nomads graze thousands of horses.', image: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['4x4 vehicle with experienced mountain driver', 'All accommodation including heated lakeside yurts', 'All traditional meals daily', 'Felt masterclass & horse riding experience'],

    notIncluded: ['International flights', 'Alcohol & personal items']

  },

  '38': {

    id: '38',

    title: 'Issyk-Kul and the Tien Shan mountains',

    category: 'Kyrgyzstan',

    heroImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80',

    duration: '6 days / 5 nights',

    groupSize: 'Up to 12 persons',

    difficulty: 'Easy / Moderate',

    season: 'May – October',

    price: '760',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 24 Oct 2026',

      '05 Jul 2026 – 10 Jul 2026',

      '02 Aug 2026 – 07 Aug 2026'

    ],

    overviewDesc: 'A panoramic grand tour of Kyrgyzstan’s ultimate alpine landscapes. Journey around the entire perimeter of Issyk-Kul lake, venture into deep gorges, explore Karakol’s cultural melting pot, and admire towering glacial peaks.',

    programme: [

      { day: 1, title: 'Bishkek to Cholpon-Ata Lake Resort', desc: 'Burana tower stop, petroglyphs open-air museum, and relaxing by the lake.', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80', tags: ['Petroglyphs', 'Resort'], stats: { altitude: '1,607 m', walking: '3 km', byCar: '260 km', accommodation: 'Resort' } },

      { day: 2, title: 'Grigoriev Gorge & Semenov Gorge', desc: 'Pine forests, rushing mountain rivers, and honey tasting.', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80', tags: ['Gorges', 'Honey'], stats: { altitude: '2,100 m', walking: '5 km', byCar: '110 km', accommodation: 'Resort' } },

      { day: 3, title: 'Karakol Wooden Architecture & Dungan Cuisine', desc: 'Holy Trinity Cathedral, Dungan wooden mosque, and tasting traditional Ashlan-fu.', image: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=600&auto=format&fit=crop&q=80', tags: ['Culture', 'Cuisine'], stats: { altitude: '1,760 m', walking: '4 km', byCar: '140 km', accommodation: 'Hotel Karakol' } },

      { day: 4, title: 'Jeti-Oguz Red Rocks & Barskoon Waterfalls', desc: 'Iconic Seven Bulls rock formation and Yuri Gagarin waterfall monument.', image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80', tags: ['Red Rocks', 'Waterfalls'], stats: { altitude: '2,200 m', walking: '6 km', byCar: '130 km', accommodation: 'Yurt Camp Tamga' } },

      { day: 5, title: 'Skazka (Fairy Tale) Canyon & Eagle Hunter', desc: 'Surreal labyrinth of red sandstone pinnacles and falconry eagle hunting demonstration.', image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80', tags: ['Canyon', 'Eagle Hunting'], stats: { altitude: '1,650 m', walking: '5 km', byCar: '120 km', accommodation: 'Yurt Camp' } },

      { day: 6, title: 'Return to Bishkek via Boom Gorge', desc: 'Scenic drive through Boom gorge back to Bishkek.', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80', tags: ['Scenic Drive', 'Return'], stats: { altitude: '800 m', walking: '2 km', byCar: '270 km', accommodation: 'Departure' } }

    ],

    places: [

      { name: 'Issyk-Kul Lake', location: 'Northern Shore', desc: 'The Pearl of Central Asia with warm swimming waters and backdrop of snow peaks.', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['Mercedes Sprinter transportation', 'Hotels and comfortable yurt camp', 'All meals included', 'Guided sightseeing & eagle show'],

    notIncluded: ['Airfare', 'Personal souvenirs']

  },

  '37': {

    id: '37',

    title: 'Classic tour of Kyrgyzstan',

    category: 'Kyrgyzstan',

    heroImage: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1920&auto=format&fit=crop&q=85',

    overviewImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80',

    duration: '7 days / 6 nights',

    groupSize: 'Up to 10 persons',

    difficulty: 'Easy / Moderate',

    season: 'May – October',

    price: '890',

    currency: 'USD',

    dates: [

      '19 Oct 2026 – 25 Oct 2026',

      '01 Aug 2026 – 07 Aug 2026',

      '20 Aug 2026 – 26 Aug 2026'

    ],

    overviewDesc: 'The quintessential Kyrgyzstan expedition! Discover Bishkek, Ala-Archa national park, ancient Silk Road caravanserai of Tash Rabat, high-altitude Son-Kul lake, and the turquoise waters of Issyk-Kul.',

    programme: [

      { day: 1, title: 'Bishkek & Ala-Archa Alpine Gorge', desc: 'Morning city tour of Ala-Too square. Afternoon excursion into dramatic Ala-Archa glacier canyon.', image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80', tags: ['Bishkek', 'Ala-Archa'], stats: { altitude: '2,100 m', walking: '4 km', byCar: '80 km', accommodation: 'Bishkek 4* Hotel' } },

      { day: 2, title: 'Burana Tower & Issyk-Kul Northern Shore', desc: '11th-century minaret and lakeside resort check-in.', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80', tags: ['Burana', 'Lake'], stats: { altitude: '1,607 m', walking: '3 km', byCar: '260 km', accommodation: 'Lakeside Resort' } },

      { day: 3, title: 'Karakol & Jeti-Oguz Canyon', desc: 'Wooden cathedral, Dungan mosque, and Seven Bulls red sandstone canyon.', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80', tags: ['Karakol', 'Seven Bulls'], stats: { altitude: '1,760 m', walking: '5 km', byCar: '150 km', accommodation: 'Hotel in Karakol' } },

      { day: 4, title: 'Skazka Canyon & Bokonbaevo Eagle Hunter', desc: 'Fairytale canyon hike and nomadic golden eagle hunting demonstration.', image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80', tags: ['Canyons', 'Eagle Show'], stats: { altitude: '1,650 m', walking: '5 km', byCar: '140 km', accommodation: 'Yurt Camp' } },

      { day: 5, title: 'Ascent to Son-Kul Highland Lake', desc: 'Drive over Kalmak-Ashuu pass to high alpine Son-Kul lake. Stay in authentic yurts.', image: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=600&auto=format&fit=crop&q=80', tags: ['Pass', 'Son-Kul'], stats: { altitude: '3,016 m', walking: '4 km', byCar: '180 km', accommodation: 'Yurt Camp Son-Kul' } },

      { day: 6, title: 'Nomadic Horseback Riding & Alpine Meadows', desc: 'Horse riding, taste kymyz, and watch nomadic herds across the high steppe.', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80', tags: ['Horseback', 'Nomad Life'], stats: { altitude: '3,016 m', walking: '6 km', byCar: '15 km', accommodation: 'Yurt Camp' } },

      { day: 7, title: '33 Parrots Serpentine & Return to Bishkek', desc: 'Panoramic mountain pass descent and transfer to Bishkek airport.', image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600&auto=format&fit=crop&q=80', tags: ['Pass', 'Farewell'], stats: { altitude: '800 m', walking: '2 km', byCar: '340 km', accommodation: 'Flight' } }

    ],

    places: [

      { name: 'Son-Kul Lake', location: 'Highland Plateau', desc: 'The jewel of nomadic Kyrgyzstan surrounded by edelweiss and wild horses.', image: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=500&auto=format&fit=crop&q=80' }

    ],

    included: ['Full 7-day all-inclusive expedition', 'All transport in 4x4 or Mercedes Sprinter', 'Hotels, resorts and authentic yurt stays', 'All meals included daily', 'Eagle show, felt craft, horse riding'],

    notIncluded: ['International flights', 'Personal spending']

  }

};

// Aliases

toursFullData['57'] = toursFullData['sary-chelek'];

toursFullData['silk-road'] = toursFullData['51'];

toursFullData['royal-city'] = toursFullData['50'];

toursFullData['vibrant-city'] = toursFullData['49'];

toursFullData['emerald-forest'] = toursFullData['sary-chelek'];

toursFullData['ocean-wave'] = toursFullData['sary-chelek'];

toursFullData['serene-lake'] = toursFullData['issyk-kul'];

toursFullData['snowy-peak'] = toursFullData['38'];

toursFullData['alpine-trek'] = toursFullData['ala-kul'];

// Get Tour ID from URL

function getCurrentTour() {
  if (window.currentApiTour) return window.currentApiTour;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  // Slug fallback only (e.g. ?id=sary-chelek or ?id=ala-kul)
  if (id && toursFullData[id] && !/^\d+$/.test(id)) return toursFullData[id];
  return null;
}

function getTourCategory(tour, details) {
  if (details && details.category && details.category.trim().toLowerCase() !== 'group tour') return details.category;
  if (details && details.country) return details.country;

  const text = `${tour.title || ''} ${tour.slug || ''}`.toLowerCase();
  if (text.includes('kazak') || text.includes('kazakh') || text.includes('charyn') || text.includes('almaty')) return 'Kazakhstan';
  if (text.includes('uzbek') || text.includes('samarkand') || text.includes('bukhara') || text.includes('tashkent')) return 'Uzbekistan';
  return 'Kyrgyzstan';
}

async function loadTourFromApi() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  // Eski slug/ID bağlantılarını koru; yalnızca yeni sayısal DB ID'lerini API'den yükle.
  if (!id || !/^\d+$/.test(id)) {
    if (id && toursFullData[id]) {
      renderTourPage(toursFullData[id]);
      return;
    }
    showTourNotFound(id ? `Tour "${id}" could not be found.` : 'No tour ID was provided in the URL.');
    return;
  }

  try {
    const apiBase = ELAMAN_API_BASE;
    const prefetched = window.__elamanTourPrefetch && window.__elamanTourPrefetch.id === id
      ? window.__elamanTourPrefetch
      : null;
    if (prefetched) {
      window.__elamanTourPrefetch = null;
    }

    const [tourResponse, detailsResponse] = await Promise.all([
      prefetched ? prefetched.tourPromise : fetch(`${apiBase}/tours/${encodeURIComponent(id)}`),
      (prefetched ? prefetched.detailsPromise : fetch(`${apiBase}/tours/${encodeURIComponent(id)}/details`)).catch(() => null),
    ]);

    if (!tourResponse || !tourResponse.ok) {
      if (toursFullData[id]) {
        renderTourPage(toursFullData[id]);
        return;
      }
      showTourNotFound(`Tour #${id} was not found.`);
      return;
    }

    const [tour, details] = await Promise.all([
      tourResponse.json(),
      detailsResponse && detailsResponse.ok ? detailsResponse.json().catch(() => ({})) : Promise.resolve({}),
    ]);

    const fallbackImage =
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=75';
    const durationDays = Number(tour.duration_days) || 1;
    const isDiscounted = Boolean(tour.is_discounted) && Number(tour.discount_percent || 0) > 0;
    const discountPercent = Number(tour.discount_percent || 0);
    const originalPrice = Number(tour.price || 0);
    const discountedPrice = isDiscounted
      ? Math.round(originalPrice * (1 - discountPercent / 100))
      : originalPrice;
    const savingAmount = Math.max(0, originalPrice - discountedPrice);

    const mappedTour = {
      id: String(tour.id),
      slug: tour.slug || '',
      title: tour.title || 'Tour',
      category: getTourCategory(tour, details),
      tour_type: details.category || tour.category || 'Group Tour',
      heroImage: elamanImageUrl(details.hero_image, fallbackImage),

      overviewImage: elamanImageUrl(
        details.overview_image || details.hero_image,
        fallbackImage
      ),
      duration: `${durationDays} ${durationDays === 1 ? 'day' : 'days'}`,
      groupSize: details.group_size || 'Contact us',
      difficulty: details.difficulty || 'Not specified',
      season: details.season || 'Contact us',
      price: Number(tour.price || 0).toLocaleString('en-US', {
        maximumFractionDigits: 2
      }),
      rawPrice: originalPrice,
      is_discounted: isDiscounted,
      discount_percent: discountPercent,
      discountedPrice: discountedPrice,
      savingAmount: savingAmount,
      currency: tour.currency || 'USD',
      dates: Array.isArray(details.dates) ? details.dates : [],
      overviewDesc:
        details.overview_description ||
        tour.description ||
        'Discover this tour with Elaman Travel.',
      programme: (Array.isArray(details.days) ? details.days : []).map(day => {
        let rawImages = [];
        if (Array.isArray(day.image_urls) && day.image_urls.length > 0) {
          rawImages = day.image_urls.filter(Boolean);
        } else if (typeof day.image_urls === 'string' && day.image_urls.trim()) {
          try {
            const parsed = JSON.parse(day.image_urls);
            if (Array.isArray(parsed)) rawImages = parsed.filter(Boolean);
          } catch (_) {
            if (day.image_urls.trim()) rawImages = [day.image_urls.trim()];
          }
        }

        if (day.image_url && typeof day.image_url === 'string' && day.image_url.trim()) {
          const single = day.image_url.trim();
          if (!rawImages.includes(single)) {
            rawImages.unshift(single);
          }
        }

        const validImages = rawImages
          .map(image => elamanImageUrl(image, fallbackImage))
          .filter(Boolean);

        return {
          day: day.day_number,
          title: day.title || `Day ${day.day_number}`,
          desc: day.description || '',
          images: validImages,
          tags: Array.isArray(day.activities) ? day.activities : [],
          stats: {
            altitude: day.altitude || '',
            walking: day.walking_distance || '',
            byCar: day.transport_distance || '',
            accommodation: day.accommodation || ''
          }
        };
      }),
      places: (Array.isArray(details.locations) ? details.locations : [])
        .slice()
        .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
        .map(location => ({
        name: location.name || '',
        location: location.city || '',
        desc: location.description || '',
        image: elamanImageUrl(location.image_url, fallbackImage),
        latitude: location.latitude,
        longitude: location.longitude,
        sort_order: location.sort_order,
      })),
      included: Array.isArray(details.inclusions) ? details.inclusions : [],
      notIncluded: Array.isArray(details.exclusions) ? details.exclusions : [],
      extraServices: (Array.isArray(details.extra_services) ? details.extra_services : [])
        .filter(service => service && service.is_active !== false)
        .map(service => ({
          title: String(service.title || '').trim(),
          description: String(service.description || '').trim(),
          price: Number(service.price || 0),
          currency: String(service.currency || 'USD').toUpperCase(),
          is_active: service.is_active !== false
        }))
        .filter(service => service.title)
    };

    // Rezervasyon ve WhatsApp fonksiyonları da aynı güncel tur verisini kullansın.
    toursFullData[String(tour.id)] = mappedTour;
    window.currentApiTour = mappedTour;
    renderTourPage(mappedTour);
  } catch (error) {
    console.error('Tur API üzerinden yüklenemedi:', error);
    if (id && toursFullData[id]) {
      renderTourPage(toursFullData[id]);
      return;
    }
    showTourNotFound(`We were unable to load the tour details (ID: ${escapeHtml(id || '')}). Please check your connection or explore our available tours.`);
  }
}

// Render Page Content

function formatMoney(amount, currency) {
  const code = String(currency || 'USD').toUpperCase();
  const number = Number(amount || 0);
  try {
    return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(number)} ${code}`;
  } catch (_) {
    return `${number.toLocaleString()} ${code}`;
  }
}

function getTourExtraServices(tour) {
  return Array.isArray(tour?.extraServices) ? tour.extraServices.filter(item => item && item.title) : [];
}

function renderTourExtraServices(tour) {
  const grid = document.querySelector('#extra-services .extra-services-grid');
  if (!grid) return;
  const services = getTourExtraServices(tour);
  if (!services.length) {
    grid.innerHTML = '<p class="extra-services-empty">No extra services are currently available for this tour.</p>';
    return;
  }
  grid.innerHTML = services.map((service, index) => `
    <article class="extra-service-page-card ${index === 0 ? 'featured' : ''}">
      <div class="extra-service-card__top">
        <span class="extra-service-icon">✨</span>
        <span class="extra-service-price-tag">${escapeHtml(formatMoney(service.price, service.currency))} / unit</span>
      </div>
      <h3 class="extra-service-card__title">${escapeHtml(service.title)}</h3>
      <ul class="extra-service-card__features">
        <li>${escapeHtml(service.description || 'Optional extra service for this tour.')}</li>
      </ul>
      <button type="button" class="btn-extra-add" data-service-title="${escapeHtml(service.title)}" onclick="openBookingModalWithServiceFromButton(this)">+ Add to Booking</button>
    </article>`).join('');
}

function renderBookingExtraServices(tour, preselectedService = '') {
  const grid = document.getElementById('bmServicesGrid');
  if (!grid) return;
  const services = getTourExtraServices(tour);
  if (!services.length) {
    grid.innerHTML = '<p class="bm-services-empty">No extra services are currently available for this tour.</p>';
    return;
  }
  grid.innerHTML = services.map((service, index) => {
    const title = escapeHtml(service.title);
    const currency = escapeHtml(service.currency || 'USD');
    const checked = preselectedService && service.title === preselectedService ? 'checked' : '';
    return `
      <div class="bm-service-card ${checked ? 'selected' : ''}" data-service-index="${index}">
        <label class="bm-service-card-left" style="cursor:pointer; flex:1; min-width:0;">
          <input type="checkbox" name="extraService" value="${title}" data-price="${Number(service.price) || 0}" data-curr="${currency}" data-service-index="${index}" ${checked} onchange="updateServiceCardVisual(this.closest('.bm-service-card'))" />
          <span class="bm-checkbox-custom"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
          <span class="bm-service-name">${title}</span>
        </label>
        <div class="bm-service-quantity-wrap" style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
          <span class="bm-service-price">${escapeHtml(formatMoney(service.price, service.currency))} / unit</span>
          <label style="display:flex;align-items:center;gap:4px;font-size:12px;" onclick="event.stopPropagation()">Qty
            <input class="bm-service-qty" type="number" min="1" max="50" value="1" data-service-index="${index}" disabled style="width:58px;padding:6px;border:1px solid #d1d5db;border-radius:6px;" oninput="calculateModalTotal()" onclick="event.stopPropagation()" />
          </label>
        </div>
      </div>`;
  }).join('');
  grid.querySelectorAll('input[name="extraService"]').forEach(cb => {
    const qty = grid.querySelector(`.bm-service-qty[data-service-index="${cb.dataset.serviceIndex}"]`);
    if (qty) qty.disabled = !cb.checked;
  });
}

async function renderRelatedTours(currentTourId) {
  const grid = document.getElementById('relatedToursGrid');
  if (!grid) return;
  try {
    const response = await fetch(`${ELAMAN_API_BASE}/tours/`);
    if (!response.ok) throw new Error('Tour list request failed');
    const allTours = await response.json();
    const related = (Array.isArray(allTours) ? allTours : [])
      .filter(item => item && item.is_active && String(item.id) !== String(currentTourId))
      .slice(0, 3);
    if (!related.length) {
      grid.innerHTML = '<p class="places-subtext">No other tours are available right now.</p>';
      return;
    }
    const cards = await Promise.all(related.map(async item => {
      // GET /tours/ already includes hero_image, overview_image & description — avoid redundant N+1 /details calls
      let heroImg = item.hero_image || item.overview_image || '';
      let overviewDesc = item.description || '';
      if (!heroImg && !overviewDesc) {
        try {
          const detailResponse = await fetch(`${ELAMAN_API_BASE}/tours/${encodeURIComponent(item.id)}/details`);
          if (detailResponse.ok) {
            const details = await detailResponse.json();
            heroImg = details.hero_image || details.overview_image || '';
            overviewDesc = details.overview_description || overviewDesc;
          }
        } catch (_) {}
      }
      const fallback = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=720&auto=format&fit=crop&q=75';
      const image = elamanImageUrl(heroImg, fallback);
      const isDisc = Boolean(item.is_discounted) && Number(item.discount_percent || 0) > 0;
      const discPercent = Number(item.discount_percent || 0);
      const originalPrice = Number(item.price) || 0;
      const discountedPrice = isDisc ? Math.round(originalPrice * (1 - discPercent / 100)) : originalPrice;
      const priceHtml = isDisc
        ? `<div class="related-tour-card__price-col" style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <del style="color:#9ca3af;font-size:12px;font-weight:600;white-space:nowrap;">${escapeHtml(formatMoney(originalPrice, item.currency || 'USD'))}</del>
              <span style="background:#fee2e2;color:#ef4444;font-size:10.5px;font-weight:800;padding:2px 6px;border-radius:999px;white-space:nowrap;">${discPercent}% OFF</span>
            </div>
            <strong style="color:#ef4444;font-size:16px;font-weight:800;white-space:nowrap;">${escapeHtml(formatMoney(discountedPrice, item.currency || 'USD'))}</strong>
          </div>`
        : `<strong class="related-tour-card__price-single" style="color:#0f766e;font-size:16px;font-weight:800;white-space:nowrap;">${escapeHtml(formatMoney(item.price, item.currency || 'USD'))}</strong>`;
      const ribbonHtml = isDisc ? `<span style="position:absolute;top:10px;left:10px;background:#ef4444;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,0.3);z-index:2;white-space:nowrap;">🔥 ${discPercent}% OFF</span>` : '';
      const duration = Number(item.duration_days) || 1;
      const description = String(overviewDesc || '').trim();
      return `<article class="place-card related-tour-card" style="overflow:hidden;position:relative;display:flex;flex-direction:column;">
        <a href="tour.html?id=${encodeURIComponent(item.id)}" style="display:flex;flex-direction:column;flex:1;color:inherit;text-decoration:none;">
          <div class="place-card__img" style="position:relative;">${ribbonHtml}<img src="${escapeHtml(image)}" alt="${escapeHtml(item.title || 'Tour')}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}'" /></div>
          <div class="related-tour-card__body" style="padding:16px 18px 20px;display:flex;flex-direction:column;flex:1;">
            <span class="place-card__loc">${duration} ${duration === 1 ? 'day' : 'days'}</span>
            <h3 class="place-card__name">${escapeHtml(item.title || 'Explore this tour')}</h3>
            <p class="place-card__desc">${escapeHtml(description.length > 120 ? `${description.slice(0, 117)}…` : description || 'Explore another available tour with us.')}</p>
            <div class="related-tour-card__footer" style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap;margin-top:auto;padding-top:14px;">
              ${priceHtml}<span class="related-tour-card__cta" style="font-weight:700;white-space:nowrap;flex-shrink:0;display:inline-flex;align-items:center;gap:4px;color:#0f172a;">View tour →</span>
            </div>
          </div>
        </a>
      </article>`;
    }));
    grid.innerHTML = cards.join('');
    if (window.elamanI18n && window.elamanI18n.refresh) window.elamanI18n.refresh();
  } catch (error) {
    console.error('Related tours could not be loaded:', error);
    grid.innerHTML = '<p class="places-subtext">Other tours are temporarily unavailable. Please visit our <a href="group-tours.html">tour catalogue</a>.</p>';
    if (window.elamanI18n && window.elamanI18n.refresh) window.elamanI18n.refresh();
  }
}



function showTourNotFound(message) {
  const main = document.querySelector('main');
  const pageTitle = document.getElementById('pageTitle');
  const breadcrumb = document.getElementById('breadcrumbTourName');
  if (pageTitle) pageTitle.textContent = 'Tour Not Found — Elaman Travel';
  if (breadcrumb) breadcrumb.textContent = 'Tour Not Found';

  if (!main) return;

  const displayMsg = message || 'We could not find the requested tour. It may have been moved, removed, or is temporarily unavailable.';

  main.innerHTML = `
    <section style="padding: 100px 20px; text-align: center; min-height: 60vh; display: flex; align-items: center; justify-content: center;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 48px 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border: 1px solid #eef2f6;">
        <div style="width: 72px; height: 72px; margin: 0 auto 24px; border-radius: 50%; background: #fee2e2; color: #dc2626; display: flex; align-items: center; justify-content: center; font-size: 32px;">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <h1 style="font-size: 26px; font-weight: 700; color: #1e293b; margin-bottom: 12px; font-family: inherit;">Tour Not Found</h1>
        <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">${escapeHtml(displayMsg)}</p>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <a href="group-tours.html" style="background: #0284c7; color: #ffffff; font-weight: 600; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px;">
            Browse Group Tours
          </a>
          <a href="private-tours.html" style="background: #0f172a; color: #ffffff; font-weight: 600; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px;">
            Browse Private Tours
          </a>
          <a href="index.html" style="background: #f1f5f9; color: #334155; font-weight: 600; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px;">
            Go to Home
          </a>
        </div>
      </div>
    </section>
  `;
}

function renderTourPage(tourOverride = null) {

  const tour = tourOverride || getCurrentTour();
  if (!tour) {
    showTourNotFound('The requested tour could not be found.');
    return;
  }

  // Page Title & Breadcrumb

  document.getElementById('pageTitle').textContent = `${tour.title} — Elaman Travel`;
  document._origTitle = `${tour.title} — Elaman Travel`;

  document.getElementById('breadcrumbTourName').textContent = tour.title;

  document.getElementById('welcomeHeading').textContent = `Welcome to «${tour.title}»!`;

  // Hero Section

  document.getElementById('tourHeroImg').src = tour.heroImage;

  document.getElementById('tourCategoryBadge').textContent = tour.category;

  const isPrivate = ((tour.tour_type || tour.category || '')).toLowerCase().includes('private');
  const typeBadge = document.getElementById('tourTypeBadge');
  if (typeBadge) {
    if (isPrivate) {
      typeBadge.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg> ⭐ 100% Private Tour`;
    } else {
      typeBadge.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> 👥 Group Tour`;
    }
  }

  document.getElementById('tourTitle').textContent = tour.title;

  document.getElementById('tourDifficulty').textContent = tour.difficulty;

  document.getElementById('tourDurationPill').textContent = tour.duration;

  document.getElementById('tourSeason').textContent = tour.season;

  // Overview

  document.getElementById('tourFullDesc').textContent = tour.overviewDesc;

  document.getElementById('tourOverviewImg').src = tour.overviewImage;

  document.getElementById('statDuration').textContent = tour.duration;

  const statGroupEl = document.getElementById('statGroup');
  if (statGroupEl) {
    if (isPrivate && (!tour.groupSize || tour.groupSize.toLowerCase().includes('people') || tour.groupSize === 'Contact us')) {
      statGroupEl.textContent = '1 – 8 people (Custom)';
    } else {
      statGroupEl.textContent = tour.groupSize;
    }
  }

  document.getElementById('statDifficulty').textContent = tour.difficulty;

  document.getElementById('statSeason').textContent = tour.season;

  // Price & Inclusions
  const isDiscounted = Boolean(tour.is_discounted) && Number(tour.discount_percent || 0) > 0;
  const discountPercent = Number(tour.discount_percent || 0);
  const currency = tour.currency || 'USD';
  const rawPrice = Number(String(tour.rawPrice ?? tour.price ?? '0').replace(/,/g, '').replace(/[^0-9.]/g, '')) || 0;
  const discountedPrice = Number(tour.discountedPrice) || (isDiscounted ? Math.round(rawPrice * (1 - discountPercent / 100)) : rawPrice);
  const savingAmount = Number(tour.savingAmount) || Math.max(0, rawPrice - discountedPrice);

  // 1. Hero Top Badges & Alert Strip
  const tourDiscountBadge = document.getElementById('tourDiscountBadge');
  const tourHeroDiscountAlert = document.getElementById('tourHeroDiscountAlert');
  const tourHeroDiscountSaveText = document.getElementById('tourHeroDiscountSaveText');
  const heroOldPrice = document.getElementById('heroOldPrice');
  const heroNewPrice = document.getElementById('heroNewPrice');
  const heroCurrency = document.getElementById('heroCurrency');
  const heroDiscountTag = document.getElementById('heroDiscountTag');

  if (heroCurrency) heroCurrency.textContent = currency;

  if (isDiscounted) {
    if (tourDiscountBadge) {
      tourDiscountBadge.style.display = 'inline-flex';
      tourDiscountBadge.textContent = `🔥 ${discountPercent}% OFF`;
    }
    if (tourHeroDiscountAlert) {
      tourHeroDiscountAlert.style.display = 'inline-flex';
      if (tourHeroDiscountSaveText) {
        tourHeroDiscountSaveText.textContent = `${Number(savingAmount).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
      }
    }
    if (heroOldPrice) {
      heroOldPrice.style.display = 'inline';
      heroOldPrice.textContent = `${Number(rawPrice).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
    }
    if (heroNewPrice) {
      heroNewPrice.textContent = Number(discountedPrice).toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
    if (heroDiscountTag) {
      heroDiscountTag.style.display = 'inline-block';
      heroDiscountTag.textContent = `🔥 ${discountPercent}% OFF`;
    }
  } else {
    if (tourDiscountBadge) {
      tourDiscountBadge.style.display = 'none';
    }
    if (tourHeroDiscountAlert) {
      tourHeroDiscountAlert.style.display = 'none';
    }
    if (heroOldPrice) {
      heroOldPrice.style.display = 'none';
    }
    if (heroNewPrice) {
      heroNewPrice.textContent = Number(rawPrice).toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
    if (heroDiscountTag) {
      heroDiscountTag.style.display = 'none';
    }
  }

  // 2. Main Price Feature Card (Lower section)
  const priceAmountEl = document.getElementById('priceAmount');
  const priceCurrencyEl = document.getElementById('priceCurrency');
  const priceOldWrap = document.getElementById('priceOldWrap');
  const priceOldAmount = document.getElementById('priceOldAmount');
  const priceDiscountBadge = document.getElementById('priceDiscountBadge');
  const priceSavingNote = document.getElementById('priceSavingNote');
  const priceSavingAmount = document.getElementById('priceSavingAmount');
  const priceTagSub = document.getElementById('priceTagSub');
  const pricePrivateTierNote = document.getElementById('pricePrivateTierNote');
  const pricePrivateDuo = document.getElementById('pricePrivateDuo');
  const pricePrivateSolo = document.getElementById('pricePrivateSolo');
  const pricePerPersonText = document.getElementById('pricePerPersonText');

  if (priceCurrencyEl) priceCurrencyEl.textContent = currency;

  if (isDiscounted) {
    if (priceAmountEl) priceAmountEl.textContent = Number(discountedPrice).toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (priceOldWrap) priceOldWrap.style.display = 'flex';
    if (priceOldAmount) priceOldAmount.textContent = `${Number(rawPrice).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
    if (priceDiscountBadge) {
      priceDiscountBadge.style.display = 'inline-block';
      priceDiscountBadge.textContent = `🔥 ${discountPercent}% OFF`;
    }
    if (priceSavingNote) {
      priceSavingNote.style.display = 'inline-flex';
      if (priceSavingAmount) priceSavingAmount.textContent = `${Number(savingAmount).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
    }
  } else {
    if (priceAmountEl) priceAmountEl.textContent = Number(rawPrice).toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (priceOldWrap) priceOldWrap.style.display = 'none';
    if (priceDiscountBadge) priceDiscountBadge.style.display = 'none';
    if (priceSavingNote) priceSavingNote.style.display = 'none';
  }

  if (isPrivate) {
    const effectiveBase = isDiscounted ? discountedPrice : rawPrice;
    const tier4 = Math.round(effectiveBase * 0.75);
    const solo = Math.round(effectiveBase * 1.45);
    if (priceTagSub) priceTagSub.textContent = 'From (group of 4+):';
    if (priceAmountEl) priceAmountEl.textContent = Number(tier4).toLocaleString('en-US');
    if (pricePrivateTierNote) {
      pricePrivateTierNote.style.display = 'block';
      if (pricePrivateDuo) pricePrivateDuo.textContent = `${Number(effectiveBase).toLocaleString('en-US')} ${currency}`;
      if (pricePrivateSolo) pricePrivateSolo.textContent = `${Number(solo).toLocaleString('en-US')} ${currency}`;
    }
    if (pricePerPersonText) pricePerPersonText.textContent = 'per person / 4x4 & guide included';
  } else {
    if (priceTagSub) priceTagSub.textContent = 'Price from';
    if (pricePrivateTierNote) pricePrivateTierNote.style.display = 'none';
    if (pricePerPersonText) pricePerPersonText.textContent = 'per person / all inclusive';
  }

  renderTourExtraServices(tour);

  // Render Days Accordion. API maps photos to p.images (not p.image).
  const accordionContainer = document.getElementById('daysAccordionContainer');
  const days = Array.isArray(tour.programme) ? tour.programme : [];
  accordionContainer.innerHTML = days.length ? days.map((p, idx) => {
    const images = Array.isArray(p.images) ? p.images.filter(Boolean) : (p.image ? [p.image] : []);
    const dayImagesJson = escapeHtml(JSON.stringify(images));
    const dayTitleEsc = escapeHtml(p.title || `Day ${p.day}`);
    let photoMarkup = `
      <div class="day-photo-empty">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        <span>No photos for this day yet</span>
      </div>`;

    const isInitiallyOpen = idx === 0;
    if (images.length === 1) {
      const imgSrcAttr = isInitiallyOpen
        ? `src="${escapeHtml(images[0])}" loading="lazy" decoding="async"`
        : `data-src="${escapeHtml(images[0])}" loading="lazy" decoding="async"`;
      photoMarkup = `
        <div class="day-photo-single" data-day="${escapeHtml(p.day)}" data-title="${dayTitleEsc}" data-images="${dayImagesJson}" onclick="openDayPhotoLightbox(this, 0)">
          <img ${imgSrcAttr} alt="Day ${escapeHtml(p.day)} photo" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=75'" />
          <button type="button" class="day-photo-zoom-btn" title="Büyüt / Tam Boyut" onclick="event.stopPropagation(); openDayPhotoLightbox(this.parentElement, 0)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
          </button>
        </div>`;
    } else if (images.length > 1) {
      photoMarkup = `
        <div class="day-photo-carousel" data-day="${escapeHtml(p.day)}" data-title="${dayTitleEsc}" data-index="0" data-total="${images.length}" data-images="${dayImagesJson}">
          <div class="day-photo-track">
            ${images.map((src, imageIndex) => {
              const eagerSlide = isInitiallyOpen && imageIndex === 0;
              const slideSrcAttr = eagerSlide
                ? `src="${escapeHtml(src)}" loading="lazy" decoding="async"`
                : `data-src="${escapeHtml(src)}" loading="lazy" decoding="async"`;
              return `
              <div class="day-photo-slide" onclick="openDayPhotoLightbox(this.closest('.day-photo-carousel'), ${imageIndex})">
                <img ${slideSrcAttr} alt="Day ${escapeHtml(p.day)} photo ${imageIndex + 1}" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=75'" />
              </div>
            `;
            }).join('')}
          </div>
          <button type="button" class="day-photo-zoom-btn" title="Büyüt / Tam Boyut" onclick="event.stopPropagation(); openDayPhotoLightbox(this.closest('.day-photo-carousel'))">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
          </button>
          <button type="button" class="day-carousel-btn day-carousel-prev" aria-label="Previous photo" onclick="event.stopPropagation(); navigateDayCarousel(this, -1)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button type="button" class="day-carousel-btn day-carousel-next" aria-label="Next photo" onclick="event.stopPropagation(); navigateDayCarousel(this, 1)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <div class="day-carousel-badge">
            <span class="day-carousel-cur">1</span> / <span class="day-carousel-tot">${images.length}</span>
          </div>
          <div class="day-carousel-dots">
            ${images.map((_, dotIndex) => `
              <span class="day-carousel-dot ${dotIndex === 0 ? 'active' : ''}" onclick="event.stopPropagation(); goToDaySlide(this, ${dotIndex})"></span>
            `).join('')}
          </div>
        </div>`;
    }

    const tags = Array.isArray(p.tags) ? p.tags : [];
    const stats = p.stats || {};
    return `
      <div class="day-accordion-card ${idx === 0 ? 'active' : ''}">
        <button class="day-accordion-header" onclick="toggleDayAccordion(this)">
          <div class="day-header-left"><span class="day-badge">Day ${escapeHtml(p.day)}</span><span class="day-title">${escapeHtml(p.title)}</span></div>
          <svg class="day-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="day-accordion-content" style="${idx === 0 ? 'display: grid;' : 'display: none;'}">
          <div class="day-desc-col">
            <p class="day-text">${escapeHtml(p.desc)}</p>
            <div class="day-tags-row">${tags.map(t => `<span class="day-tag">${escapeHtml(t)}</span>`).join('')}</div>
            <div class="day-stats-row">
              ${stats.altitude ? `<span><strong>Altitude:</strong> ${escapeHtml(stats.altitude)}</span>` : ''}
              ${stats.walking ? `<span><strong>Walking:</strong> ${escapeHtml(stats.walking)}</span>` : ''}
              ${stats.byCar ? `<span><strong>By vehicle:</strong> ${escapeHtml(stats.byCar)}</span>` : ''}
              ${stats.accommodation ? `<span><strong>Stay:</strong> ${escapeHtml(stats.accommodation)}</span>` : ''}
            </div>
          </div>
          <div class="day-img-col">${photoMarkup}</div>
        </div>
      </div>`;
  }).join('') : '<p class="places-subtext">The programme for this tour has not been added yet.</p>';

  initDayPhotoSliders();

  // Defer below-the-fold Related Tours so Hero & Overview images get full bandwidth priority
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => renderRelatedTours(tour.id), { timeout: 600 });
  } else {
    setTimeout(() => renderRelatedTours(tour.id), 120);
  }

  // Render Inclusions

  const incList = document.getElementById('includedList');

  incList.innerHTML = tour.included.map(item => `

    <li><span class="bullet">✓</span> ${escapeHtml(item)}</li>

  `).join('');

  const notIncList = document.getElementById('notIncludedList');

  notIncList.innerHTML = tour.notIncluded.map(item => `

    <li><span class="bullet">✕</span> ${escapeHtml(item)}</li>
  `).join('');

  // Render Tour Route Map (Real Road Route & Interactive Navigation)
  renderTourRoute(tour);

  if (window.elamanI18n && window.elamanI18n.refresh) {
    window.elamanI18n.refresh();
  }
}

let routeMapInstance = null;

const ROUTE_PRESET_COORDINATES = {
  'бишкек': [42.8746, 74.5698],
  'bishkek': [42.8746, 74.5698],
  'манас': [43.0611, 74.4776],
  'manas': [43.0611, 74.4776],
  'ала-арча': [42.6467, 74.4833],
  'ala-archa': [42.6467, 74.4833],
  'бурана': [42.7470, 75.2500],
  'burana': [42.7470, 75.2500],
  'чоң-кемин': [42.7833, 76.0500],
  'chon-kemin': [42.7833, 76.0500],
  'балыкчы': [42.4600, 76.1800],
  'balykchy': [42.4600, 76.1800],
  'чолпон-ата': [42.6500, 77.0800],
  'cholpon-ata': [42.6500, 77.0800],
  'ысык-көл': [42.4500, 77.2000],
  'issyk-kul': [42.4500, 77.2000],
  'григорьевка': [42.7300, 77.4500],
  'семеновка': [42.7500, 77.5500],
  'каракол': [42.4907, 78.3936],
  'karakol': [42.4907, 78.3936],
  'жети-өгүз': [42.3314, 78.2389],
  'jeti-oguz': [42.3314, 78.2389],
  'алтын-арашан': [42.3700, 78.6000],
  'altyn-arashan': [42.3700, 78.6000],
  'ала-көл': [42.3167, 78.5333],
  'ala-kul': [42.3167, 78.5333],
  'барскоон': [42.1583, 77.6000],
  'barskoon': [42.1583, 77.6000],
  'сказка': [42.1580, 77.3600],
  'skazka': [42.1580, 77.3600],
  'бөкөнбаев': [42.1000, 76.9800],
  'bokonbaevo': [42.1000, 76.9800],
  'кочкор': [42.2167, 75.7500],
  'kochkor': [42.2167, 75.7500],
  'сон-көл': [41.8333, 75.1500],
  'соң-көл': [41.8333, 75.1500],
  'son-kul': [41.8333, 75.1500],
  'song-kul': [41.8333, 75.1500],
  'нарын': [41.4287, 75.9911],
  'naryn': [41.4287, 75.9911],
  'таш-рабат': [41.0833, 75.2833],
  'tash-rabat': [41.0833, 75.2833],
  'кел-суу': [40.6700, 76.4000],
  'kel-suu': [40.6700, 76.4000],
  'ош': [40.5139, 72.8161],
  'osh': [40.5139, 72.8161],
  'сулайман-тоо': [40.5289, 72.7844],
  'жалал-абад': [40.9333, 72.9833],
  'jalal-abad': [40.9333, 72.9833],
  'арсланбаб': [41.3361, 72.9278],
  'arslanbob': [41.3361, 72.9278],
  'сары-челек': [41.8703, 71.9794],
  'sary-chelek': [41.8703, 71.9794],
  'талас': [42.5228, 72.2428],
  'talas': [42.5228, 72.2428],
  'самарканд': [39.6542, 66.9597],
  'samarkand': [39.6542, 66.9597],
  'бухара': [39.7747, 64.4286],
  'bukhara': [39.7747, 64.4286],
  'ташкент': [41.2995, 69.2401],
  'tashkent': [41.2995, 69.2401],
  'алматы': [43.2220, 76.8512],
  'almaty': [43.2220, 76.8512],
  'көлсай': [42.9800, 78.3200],
  'kolsai': [42.9800, 78.3200],
  'кайыңды': [42.9847, 78.4658],
  'kaindy': [42.9847, 78.4658],
  'чарын': [43.3500, 79.0800],
  'charyn': [43.3500, 79.0800],
};

function getCoordsForPlace(name, city) {
  const query = `${name || ''} ${city || ''}`.toLowerCase();
  for (const [key, coords] of Object.entries(ROUTE_PRESET_COORDINATES)) {
    if (query.includes(key)) return coords;
  }
  return null;
}

function getTourWaypointLabel(index) {
  let label = '';
  let num = index;
  while (num >= 0) {
    label = String.fromCharCode(65 + (num % 26)) + label;
    num = Math.floor(num / 26) - 1;
  }
  return label || 'A';
}

async function renderTourRoute(tour) {
  const routeSection = document.getElementById('tour-route');
  const mapContainer = document.getElementById('tourRouteMap');
  const waypointsBar = document.getElementById('routeWaypointsBar');
  if (!mapContainer) return;

  if (routeMapInstance) {
    try {
      routeMapInstance.remove();
    } catch (_) {}
    routeMapInstance = null;
  }

  if (typeof L === 'undefined') {
    mapContainer.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#888;">Карта жүктөлүүдө...</div>';
    return;
  }

  let waypoints = [];
  let isFromDatabase = false;

  if (tour && Array.isArray(tour.places) && tour.places.length > 0) {
    waypoints = tour.places
      .map(p => {
        let coords = null;
        if (p.latitude !== null && p.latitude !== undefined && p.latitude !== '' &&
            p.longitude !== null && p.longitude !== undefined && p.longitude !== '' &&
            !isNaN(Number(p.latitude)) && !isNaN(Number(p.longitude))) {
          coords = [Number(p.latitude), Number(p.longitude)];
        } else {
          coords = getCoordsForPlace(p.name, p.location);
        }
        return {
          name: p.name || 'Токтоочу жай',
          city: p.location || '',
          desc: p.desc || '',
          image: p.image || '',
          coords: coords,
          sort_order: p.sort_order ?? 0
        };
      })
      .filter(w => w.coords !== null);

    if (waypoints.length > 0) {
      isFromDatabase = true;
    }
  }

  // If no DB waypoints found:
  if (!isFromDatabase) {
    if (tour && Array.isArray(tour.places) && tour.places.length === 0) {
      // Tour explicitly exists without places configured -> hide route section cleanly
      if (routeSection) {
        routeSection.style.display = 'none';
      }
      return;
    }

    // Legacy mock tour fallback (for initial template preview)
    const title = `${tour.title || ''} ${tour.category || ''}`.toLowerCase();
    if (title.includes('сары-челек') || title.includes('sary-chelek')) {
      waypoints = [
        { name: 'Ош шаары', city: 'Ош облусу', desc: 'Турдун башталышы', coords: [40.5139, 72.8161] },
        { name: 'Жалал-Абад', city: 'Жалал-Абад', desc: 'Минералдык булактар жана түштүк тоолор', coords: [40.9333, 72.9833] },
        { name: 'Сары-Челек көлү', city: 'Биосфералык корук', desc: 'Коруктун эң кооз жери', coords: [41.8703, 71.9794] }
      ];
    } else if (title.includes('сон-көл') || title.includes('son-kul')) {
      waypoints = [
        { name: 'Бишкек шаары', city: 'Чүй', desc: 'Турдун башталышы', coords: [42.8746, 74.5698] },
        { name: 'Бурана мунарасы', city: 'Токмок', desc: 'Улуу Жибек Жолунун тарыхый мурасы', coords: [42.7470, 75.2500] },
        { name: 'Кочкор айылы', city: 'Нарын', desc: 'Улуттук шырдак өнөрканасы', coords: [42.2167, 75.7500] },
        { name: 'Сон-Көл жайлоосу', city: 'Сон-Көл', desc: '3016 метр бийиктиктеги боз үй шаарчасы', coords: [41.8333, 75.1500] }
      ];
    } else if (title.includes('uzbekistan') || title.includes('өзбекстан') || title.includes('samarkand')) {
      waypoints = [
        { name: 'Ташкент', city: 'Өзбекстан', desc: 'Чорсу базары жана метро', coords: [41.2995, 69.2401] },
        { name: 'Самарканд', city: 'Регистан аянты', desc: 'Улуу Жибек Жолунун бермети', coords: [39.6542, 66.9597] },
        { name: 'Бухара', city: 'Эски шаар', desc: 'Орто кылымдагы соода куполдору', coords: [39.7747, 64.4286] }
      ];
    } else {
      waypoints = [
        { name: 'Бишкек', city: 'Чүй', desc: 'Турдун башталышы', coords: [42.8746, 74.5698] },
        { name: 'Чолпон-Ата', city: 'Ысык-Көл', desc: 'Түндүк жээк жана петроглифтер', coords: [42.6500, 77.0800] },
        { name: 'Каракол', city: 'Ысык-Көл', desc: 'Дунган мечити жана Ыйык Троица чиркөөсү', coords: [42.4907, 78.3936] },
        { name: 'Жети-Өгүз', city: 'Ысык-Көл', desc: 'Кызыл аскалар жана Жарган жүрөк', coords: [42.3314, 78.2389] }
      ];
    }
  }

  // Ensure route section is displayed
  if (routeSection) {
    routeSection.style.display = '';
  }

  const totalWaypoints = waypoints.length;
  waypoints.forEach((w, i) => {
    w.label = getTourWaypointLabel(i);
  });

  try {
    routeMapInstance = L.map('tourRouteMap', {
      scrollWheelZoom: false,
      zoomControl: true
    });

    // Clean OpenStreetMap tiles without watermark or API key requirements
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      subdomains: ['a', 'b', 'c']
    });

    // Beautiful topographic mountain map for travel
    const topoLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: '© Esri, DeLorme, USGS',
      maxZoom: 18
    });

    // Add default layer and layer toggle control
    osmLayer.addTo(routeMapInstance);
    try {
      L.control.layers({
        'Жол картасы': osmLayer,
        'Тоо рельефи (Топо)': topoLayer
      }, null, { position: 'topright' }).addTo(routeMapInstance);
    } catch (_) {}

    const createMarkerIcon = (label, isStart, isEnd) => {
      let bgStyle = 'background:#2563EB;box-shadow:0 0 0 3px #ffffff, 0 4px 12px rgba(37,99,235,0.45);';
      if (isStart) {
        bgStyle = 'background:#10B981;box-shadow:0 0 0 3px #ffffff, 0 4px 12px rgba(16,185,129,0.5);';
      } else if (isEnd) {
        bgStyle = 'background:#EF4444;box-shadow:0 0 0 3px #ffffff, 0 4px 12px rgba(239,68,68,0.5);';
      }

      return L.divIcon({
        className: 'custom-route-marker-wrapper',
        html: `<div style="${bgStyle}width:32px;height:32px;border-radius:50%;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:13px;font-family:'Plus Jakarta Sans',sans-serif;cursor:pointer;">${label}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18]
      });
    };

    const markersList = [];
    waypoints.forEach((w, i) => {
      const isStart = i === 0;
      const isEnd = i === totalWaypoints - 1 && totalWaypoints > 1;
      const marker = L.marker(w.coords, {
        icon: createMarkerIcon(w.label, isStart, isEnd)
      }).addTo(routeMapInstance);

      const photoHtml = w.image ? `<img src="${escapeHtml(w.image)}" loading="lazy" decoding="async" style="width:100%;height:100px;object-fit:cover;border-radius:8px;margin-bottom:6px;" alt="${escapeHtml(w.name)}"/>` : '';
      marker.bindPopup(`
        <div style="min-width:180px;font-family:'Plus Jakarta Sans',sans-serif;">
          ${photoHtml}
          <div style="font-size:11px;font-weight:700;color:${isStart ? '#059669' : isEnd ? '#DC2626' : '#2563EB'};">
            ${isStart ? 'А чекити (Башталышы)' : isEnd ? 'Б чекити (Аякташы)' : `Аралык чекит #${w.label}`}
          </div>
          <div style="font-size:14px;font-weight:800;color:#111827;margin-top:2px;">${escapeHtml(w.name)}</div>
          ${w.city ? `<div style="font-size:12px;color:#6B7280;">📍 ${escapeHtml(w.city)}</div>` : ''}
          ${w.desc ? `<div style="font-size:11px;color:#4B5563;margin-top:4px;">${escapeHtml(w.desc)}</div>` : ''}
        </div>
      `);
      markersList.push(marker);
    });

    // Draw initial polyline immediately
    let initialRoadCoords = waypoints.map(w => w.coords);
    let glowPolyline = null;
    let mainPolyline = null;

    if (totalWaypoints >= 2) {
      glowPolyline = L.polyline(initialRoadCoords, {
        color: '#93C5FD',
        weight: 8,
        opacity: 0.45,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(routeMapInstance);

      mainPolyline = L.polyline(initialRoadCoords, {
        color: '#2563EB',
        weight: 5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(routeMapInstance);

      routeMapInstance.fitBounds(mainPolyline.getBounds(), {
        padding: [45, 45]
      });
    } else if (totalWaypoints === 1) {
      routeMapInstance.setView(waypoints[0].coords, 12);
    }

    // Ensure map tiles recalculate size properly
    setTimeout(() => {
      if (routeMapInstance) routeMapInstance.invalidateSize();
    }, 150);
    setTimeout(() => {
      if (routeMapInstance) routeMapInstance.invalidateSize();
    }, 500);

    // Render waypoints bar immediately
    if (waypointsBar) {
      const flowHtml = waypoints.map((w, idx) => {
        const isStart = idx === 0;
        const isEnd = idx === totalWaypoints - 1 && totalWaypoints > 1;
        const color = isStart ? '#10B981' : isEnd ? '#EF4444' : '#2563EB';
        return `
          <button type="button" onclick="if(window.__focusTourWaypoint) window.__focusTourWaypoint(${idx})" class="route-point-badge ${isStart ? 'start-point' : isEnd ? 'end-point' : ''}" style="cursor:pointer;background:#fff;border:1px solid #E5E7EB;border-radius:100px;padding:6px 14px;display:inline-flex;align-items:center;gap:8px;transition:all 0.15s ease;">
            <span class="badge-letter" style="background:${color};color:#fff;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;font-size:11px;font-weight:800;">${w.label}</span>
            <span style="font-size:13px;font-weight:700;color:#111827;">${escapeHtml(w.name)}</span>
          </button>
        `;
      }).join('<span class="route-flow-arrow" style="color:#9CA3AF;font-weight:700;">➔</span>');

      window.__focusTourWaypoint = (idx) => {
        if (markersList[idx] && routeMapInstance) {
          routeMapInstance.flyTo(waypoints[idx].coords, 13, { duration: 0.8 });
          setTimeout(() => markersList[idx].openPopup(), 400);
        }
      };

      waypointsBar.innerHTML = `
        <div class="route-points-flow" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${flowHtml}
        </div>
        ${totalWaypoints >= 2 ? `
        <div class="route-stats-chips" id="routeStatsChips" style="display:flex;align-items:center;gap:16px;font-size:13px;color:#4B5563;">
          <span>📍 Реалдуу автожол аралыгы: <strong style="color:#111827;" id="routeDistVal">Эсептелүүдө...</strong></span>
          <span>⏱ Жол убактысы: <strong style="color:#111827;" id="routeTimeVal">Эсептелүүдө...</strong></span>
        </div>` : ''}
      `;
    }

    // Real Road Routing via Open Source Routing Machine (OSRM) asynchronously
    if (totalWaypoints >= 2) {
      (async () => {
        try {
          const osrmCoordinates = waypoints.map(w => `${w.coords[1]},${w.coords[0]}`).join(';');
          const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${osrmCoordinates}?overview=full&geometries=geojson`;
          const osrmRes = await fetch(osrmUrl);
          if (osrmRes.ok) {
            const osrmData = await osrmRes.json();
            if (osrmData.code === 'Ok' && osrmData.routes && osrmData.routes.length > 0) {
              const route = osrmData.routes[0];
              const curvedCoords = route.geometry.coordinates.map(c => [c[1], c[0]]);
              const km = Math.round(route.distance / 1000);
              const hours = Math.floor(route.duration / 3600);
              const mins = Math.round((route.duration % 3600) / 60);

              // Update polyline with curved road
              if (routeMapInstance && glowPolyline && mainPolyline) {
                glowPolyline.setLatLngs(curvedCoords);
                mainPolyline.setLatLngs(curvedCoords);
                routeMapInstance.fitBounds(mainPolyline.getBounds(), { padding: [45, 45] });
              }

              const distEl = document.getElementById('routeDistVal');
              const timeEl = document.getElementById('routeTimeVal');
              if (distEl) distEl.textContent = `${km} км`;
              if (timeEl) timeEl.textContent = hours > 0 ? `${hours} саат ${mins} мүнөт` : `${mins} мүнөт`;
              if (window.elamanI18n && window.elamanI18n.refresh) window.elamanI18n.refresh();
            }
          }
        } catch (osrmErr) {
          console.warn('OSRM road fetch fallback:', osrmErr);
          const distEl = document.getElementById('routeDistVal');
          const timeEl = document.getElementById('routeTimeVal');
          if (distEl) distEl.textContent = '350+ км';
          if (timeEl) timeEl.textContent = 'Кооз тоо жолдору';
          if (window.elamanI18n && window.elamanI18n.refresh) window.elamanI18n.refresh();
        }
      })();
    }
  } catch (err) {
    console.error('Failed to init map:', err);
  }
}

function hydrateDeferredDayImages(container, onlyFirstSlide = false) {
  if (!container) return;
  const imgs = container.querySelectorAll('img[data-src]');
  imgs.forEach((img, idx) => {
    if (onlyFirstSlide && idx > 0) return;
    const src = img.getAttribute('data-src');
    if (src) {
      img.setAttribute('src', src);
      img.removeAttribute('data-src');
    }
  });
}

// Accordion Toggles

function toggleDayAccordion(btn) {
  const card = btn.closest('.day-accordion-card');
  const content = card.querySelector('.day-accordion-content');
  const isOpen = card.classList.contains('active');

  if (isOpen) {
    card.classList.remove('active');
    content.style.display = 'none';
  } else {
    card.classList.add('active');
    content.style.display = 'grid';
    // Load the primary image for this day on first open
    hydrateDeferredDayImages(content, true);
    // Re-initialize or adjust sliders if newly opened
    if (typeof initDayPhotoSliders === 'function') {
      initDayPhotoSliders();
    }
  }
}

// ── Day Itinerary Photo Carousel ──
function navigateDayCarousel(elOrBtn, direction) {
  const carousel = elOrBtn ? elOrBtn.closest('.day-photo-carousel') : null;
  if (!carousel) return;

  const total = parseInt(carousel.dataset.total, 10) || 1;
  let currentIndex = parseInt(carousel.dataset.index, 10) || 0;

  let newIndex = currentIndex + direction;
  if (newIndex >= total) newIndex = 0;
  if (newIndex < 0) newIndex = total - 1;

  setDayCarouselIndex(carousel, newIndex);
}

function goToDaySlide(dotEl, index) {
  const carousel = dotEl ? dotEl.closest('.day-photo-carousel') : null;
  if (!carousel) return;
  setDayCarouselIndex(carousel, index);
}

function setDayCarouselIndex(carousel, newIndex) {
  if (!carousel) return;
  const total = parseInt(carousel.dataset.total, 10) || 1;
  if (newIndex < 0) newIndex = 0;
  if (newIndex >= total) newIndex = total - 1;

  carousel.dataset.index = String(newIndex);
  hydrateDeferredDayImages(carousel, false);

  const track = carousel.querySelector('.day-photo-track');
  if (track) {
    track.style.transform = `translateX(-${newIndex * 100}%)`;
  }

  // Ensure all slide images are active, fully visible, and not hidden
  const slides = carousel.querySelectorAll('.day-photo-slide');
  slides.forEach((slide, idx) => {
    slide.classList.toggle('active', idx === newIndex);
    const img = slide.querySelector('img');
    if (img) {
      img.style.display = 'block';
      img.style.opacity = '1';
      img.style.visibility = 'visible';
    }
  });

  const curSpan = carousel.querySelector('.day-carousel-cur');
  if (curSpan) curSpan.textContent = String(newIndex + 1);

  const dots = carousel.querySelectorAll('.day-carousel-dot');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === newIndex);
  });
}

function initDayPhotoSliders() {
  document.querySelectorAll('.day-photo-carousel').forEach((carousel) => {
    const curIndex = parseInt(carousel.dataset.index, 10) || 0;
    setDayCarouselIndex(carousel, curIndex);

    if (carousel._swipeInitialized) return;
    carousel._swipeInitialized = true;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchDiffX = 0;
    let touchDiffY = 0;
    let isSwiping = false;

    carousel.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches[0]) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchDiffX = 0;
      touchDiffY = 0;
      isSwiping = true;
    }, { passive: true });

    carousel.addEventListener('touchmove', (e) => {
      if (!isSwiping || !e.touches || !e.touches[0]) return;
      touchDiffX = e.touches[0].clientX - touchStartX;
      touchDiffY = e.touches[0].clientY - touchStartY;
    }, { passive: true });

    carousel.addEventListener('touchend', () => {
      if (!isSwiping) return;
      isSwiping = false;
      if (Math.abs(touchDiffX) > 35 && Math.abs(touchDiffX) > Math.abs(touchDiffY)) {
        if (touchDiffX < 0) {
          navigateDayCarousel(carousel, 1);
        } else {
          navigateDayCarousel(carousel, -1);
        }
      }
    }, { passive: true });
  });
}

window.navigateDayCarousel = navigateDayCarousel;
window.goToDaySlide = goToDaySlide;
window.initDayPhotoSliders = initDayPhotoSliders;

// ── Day Itinerary Fullscreen Lightbox Modal (Tam Boyut Gösterim) ──
let currentLightboxState = {
  day: '',
  title: '',
  images: [],
  currentIndex: 0,
};

function ensureDayPhotoLightbox() {
  let modal = document.getElementById('dayPhotoLightboxModal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'dayPhotoLightboxModal';
  modal.className = 'day-lightbox-overlay';
  modal.innerHTML = `
    <div class="day-lightbox-header">
      <div class="day-lightbox-title">
        <span class="day-lightbox-daybadge" id="dayLightboxDayBadge">Day 1</span>
        <span id="dayLightboxTitleText">Tour Programme</span>
      </div>
      <div class="day-lightbox-actions">
        <span class="day-lightbox-counter" id="dayLightboxCounter">1 / 1</span>
        <button type="button" class="day-lightbox-close" aria-label="Close" onclick="closeDayPhotoLightbox()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </div>
    <div class="day-lightbox-body" onclick="onLightboxBodyClick(event)">
      <button type="button" class="day-lightbox-nav day-lightbox-prev" aria-label="Previous photo" onclick="event.stopPropagation(); navigateLightboxPhoto(-1)">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>
      <div class="day-lightbox-img-wrap">
        <img id="dayLightboxMainImg" class="day-lightbox-img" src="" alt="Full size photo" />
      </div>
      <button type="button" class="day-lightbox-nav day-lightbox-next" aria-label="Next photo" onclick="event.stopPropagation(); navigateLightboxPhoto(1)">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
    </div>
    <div class="day-lightbox-footer" id="dayLightboxFooter"></div>
  `;

  document.body.appendChild(modal);

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    const modalEl = document.getElementById('dayPhotoLightboxModal');
    if (!modalEl || !modalEl.classList.contains('active')) return;

    if (e.key === 'Escape') {
      closeDayPhotoLightbox();
    } else if (e.key === 'ArrowLeft') {
      navigateLightboxPhoto(-1);
    } else if (e.key === 'ArrowRight') {
      navigateLightboxPhoto(1);
    }
  });

  // Swipe navigation inside lightbox
  let touchStartX = 0;
  let touchDiffX = 0;
  modal.addEventListener('touchstart', (e) => {
    if (!e.touches || !e.touches[0]) return;
    touchStartX = e.touches[0].clientX;
    touchDiffX = 0;
  }, { passive: true });

  modal.addEventListener('touchmove', (e) => {
    if (!e.touches || !e.touches[0]) return;
    touchDiffX = e.touches[0].clientX - touchStartX;
  }, { passive: true });

  modal.addEventListener('touchend', () => {
    if (Math.abs(touchDiffX) > 40) {
      if (touchDiffX < 0) {
        navigateLightboxPhoto(1);
      } else {
        navigateLightboxPhoto(-1);
      }
    }
  }, { passive: true });

  return modal;
}

function onLightboxBodyClick(event) {
  if (event.target.classList.contains('day-lightbox-body') || event.target.classList.contains('day-lightbox-img-wrap')) {
    closeDayPhotoLightbox();
  }
}

function openDayPhotoLightbox(containerOrBtn, specificIndex) {
  if (!containerOrBtn) return;
  const container = (containerOrBtn.classList && (containerOrBtn.classList.contains('day-photo-carousel') || containerOrBtn.classList.contains('day-photo-single')))
    ? containerOrBtn
    : containerOrBtn.closest('.day-photo-carousel, .day-photo-single');

  if (!container) return;

  let images = [];
  try {
    images = JSON.parse(container.dataset.images || '[]');
  } catch (_) {
    images = [];
  }

  if (!Array.isArray(images) || !images.length) {
    const singleImg = container.querySelector('img');
    if (singleImg && singleImg.src) images = [singleImg.src];
  }

  if (!images.length) return;

  const dayNumber = container.dataset.day || '';
  const dayTitle = container.dataset.title || `Day ${dayNumber}`;
  const total = images.length;

  let activeIndex = 0;
  if (typeof specificIndex === 'number' && specificIndex >= 0 && specificIndex < total) {
    activeIndex = specificIndex;
  } else {
    activeIndex = parseInt(container.dataset.index, 10) || 0;
    if (activeIndex >= total || activeIndex < 0) activeIndex = 0;
  }

  currentLightboxState = {
    day: dayNumber,
    title: dayTitle,
    images: images,
    currentIndex: activeIndex,
  };

  const modal = ensureDayPhotoLightbox();
  renderLightboxCurrent();
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function renderLightboxCurrent() {
  const { day, title, images, currentIndex } = currentLightboxState;
  const total = images.length;
  const currentSrc = images[currentIndex] || '';

  const dayBadge = document.getElementById('dayLightboxDayBadge');
  const titleText = document.getElementById('dayLightboxTitleText');
  const counter = document.getElementById('dayLightboxCounter');
  const mainImg = document.getElementById('dayLightboxMainImg');
  const prevBtn = document.querySelector('.day-lightbox-prev');
  const nextBtn = document.querySelector('.day-lightbox-next');
  const footer = document.getElementById('dayLightboxFooter');

  if (dayBadge) dayBadge.textContent = day ? `Day ${day}` : 'Itinerary';
  if (titleText) titleText.textContent = title || '';
  if (counter) counter.textContent = `${currentIndex + 1} / ${total}`;

  if (mainImg) {
    mainImg.src = currentSrc;
    mainImg.alt = `${title} - Photo ${currentIndex + 1}`;
  }

  if (prevBtn) prevBtn.style.display = total > 1 ? 'flex' : 'none';
  if (nextBtn) nextBtn.style.display = total > 1 ? 'flex' : 'none';

  if (footer) {
    if (total > 1) {
      footer.style.display = 'flex';
      footer.innerHTML = images.map((src, i) => `
        <img src="${escapeHtml(src)}" alt="Thumbnail ${i + 1}" class="day-lightbox-thumb ${i === currentIndex ? 'active' : ''}" onclick="goToLightboxPhoto(${i})" />
      `).join('');
    } else {
      footer.style.display = 'none';
      footer.innerHTML = '';
    }
  }
}

function navigateLightboxPhoto(direction) {
  const total = currentLightboxState.images.length;
  if (total <= 1) return;

  let newIndex = currentLightboxState.currentIndex + direction;
  if (newIndex >= total) newIndex = 0;
  if (newIndex < 0) newIndex = total - 1;

  currentLightboxState.currentIndex = newIndex;
  renderLightboxCurrent();

  // Also sync the carousel in the accordion
  const dayCarousels = document.querySelectorAll(`.day-photo-carousel[data-day="${currentLightboxState.day}"]`);
  dayCarousels.forEach(c => setDayCarouselIndex(c, newIndex));
}

function goToLightboxPhoto(index) {
  if (index < 0 || index >= currentLightboxState.images.length) return;
  currentLightboxState.currentIndex = index;
  renderLightboxCurrent();

  const dayCarousels = document.querySelectorAll(`.day-photo-carousel[data-day="${currentLightboxState.day}"]`);
  dayCarousels.forEach(c => setDayCarouselIndex(c, index));
}

function closeDayPhotoLightbox() {
  const modal = document.getElementById('dayPhotoLightboxModal');
  if (modal) {
    modal.classList.remove('active');
  }
  document.body.style.overflow = '';
}

window.openDayPhotoLightbox = openDayPhotoLightbox;
window.closeDayPhotoLightbox = closeDayPhotoLightbox;
window.navigateLightboxPhoto = navigateLightboxPhoto;
window.goToLightboxPhoto = goToLightboxPhoto;
window.onLightboxBodyClick = onLightboxBodyClick;

// window.toggleFaq is already defined above with full open/close support

// WhatsApp Booking

function openWhatsAppTour() {
  const tour = getCurrentTour();
  const isDisc = Boolean(tour.is_discounted) && Number(tour.discount_percent || 0) > 0;
  const priceStr = isDisc
    ? `${Number(tour.discountedPrice || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${tour.currency} (🔥 ${tour.discount_percent}% OFF, regular ${tour.price} ${tour.currency})`
    : `${tour.price} ${tour.currency}`;
  const text = `Hello Elaman Travel! I want to book or inquire about: "${tour.title}" (${tour.duration}, Price: ${priceStr}). Please provide available dates!`;
  window.open(buildWhatsAppLink(text), '_blank');
}

// Direct Form Booking

async function handleDirectTourBooking(e) {

  e.preventDefault();

  const tour = getCurrentTour();

  const name = document.getElementById('custName')?.value.trim() || 'Guest';

  const email = document.getElementById('custEmail')?.value.trim() || '';

  const phone = document.getElementById('custPhone')?.value.trim() || '';

  const guests = parseInt(document.getElementById('custPersons')?.value, 10) || 1;

  const note = document.getElementById('custNote')?.value.trim() || '';

  const successBox = document.getElementById('bookingSuccessMsg');

  if (successBox) successBox.style.display = 'block';

  try {
    const parts = name.split(/\s+/);
    const tourIdNum = parseInt(tour.id, 10);
    const res = await fetch(`${ELAMAN_API_BASE}/bookings/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tour_id: Number.isInteger(tourIdNum) ? tourIdNum : 1,
        first_name: parts[0] || 'Guest',
        last_name: parts.slice(1).join(' ') || '-',
        phone: phone || '-',
        email: email || undefined,
        people_count: guests,
        travel_date: new Date().toISOString().split('T')[0],
        message: note ? `Direct Inquiry Note: ${note} (Tour: ${tour.title})` : `Direct booking inquiry for ${tour.title}`
      })
    });
    if (!res.ok) {
      await fetch(`${ELAMAN_API_BASE}/private-inquiries/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: name,
          phone: phone || '+996000000000',
          email: email || 'inquiry@elamantravel.kg',
          message: `Booking Inquiry for ${tour.title} (Guests: ${guests}): ${note}`,
          source_page: 'tour.html'
        })
      });
    }
  } catch (err) {
    console.warn('Direct tour booking error:', err);
  }

  const waMsg = `Reservation Request for "${tour.title}":\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nGuests: ${guests}\nNotes: ${note}`;

  setTimeout(() => {

    if (confirm('Reservation received! Would you like to confirm on WhatsApp now?')) {

      window.open(buildWhatsAppLink(waMsg), '_blank');

    }

  }, 400);

}

// ══════════════════════════════════════════════════════════════

// NOMADS AREA BOOKING MODAL LOGIC (Screenshot Exact Match)

// ══════════════════════════════════════════════════════════════

const bookingState = {

  tour: null,

  totalUsd: 0,

  depositUsd: 0,

  extraKgs: 0,

  lastSubmission: null

};

async function openBookingModal(preselectedService) {

  const tour = getCurrentTour();

  bookingState.tour = tour;

  const isPrivate = ((tour.tour_type || tour.category || '')).toLowerCase().includes('private');

  // Title: Book Group Tour / Private Tour: "[Tour Title]"
  const titleEl = document.getElementById('bmModalTitle');
  if (titleEl) {
    if (isPrivate) {
      titleEl.innerHTML = `Book Private Tour: <span class="bm-tour-highlight" id="bmTourHighlight">«${tour.title}»</span>`;
    } else {
      titleEl.innerHTML = `Book Group Tour: <span class="bm-tour-highlight" id="bmTourHighlight">«${tour.title}»</span>`;
    }
  }

  const slantedBadge = document.getElementById('bmSlantedBadge');
  if (slantedBadge) {
    slantedBadge.textContent = isPrivate ? '⭐ Private Tour Reservation' : 'Group Reservation';
  }

  const modalSubtitle = document.getElementById('bmModalSubtitle');
  if (modalSubtitle) {
    modalSubtitle.textContent = isPrivate
      ? 'Choose your custom start date and group size. We will arrange dedicated 4x4 transport and a private guide exclusively for your party.'
      : 'After receiving your request, we will contact you to confirm the details. Your spot will be confirmed after a 30% deposit is made.';
  }

  const selectWrap = document.getElementById('bmSelectWrap');
  const flexDateInput = document.getElementById('bmFlexibleDate');
  const dateSelect = document.getElementById('bmTourDate');
  const dateLabel = document.getElementById('bmDateLabel');

  if (isPrivate) {
    if (dateLabel) dateLabel.textContent = 'Preferred start date';
    if (selectWrap) selectWrap.style.display = 'none';
    if (dateSelect) dateSelect.required = false;
    if (flexDateInput) {
      flexDateInput.style.display = 'block';
      flexDateInput.required = true;
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      flexDateInput.min = tomorrow.toISOString().slice(0, 10);
      if (!flexDateInput.value) {
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 7);
        flexDateInput.value = defaultDate.toISOString().slice(0, 10);
      }
    }
  } else {
    if (dateLabel) dateLabel.textContent = 'Tour date';
    if (flexDateInput) {
      flexDateInput.style.display = 'none';
      flexDateInput.required = false;
    }
    if (selectWrap) selectWrap.style.display = 'block';

    // Dates are loaded from the admin-managed departures in the database.
    if (dateSelect) {
      dateSelect.required = true;
      dateSelect.disabled = true;
      dateSelect.innerHTML = '<option value="" selected>Loading available dates...</option>';

      try {
        const databaseTour = await elamanFindDatabaseTour({ legacyId: tour.id, title: tour.title });

        if (!databaseTour) {
          throw new Error('This tour is not connected to an active database tour yet.');
        }

        const response = await fetch(`${ELAMAN_API_BASE}/tours/${databaseTour.id}/departures/public`);
        if (!response.ok) {
          throw new Error('Available tour dates could not be loaded.');
        }

        const departures = await response.json();
        dateSelect.innerHTML = '';

        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.disabled = true;
        placeholder.selected = true;
        placeholder.textContent = departures.length ? 'Select tour dates' : 'No dates currently available';
        dateSelect.appendChild(placeholder);

        departures.forEach(departure => {
          const startDate = String(departure.start_date || '').slice(0, 10);
          const endDate = String(departure.end_date || '').slice(0, 10);
          if (!startDate || !endDate) return;

          const opt = document.createElement('option');
          opt.value = `${startDate} – ${endDate}`;
          opt.textContent = `${elamanFormatDepartureDate(startDate)} – ${elamanFormatDepartureDate(endDate)}`;
          dateSelect.appendChild(opt);
        });

        dateSelect.disabled = departures.length === 0;
      } catch (error) {
        console.error('Could not load admin-managed tour dates:', error);
        dateSelect.innerHTML = '<option value="" selected>No dates available. Please contact us.</option>';
        dateSelect.disabled = true;
      }
    }
  }

  // Render services saved in the admin panel for this specific tour.
  renderBookingExtraServices(tour, preselectedService || '');

  // Update selected visual highlight

  document.querySelectorAll('.bm-service-card').forEach(card => {

    const cb = card.querySelector('input[type="checkbox"]');

    if (cb && cb.checked) {

      card.classList.add('selected');

    } else {

      card.classList.remove('selected');

    }

  });

  // Calculate prices

  calculateModalTotal();

  // Reset modal view

  const form = document.getElementById('bookingModalForm');

  const successBox = document.getElementById('bmSuccessState');

  if (form) {

    Array.from(form.children).forEach(child => {

      if (child.id === 'bmSuccessState') {

        child.style.display = 'none';

      } else {

        child.style.display = '';

      }

    });

  }

  // Show Modal Overlay

  const overlay = document.getElementById('bookingModalOverlay');

  if (overlay) {

    overlay.classList.add('active');

    overlay.setAttribute('aria-hidden', 'false');

  }

  document.body.classList.add('modal-open');

}

function closeBookingModal() {

  const overlay = document.getElementById('bookingModalOverlay');

  if (overlay) {

    overlay.classList.remove('active');

    overlay.setAttribute('aria-hidden', 'true');

  }

  document.body.classList.remove('modal-open');

}

function handleModalBackdropClick(e) {

  if (e.target && e.target.id === 'bookingModalOverlay') {

    closeBookingModal();

  }

}

function updateServiceCardVisual(card) {
  const cb = card?.querySelector('input[name="extraService"]');
  if (cb) {
    card.classList.toggle('selected', cb.checked);
    const qty = card.querySelector('.bm-service-qty');
    if (qty) qty.disabled = !cb.checked;
  }
  calculateModalTotal();
}

function openBookingModalWithService(serviceName) {

  openBookingModal(serviceName);

}

function openBookingModalWithServiceFromButton(button) {
  const serviceName = button?.getAttribute('data-service-title') || '';
  openBookingModal(serviceName);
}

function calculateModalTotal() {
  const tour = getCurrentTour();
  const currency = String(tour.currency || 'USD').toUpperCase();
  const rawPrice = Number(String(tour.rawPrice ?? tour.price ?? '0').replace(/,/g, '').replace(/[^0-9.]/g, '')) || 0;
  
  const isDiscounted = Boolean(tour.is_discounted) && Number(tour.discount_percent || 0) > 0;
  const discountPercent = Number(tour.discount_percent || 0);
  const effectivePrice = isDiscounted
    ? (Number(tour.discountedPrice) || Math.round(rawPrice * (1 - discountPercent / 100)))
    : rawPrice;

  const isPrivate = ((tour.tour_type || tour.category || '')).toLowerCase().includes('private');
  const adults = Math.max(1, Number.parseInt(document.getElementById('bmAdults')?.value, 10) || 1);
  const children = Math.max(0, Number.parseInt(document.getElementById('bmChildren')?.value, 10) || 0);
  const totalPeople = adults + children;

  let perPersonPrice = effectivePrice;
  let tierMultiplier = 1.0;
  let tierName = 'Duo (2 travelers)';
  let tierTip = 'Groups of 4+ save 25% per person! Includes private 4x4 & personal guide.';

  if (isPrivate) {
    if (totalPeople === 1) {
      tierMultiplier = 1.45;
      tierName = '👑 VIP Solo Traveler';
      tierTip = 'Includes dedicated 4x4 vehicle, personal guide & flexible private pacing.';
    } else if (totalPeople === 2) {
      tierMultiplier = 1.0;
      tierName = '👥 Duo (2 travelers)';
      tierTip = 'Standard private rate. 3–4 people save 25% per person!';
    } else if (totalPeople <= 4) {
      tierMultiplier = 0.75;
      tierName = `🎉 Family / Small Group (${totalPeople} pers - 25% OFF)`;
      tierTip = 'Great savings! 25% discount per person applied.';
    } else if (totalPeople <= 8) {
      tierMultiplier = 0.62;
      tierName = `🔥 Group Discount (${totalPeople} pers - 38% OFF)`;
      tierTip = 'Maximum group savings! 38% discount per person applied.';
    } else {
      tierMultiplier = 0.52;
      tierName = `🌟 Large Private Group (${totalPeople} pers - 48% OFF)`;
      tierTip = 'Best value rate for private expedition.';
    }
    perPersonPrice = Math.round(effectivePrice * tierMultiplier);
  }

  const tierBanner = document.getElementById('bmPrivateTierBanner');
  const tierLabel = document.getElementById('bmTierLabel');
  const tierPerPerson = document.getElementById('bmTierPerPerson');
  const tierSubtext = document.getElementById('bmTierSubtext');
  if (tierBanner) {
    if (isPrivate) {
      tierBanner.style.display = 'block';
      if (tierLabel) tierLabel.textContent = `🚙 ${tierName}`;
      if (tierPerPerson) tierPerPerson.textContent = `${formatMoney(perPersonPrice, currency)} / person`;
      if (tierSubtext) tierSubtext.textContent = `💡 ${tierTip}`;
    } else {
      tierBanner.style.display = 'none';
    }
  }

  // Adults and children pay the per-person tour price.
  const totals = { [currency]: perPersonPrice * (adults + children) };
  document.querySelectorAll('input[name="extraService"]:checked').forEach(cb => {
    const serviceCurrency = String(cb.dataset.curr || 'USD').toUpperCase();
    const unitPrice = Number(cb.dataset.price || 0);
    const qtyInput = document.querySelector(`.bm-service-qty[data-service-index="${cb.dataset.serviceIndex}"]`);
    const quantity = Math.max(1, Math.min(50, Number.parseInt(qtyInput?.value, 10) || 1));
    if (qtyInput) qtyInput.value = String(quantity);
    totals[serviceCurrency] = (totals[serviceCurrency] || 0) + unitPrice * quantity;
  });

  const deposits = Object.fromEntries(Object.entries(totals).map(([code, amount]) => [code, Math.round(amount * 0.3 * 100) / 100]));
  const formatGroups = values => Object.entries(values)
    .filter(([, amount]) => amount > 0)
    .map(([code, amount]) => formatMoney(amount, code))
    .join(' + ') || formatMoney(0, currency);

  bookingState.totalsByCurrency = totals;
  bookingState.depositsByCurrency = deposits;
  bookingState.totalText = formatGroups(totals);
  bookingState.depositText = formatGroups(deposits);
  // Keep these legacy fields populated for any other page scripts that still reference them.
  bookingState.totalUsd = totals.USD || 0;
  bookingState.depositUsd = deposits.USD || 0;
  bookingState.extraKgs = Math.max(0, (totals.KGS || 0) - (currency === 'KGS' ? perPersonPrice * (adults + children) : 0));

  const totalEl = document.getElementById('bmTotalAmount');
  if (totalEl) totalEl.textContent = bookingState.totalText;
  const depositEl = document.getElementById('bmDepositNote');
  if (depositEl) depositEl.textContent = `30% deposit estimate: ${bookingState.depositText}`;

  const discountNoteEl = document.getElementById('bmDiscountNote');
  if (discountNoteEl) {
    if (isDiscounted && !isPrivate) {
      discountNoteEl.style.display = 'block';
      discountNoteEl.textContent = `🔥 ${discountPercent}% discount applied! (${formatMoney(effectivePrice, currency)} / person)`;
    } else {
      discountNoteEl.style.display = 'none';
    }
  }
}

async function handleModalSubmit(e) {

  e.preventDefault();

  const form = document.getElementById('bookingModalForm');

  const submitButton = form?.querySelector('[type="submit"]');

  elamanClearBookingError();

  const tour = getCurrentTour();
  const isPrivate = ((tour.tour_type || tour.category || '')).toLowerCase().includes('private');

  const dateVal = isPrivate
    ? (document.getElementById('bmFlexibleDate')?.value || '')
    : (document.getElementById('bmTourDate')?.value || '');

  const name = document.getElementById('bmName')?.value.trim() || '';

  const phone = document.getElementById('bmPhone')?.value.trim() || '';

  const email = document.getElementById('bmEmail')?.value.trim() || '';

  const adults = Number.parseInt(document.getElementById('bmAdults')?.value, 10) || 0;

  const children = Number.parseInt(document.getElementById('bmChildren')?.value, 10) || 0;

  const comments = document.getElementById('bmComments')?.value.trim() || '';

  const selectedServices = Array.from(document.querySelectorAll('input[name="extraService"]:checked'))
    .map(cb => {
      const qty = Math.max(1, Number.parseInt(document.querySelector(`.bm-service-qty[data-service-index="${cb.dataset.serviceIndex}"]`)?.value, 10) || 1);
      const unitPrice = Number(cb.dataset.price || 0);
      const curr = cb.dataset.curr || 'USD';
      return `${cb.value} × ${qty} (${formatMoney(unitPrice * qty, curr)})`;
    });

  if (!dateVal) { elamanShowBookingError('Lütfen tur tarihini seçin.', form); return; }

  if (name.split(/\s+/).filter(Boolean).length < 2) { elamanShowBookingError('Lütfen adınızı ve soyadınızı girin.', form); return; }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { elamanShowBookingError('Lütfen geçerli bir e-posta adresi girin.', form); return; }

  if (!phone || adults + children < 1) { elamanShowBookingError('Telefon ve katılımcı sayısı zorunludur.', form); return; }

  if (submitButton) { submitButton.disabled = true; submitButton.dataset.originalText = submitButton.textContent; submitButton.textContent = 'Sending…'; }

  try {

    const dateRangePayload = isPrivate ? `Private Start: ${dateVal}` : dateVal;
    const saved = await elamanCreateBooking({

      legacyId: tour.id, title: tour.title, dateRange: dateRangePayload, fullName: name,

      phone, email, adults, children, comments, services: selectedServices

    });

    bookingState.lastSubmission = {

      bookingId: saved.id, tour: tour.title, date: dateRangePayload, name, phone, email, adults, children,

      services: selectedServices.length ? selectedServices.join(', ') : 'None',

      comments: comments || 'None',

      total: bookingState.totalText,

      deposit: bookingState.depositText

    };

    const summaryEl = document.getElementById('bmSuccessSummary');

    if (summaryEl) summaryEl.innerHTML = `

      <div><strong>Booking number:</strong> #${saved.id}</div>

      <div><strong>Tour:</strong> ${tour.title}</div><div><strong>Dates:</strong> ${dateVal}</div>

      <div><strong>Participants:</strong> ${adults} Adults${children ? `, ${children} Children` : ''}</div>

      <div><strong>Full Name:</strong> ${escapeHtml(name)}</div><div><strong>Email:</strong> ${escapeHtml(email)}</div><div><strong>Phone / WhatsApp:</strong> ${escapeHtml(phone)}</div>

      <div><strong>Estimated total:</strong> ${escapeHtml(bookingState.totalText)}</div>
      <div><strong>30% deposit estimate:</strong> ${escapeHtml(bookingState.depositText)}</div>

      ${selectedServices.length ? `<div><strong>Extra Services:</strong> ${selectedServices.join(', ')}</div>` : ''}

      ${comments ? `<div><strong>Questions / Comments:</strong> ${comments}</div>` : ''}

      <p>Your booking request was saved. The team will contact you to confirm availability and price.</p>`;

    Array.from(form.children).forEach(child => {

      if (child.id === 'bmSuccessState') child.style.display = 'block';

      else child.style.display = 'none';

    });

  } catch (error) {

    elamanShowBookingError(error.message || 'Rezervasyon gönderilemedi. Backend sunucusunun çalıştığını kontrol edin.', form);

  } finally {

    if (submitButton) { submitButton.disabled = false; submitButton.textContent = submitButton.dataset.originalText || 'Submit'; }

  }

}

function openWhatsAppConfirmation() {

  const sub = bookingState.lastSubmission;

  if (!sub) return;

  const msg = `🌟 *NEW GROUP TOUR BOOKING REQUEST* 🌟\n\n` +

    `📍 *Tour:* ${sub.tour}\n` +

    `📅 *Dates:* ${sub.date}\n` +

    `👥 *People:* ${sub.adults} Adults${sub.children > 0 ? `, ${sub.children} Children` : ''}\n` +

    `👤 *Name:* ${sub.name}\n` +

    `📧 *Email:* ${sub.email}\n` +

    `📱 *Phone:* ${sub.phone}\n` +

    `🚁 *Extra Services:* ${sub.services}\n` +

    `💬 *Notes:* ${sub.comments}\n\n` +

    `💰 *Estimated Total:* ${sub.total}\n` +

    `💳 *30% Deposit:* ${sub.deposit}\n\n` +
    `_Sent via Elaman Travel Booking Portal_`;

  window.open(buildWhatsAppLink(msg), '_blank');

}

// Close on Escape Key

document.addEventListener('keydown', (e) => {

  if (e.key === 'Escape') {

    closeBookingModal();

  }

});

// Check URL query parameters for auto-open

function checkAutoOpenBooking() {

  const params = new URLSearchParams(window.location.search);

  if (params.get('book') === '1' || params.get('book') === 'true') {

    setTimeout(() => {

      openBookingModal();

    }, 350);

  }

}

// Expose globals

window.toggleDayAccordion = toggleDayAccordion;

window.toggleFaq = toggleFaq;

window.openWhatsAppTour = openWhatsAppTour;

window.handleDirectTourBooking = handleDirectTourBooking;

window.openBookingModal = openBookingModal;

window.closeBookingModal = closeBookingModal;

window.handleModalBackdropClick = handleModalBackdropClick;

window.updateServiceCardVisual = updateServiceCardVisual;

window.openBookingModalWithService = openBookingModalWithService;
window.openBookingModalWithServiceFromButton = openBookingModalWithServiceFromButton;

window.calculateModalTotal = calculateModalTotal;

window.handleModalSubmit = handleModalSubmit;

window.openWhatsAppConfirmation = openWhatsAppConfirmation;

// Run on load

document.addEventListener('DOMContentLoaded', async () => {

  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navLinks.classList.toggle('open');
      navLinks.classList.toggle('active', isOpen);
      burger.classList.toggle('open', isOpen);
      burger.classList.toggle('active', isOpen);
    });

    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !burger.contains(e.target)) {
        navLinks.classList.remove('open', 'active');
        burger.classList.remove('open', 'active');
      }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open', 'active');
        burger.classList.remove('open', 'active');
      });
    });
  }

  // Load tour data immediately in parallel with site settings/FAQs (never block hero image behind /faqs/)
  loadSiteSettings();
  await loadTourFromApi();

  checkAutoOpenBooking();

});