/* ============================================================

   TRAVELI — COMPLETE CLIENT-SIDE SCRIPT

   Interactive AI Travel Assistant, Group Tours & Dynamic Matcher

   ============================================================ */



'use strict';

function getConfiguredBaseUrl(configuredValue, localFallback, productionFallback) {
  const value = typeof configuredValue === 'string' ? configuredValue.trim() : '';
  if (value) return value.replace(/\/+$/, '');

  const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
    ? String(window.location.hostname).toLowerCase()
    : '';
  const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);

  if (isLocalDev) {
    return localFallback.replace(/\/+$/, '');
  }

  const protocol = (typeof window !== 'undefined' && window.location && window.location.protocol)
    ? window.location.protocol
    : 'https:';
  const productionHost = hostname || 'elamantravel.com';
  return (productionFallback || `${protocol}//${productionHost}`).replace(/\/+$/, '');
}

// Backend URL used by the booking-enabled pages.
window.ELAMAN_API_URL = getConfiguredBaseUrl(window.ELAMAN_API_URL, 'http://localhost:8000', 'https://api.elamantravel.com');
window.ELAMAN_PUBLIC_SITE_URL = getConfiguredBaseUrl(window.ELAMAN_PUBLIC_SITE_URL, 'http://localhost:3000', 'https://elamantravel.com');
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

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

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

function getCurrentSiteLanguage() {
  if (typeof window.elamanI18n !== 'undefined' && window.elamanI18n.getLanguage) {
    return window.elamanI18n.getLanguage();
  }
  try {
    const saved = localStorage.getItem('elaman_lang');
    if (saved) return saved;
  } catch (_) { }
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
  const container = document.querySelector('.faq-accordion, .faq-accordion-box');
  if (!container) return;

  const faqItems = parseFaqItems(items);
  if (!faqItems.length) return;

  container.innerHTML = faqItems.map((item, index) => {
    const question = item?.question || `Question ${index + 1}`;
    const answer = item?.answer || '';
    const isOpen = index === 0;
    return `
      <div class="faq-item ${isOpen ? 'open active' : ''}">
        <button class="faq-question" type="button" onclick="toggleFaq(this)">
          <span>${escapeHtml(question)}</span>
          <svg class="faq-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="faq-answer" style="display: ${isOpen ? 'block' : 'none'};">
          <p>${escapeHtml(answer)}</p>
        </div>
      </div>
    `;
  }).join('');
}

function renderFaqForLanguage(targetLang) {
  const lang = (targetLang || getCurrentSiteLanguage() || 'en').toLowerCase();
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

      // Check with window.t to translate or correct known hybrid / untranslated entries
      if (typeof window.t === 'function') {
        const trQ = window.t(q, lang);
        if (trQ && trQ !== q) q = trQ;
        const trA = window.t(a, lang);
        if (trA && trA !== a) a = trA;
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

function updateWhatsAppLinks() {
  const anchors = document.querySelectorAll('a[href*="wa.me/"]');
  anchors.forEach((anchor) => {
    const href = anchor.getAttribute('href') || '';
    const matchText = href.match(/[?&]text=([^&]+)/i);
    const existingText = matchText ? decodeURIComponent(matchText[1]) : '';
    anchor.setAttribute('href', buildWhatsAppLink(existingText || anchor.textContent || 'Hi Elaman Travel! I would like to ask a question.'));
  });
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
    ...(isLocalDev ? ['http://localhost:8000', 'http://127.0.0.1:8000'] : [`${protocol}//${hostname || 'elamantravel.com'}`])
  ].filter(Boolean);

  const activeLang = getCurrentSiteLanguage();

  // 1. Fetch site settings via shared single-flight loader (no duplicate /settings/ requests)
  const settingsPromise = (typeof window.getElamanSettings === 'function')
    ? window.getElamanSettings()
    : fetch(`${(apiCandidates[0] || 'https://api.elamantravel.com').replace(/\/$/, '')}/settings/`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);

  settingsPromise
    .then((settings) => {
      if (settings) {
        if (settings.whatsapp) {
          window.ELAMAN_SITE_WHATSAPP = settings.whatsapp;
          updateWhatsAppLinks();
        }
        if (typeof window.updateAllSocialLinksOnPage === 'function') {
          window.updateAllSocialLinksOnPage(settings);
        }
        if (typeof window.updateFooterContactsOnPage === 'function') {
          window.updateFooterContactsOnPage(settings);
        }
      }
    })
    .catch(() => { });

  for (const candidate of apiCandidates) {
    const base = candidate.replace(/\/$/, '');
    try {
      // 2. Fetch FAQs directly
      const faqResponse = await fetch(`${base}/faqs/?section=home&lang=${encodeURIComponent(activeLang)}`, { cache: 'no-store' });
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
      // Try the next candidate.
    }
  }

  renderFaqAccordion(window.ELAMAN_SITE_FAQ);
  updateWhatsAppLinks();
}

window.addEventListener('languageChanged', (e) => {
  const newLang = (e && e.detail && e.detail.lang) || getCurrentSiteLanguage();
  renderFaqForLanguage(newLang);
});

window.ELAMAN_SITE_WHATSAPP = window.ELAMAN_SITE_WHATSAPP || '+996 700 123 456';
window.buildWhatsAppLink = buildWhatsAppLink;
window.loadSiteSettings = loadSiteSettings;
window.renderFaqAccordion = renderFaqAccordion;
window.renderFaqForLanguage = renderFaqForLanguage;
window.getCurrentSiteLanguage = getCurrentSiteLanguage;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadSiteSettings, { once: true });
} else {
  loadSiteSettings();
}



/* ────────────────────────────────────────────────────────────

   1. TOURS DATABASE (Details Modal & Dynamic Matching)

──────────────────────────────────────────────────────────── */

const toursDatabase = {

  // Real Group Tours Catalog (Nomads Area style)

  '57': {

    tourId: '57',

    title: 'Тур по Сары-Челек (Sary-Chelek Biosphere)',

    location: 'Chatkal Range, Kyrgyzstan',

    price: '1,000 USD',

    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80',

    duration: '2 Days / 1 Night',

    desc: 'Заповедник Сары-Челек — биосферная жемчужина Кыргызстана с 7 горными озерами, реликтовыми ореховыми лесами и прогулкой на катере.',

    itinerary: [

      'Day 1: Встреча в Бишкеке/Оше, живописный трансфер через Токтогул, размещение в эко-юртах.',

      'Day 2: Прогулка на моторном катере по озеру Сары-Челек, трекинг к озерам Ири-Куль и Калха-Куль, форелевый обед.'

    ]

  },

  '51': {

    tourId: '51',

    title: 'Oriental bazaars of Uzbekistan',

    location: 'Samarkand & Bukhara, Uzbekistan',

    price: '690 USD',

    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Легендарные бирюзовые купола Самарканда, скоростной поезд Афросиаб, восточные базары специй и улочки древней Бухары.',

    itinerary: [

      'Day 1: Прибытие в Ташкент, метро-тур и колоритный базар Чорсу.',

      'Day 2: Скоростной поезд «Афросиаб» в Самарканд, площадь Регистан и мавзолей Гур-Эмир.',

      'Day 3: Шахи-Зинда, мечеть Биби-Ханым и дегустация настоящего самаркандского плова.',

      'Day 4: Торговые купола, сувениры и вечерний трансфер.'

    ]

  },

  '50': {

    tourId: '50',

    title: 'Samarkand and Bukhara express',

    location: 'Samarkand & Bukhara, Uzbekistan',

    price: '840 USD',

    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80',

    duration: '5 Days / 4 Nights',

    desc: 'Классический экспресс-маршрут по сокровищам Шелкового пути: медресе, крепость Арк, минарет Калян и вечерний чай у Ляби-Хауз.',

    itinerary: [

      'Day 1: Прибытие в Самарканд, вечерняя иллюминация Регистана.',

      'Day 2: Шедевры Тимуридов: Гур-Эмир, Шахи-Зинда и обсерватория Улугбека.',

      'Day 3: Поезд «Афросиаб» в Бухару, ансамбль Ляби-Хауз под тутовниками.',

      'Day 4: Крепость Арк, минарет Калян, мастерские медников и чеканщиков.',

      'Day 5: Дворец Ситораи Мохи-Хоса и трансфер в аэропорт.'

    ]

  },

  '49': {

    tourId: '49',

    title: 'Classic Samarkand',

    location: 'Samarkand, Uzbekistan',

    price: '560 USD',

    image: 'https://images.unsplash.com/photo-1531761535209-83234f8bfcc0?w=900&auto=format&fit=crop&q=80',

    duration: '3 Days / 2 Nights',

    desc: 'Насыщенный уикенд в сердце империи Тамерлана: лазурная майолика, мастерская шелковой бумаги Конигил и восточные сладости.',

    itinerary: [

      'Day 1: Встреча в аэропорту, Регистан и дегустация национальных блюд.',

      'Day 2: Некрополь Шахи-Зинда и Сиабский базар.',

      'Day 3: Фабрика бумаги из тутового дерева и вылет домой.'

    ]

  },

  '45': {

    tourId: '45',

    title: 'Astana for the weekend',

    location: 'Astana, Kazakhstan',

    price: '540 USD',

    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&auto=format&fit=crop&q=80',

    duration: '3 Days / 2 Nights',

    desc: 'Футуристическая архитектура столицы Казахстана: монумент Байтерек, шатёр Хан Шатыр, сфера Нур Алем и Главная мечеть.',

    itinerary: [

      'Day 1: Панорама столицы со смотровой Байтерека и прогулка по бульвару Нуржол.',

      'Day 2: Сфера ЭКСПО Нур Алем, архитектура Нормана Фостера и мечеть.',

      'Day 3: Национальный музей (Золотой человек) и трансфер.'

    ]

  },

  '44': {

    tourId: '44',

    title: 'Kolsai and Kaindy Lakes',

    location: 'Tien Shan, Kazakhstan',

    price: '720 USD',

    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Затонувший реликтовый еловый лес озера Каинды, сапфировые озера Кольсай, уютное село Саты и Чарынский каньон.',

    itinerary: [

      'Day 1: Алматы — Чёрный каньон — гостевой дом в селе Саты.',

      'Day 2: Внедорожный подъем к озеру Каинды со стволами елей среди бирюзовой воды.',

      'Day 3: Первое озеро Кольсай, прогулка на лодке или конный трек.',

      'Day 4: Долина замков в Чарынском каньоне и возвращение в Алматы.'

    ]

  },

  '43': {

    tourId: '43',

    title: 'Almaty and Charyn Canyon',

    location: 'Almaty, Kazakhstan',

    price: '590 USD',

    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&auto=format&fit=crop&q=80',

    duration: '3 Days / 2 Nights',

    desc: 'Южная столица Казахстана: Зеленый базар, канатная дорога Медеу–Шымбулак (3200м) и марсианские пейзажи Чарына.',

    itinerary: [

      'Day 1: Вознесенский собор, Зеленый базар и закат на Кок-Тобе.',

      'Day 2: Однодневная экспедиция в Чарынский каньон.',

      'Day 3: Каток Медеу и подъем на Шымбулак с панорамой ледников.'

    ]

  },

  '39': {

    tourId: '39',

    title: 'Son-Kul and the life of nomads',

    location: 'Son-Kul Lake, Kyrgyzstan',

    price: '520 USD',

    image: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Жизнь настоящих кочевников на высокогорном озере Сон-Куль (3016м): ночевка в войлочных юртах, конные прогулки, свежий кымыз и звездное небо.',

    itinerary: [

      'Day 1: Бишкек — Башня Бурана — мастер-класс войлока в Кочкоре.',

      'Day 2: Перевал Калмак-Ашуу (3446м) и прибытие на бескрайний Сон-Куль.',

      'Day 3: Катание на лошадях по джайлоо, дегустация кумыза и закат над озером.',

      'Day 4: Серпантин «33 попугая» и возвращение в Бишкек.'

    ]

  },

  '38': {

    tourId: '38',

    title: 'Issyk-Kul and the Tien Shan mountains',

    location: 'Issyk-Kul, Kyrgyzstan',

    price: '760 USD',

    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',

    duration: '6 Days / 5 Nights',

    desc: 'Полный круговой маршрут вокруг Иссык-Куля: ущелья Григорьевское и Семеновское, Каракол, каньон Сказка, горячие источники и охота с беркутом.',

    itinerary: [

      'Day 1: Бишкек — Чолпон-Ата, музей петроглифов и отдых на озере.',

      'Day 2: Хвойные ущелья, горные реки и дегустация горного меда.',

      'Day 3: Каракол: деревянная мечеть, собор и знаменитое ашлян-фу.',

      'Day 4: Джети-Огуз (Семь быков) и водопады Барскоон.',

      'Day 5: Каньон Сказка и демонстрация беркутчи в Боконбаево.',

      'Day 6: Боомское ущелье и возвращение в Бишкек.'

    ]

  },

  '37': {

    tourId: '37',

    title: 'Classic tour of Kyrgyzstan',

    location: 'Kyrgyzstan',

    price: '890 USD',

    image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=900&auto=format&fit=crop&q=80',

    duration: '7 Days / 6 Nights',

    desc: 'Большое кольцевое путешествие по всей стране: Бишкек, Ала-Арча, Иссык-Куль, Сон-Куль, каньоны и юрточные лагеря.',

    itinerary: [

      'Day 1: Бишкек и альпийское ущелье Ала-Арча.',

      'Day 2: Башня Бурана и северный берег Иссык-Куля.',

      'Day 3: Каракол и красные скалы Джети-Огуз.',

      'Day 4: Каньон Сказка и юрточный лагерь.',

      'Day 5-6: Высокогорное озеро Сон-Куль и конный трекинг.',

      'Day 7: Спуск через горные перевалы в Бишкек.'

    ]

  },

  'ala-kul': {

    tourId: 'ala-kul',

    title: 'Ala-Kul Alpine Lake Trekking Expedition',

    location: 'Karakol, Kyrgyzstan',

    price: '360 USD',

    image: 'https://images.unsplash.com/photo-1596793393989-9a1ac5a66574?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Высокогорный трекинг к бирюзовому ледниковому озеру Ала-Куль (3560м), перевал 3914м и купание в горячих источниках Алтын-Арашан.',

    itinerary: [

      'Day 1: Каракольское ущелье, переход до приюта «Сирота».',

      'Day 2: Подъем к озеру Ала-Куль, штурм перевала (3914м) и спуск в Алтын-Арашан.',

      'Day 3: Отдых в природных радоновых горячих источниках.',

      'Day 4: Спуск на внедорожнике УАЗ в Каракол.'

    ]

  },

  'talas': {

    tourId: 'talas',

    title: 'Талас жана Манас Ордо тарыхый экспедициясы',

    location: 'Talas, Kyrgyzstan',

    price: '290 USD',

    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=900&auto=format&fit=crop&q=80',

    duration: '3 Days / 2 Nights',

    desc: 'Манас Ордо улуттук комплекси, Беш-Таш бийик тоолуу көлү жана байыркы петроглифтер.',

    itinerary: [

      'Day 1: Бишкек — Төө-Ашуу ашуусу — Суусамыр өрөөнү — Талас шаары.',

      'Day 2: Улуттук тарыхый «Манас Ордо» комплекси жана Беш-Таш жаратылыш паркы.',

      'Day 3: Беш-Таш көлү жана Бишкекке кайтуу.'

    ]

  },

  'issyk-kul': {

    tourId: '38',

    title: 'Issyk-Kul Lake & Canyons Explorer',

    location: 'Issyk-Kul, Kyrgyzstan',

    price: '450 USD',

    image: 'https://images.unsplash.com/photo-1553610575-6bf6c049e4a5?w=900&auto=format&fit=crop&q=80',

    duration: '5 Days / 4 Nights',

    desc: 'Умиротворяющий отдых на жемчужине Центральной Азии с песчаными пляжами, красным каньоном Сказка и целебными термальными ваннами.',

    itinerary: [

      'Day 1: Бишкек — Чолпон-Ата.',

      'Day 2: Ущелья и горная форель.',

      'Day 3: Каракол и горячие источники.',

      'Day 4: Каньон Сказка.',

      'Day 5: Возвращение в Бишкек.'

    ]

  },



  // Legacy Compatibility Keys

  'ocean-wave': {

    tourId: '57',

    title: 'Ocean Wave Retreat (Sary-Chelek)',

    location: 'Sary-Chelek, Kyrgyzstan',

    price: '$449 /Per person',

    image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=900&auto=format&fit=crop&q=80',

    duration: '5 Days / 4 Nights',

    desc: 'Experience golden mountain lakes, sunset boat rides, and cozy eco-camps nestled in pristine valleys.',

    itinerary: ['Day 1: Arrival & transfer', 'Day 2: Lake safari & dining', 'Day 3: Forest trekking', 'Day 4: Hot springs & relaxation', 'Day 5: Departure']

  },

  'vibrant-city': {

    tourId: '49',

    title: 'Vibrant City Escape (Samarkand)',

    location: 'Samarkand, Uzbekistan',

    price: '$350 /Per person',

    image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Immerse yourself in history, art galleries, world-famous architectural landmarks, and vibrant culinary neighborhoods.',

    itinerary: ['Day 1: Historic walking tour', 'Day 2: Ancient monuments', 'Day 3: Culinary market walk', 'Day 4: Departure transfer']

  },

  'snowy-peak': {

    tourId: '38',

    title: 'Snowy Peak Retreat (Tien Shan)',

    location: 'Issyk-Kul & Tien Shan',

    price: '$559 /Per person',

    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',

    duration: '6 Days / 5 Nights',

    desc: 'An inspiring blend of coastal tranquility, warm turquoise waters, fresh mountain air, and yurt glamping.',

    itinerary: ['Day 1: Arrival', 'Day 2: Gorges hike', 'Day 3: Coastal walk & yoga', 'Day 4: Spa & markets', 'Day 5: Boat cruise', 'Day 6: Departure']

  },

  'alpine-trek': {

    tourId: 'ala-kul',

    title: 'Alpine Glacial Trek (Ala-Kul)',

    location: 'Tian Shan Mountains',

    price: '$420 /Per person',

    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80',

    duration: '5 Days / 4 Nights',

    desc: 'Pristine mountain trails, glacial lakes, fresh alpine air, and cozy wooden chalets nestled in panoramic valleys.',

    itinerary: ['Day 1: Base transfer', 'Day 2: Alpine pass (3,900m)', 'Day 3: Glacial lake hike', 'Day 4: Hot springs recovery', 'Day 5: Return transfer']

  },

  'serene-lake': {

    tourId: '38',

    title: 'Serene Lake Escape (Issyk-Kul)',

    location: 'Issyk-Kul, Kyrgyzstan',

    price: '$450 /Per person',

    image: 'https://images.unsplash.com/photo-1553610575-6bf6c049e4a5?w=900&auto=format&fit=crop&q=80',

    duration: '5 Days / 4 Nights',

    desc: 'The pearl of Central Asia: mountain lake, red sandstone fairy tale canyons, thermal hot springs, and authentic yurt glamping.',

    itinerary: ['Day 1: Bishkek to Cholpon-Ata', 'Day 2: Grigoriev Gorge', 'Day 3: Karakol & Jeti-Oguz', 'Day 4: Skazka Canyon', 'Day 5: Return transfer']

  },

  'emerald-forest': {

    tourId: '57',

    title: 'Emerald Forest Retreat (Sary-Chelek)',

    location: 'Sary-Chelek Biosphere',

    price: '$380 /Per person',

    image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Deep green mountain lakes surrounded by ancient walnut forests, alpine meadows, and untouched pristine wilderness.',

    itinerary: ['Day 1: Scenic drive', 'Day 2: Sary-Chelek boat cruise', 'Day 3: Horseback trek', 'Day 4: Return transfer']

  },

  'royal-city': {

    tourId: '51',

    title: 'Royal City Center (Silk Road)',

    location: 'Samarkand, Uzbekistan',

    price: '$520 /Per person',

    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Stay in the vibrant heart of the city with luxury boutique hotels, world-class dining, rooftop sunset lounges, and private tours.',

    itinerary: ['Day 1: VIP transfer', 'Day 2: Architecture walking tour', 'Day 3: Bazaars & museums', 'Day 4: Departure transfer']

  },

  'silk-road': {

    tourId: '51',

    title: 'Samarkand & Bukhara Silk Road Express',

    location: 'Uzbekistan',

    price: '$690 USD',

    image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=900&auto=format&fit=crop&q=80',

    duration: '4 Days / 3 Nights',

    desc: 'Step into fairy-tale Oriental architecture, Registan square, vibrant bazaars, and high-speed Afrosiyob bullet trains.',

    itinerary: ['Day 1: Tashkent & metro', 'Day 2: Samarkand monuments', 'Day 3: Bukhara fortress & minarets', 'Day 4: Departure']

  }

};



// Aliases for quick lookup

toursDatabase['sary-chelek'] = toursDatabase['57'];

// Dynamically sync toursDatabase with live Backend Top-Selling Tours
(function syncLiveToursIntoDatabase() {
  const apiBase = (window.ELAMAN_API_URL || 'https://api.elamantravel.com').replace(/\/$/, '');
  fetch(`${apiBase}/tours/?active_only=true&sort=bestselling`)
    .then(r => r.ok ? r.json() : null)
    .then(tours => {
      if (!Array.isArray(tours) || !tours.length) return;
      window.ELAMAN_LIVE_TOURS = tours;
      tours.forEach((t, idx) => {
        const effPrice = Number(t.effective_price || t.price || 0);
        const formattedPrice = `$${effPrice.toLocaleString('en-US', { maximumFractionDigits: 0 })} ${t.currency || 'USD'}`;
        let img = t.overview_image || t.hero_image || '';
        if (img && !/^https?:\/\//i.test(img)) {
          const clean = img.replace(/^\/+/, '').replace(/^media\/images\//, '');
          img = `${apiBase}/media/images/${clean.split('/').map(encodeURIComponent).join('/')}`;
        }
        if (!img) {
          const titleLow = `${t.title || ''} ${t.slug || ''}`.toLowerCase();
          if (titleLow.includes('uzbek') || titleLow.includes('samarkand') || titleLow.includes('bazaar')) {
            img = 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&auto=format&fit=crop&q=80';
          } else if (titleLow.includes('kazak') || titleLow.includes('charyn')) {
            img = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&auto=format&fit=crop&q=80';
          } else {
            img = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80';
          }
        }
        const entry = {
          tourId: String(t.id),
          title: t.title,
          location: t.location_summary || t.country || 'Central Asia',
          price: formattedPrice,
          image: img,
          duration: `${t.duration_days || 1} Days`,
          desc: t.description || 'Authentic Central Asia tour with Elaman Travel.',
          badge: t.badge_label || '',
          salesRank: t.sales_rank || (idx + 1),
          itinerary: [
            `Duration: ${t.duration_days || 1} days (${t.group_size || 'Small Group'})`,
            `Country: ${t.country || 'Central Asia'}`,
            t.next_departure ? `Next Departure: ${t.next_departure}` : 'Flexible & Fixed Departures Available'
          ]
        };
        toursDatabase[String(t.id)] = entry;
        // Also map top-selling live tours to semantic keys used by AI Assistant & Quiz Matcher
        const s = `${t.title || ''} ${t.slug || ''} ${t.country || ''}`.toLowerCase();
        if (idx === 0) toursDatabase['top-bestseller'] = entry;
        if (s.includes('sary-chelek') || s.includes('sary')) {
          toursDatabase['57'] = entry;
          toursDatabase['sary-chelek'] = entry;
        } else if (s.includes('bazaar')) {
          toursDatabase['51'] = entry;
        } else if (s.includes('samarkand') || s.includes('bukhara')) {
          toursDatabase['50'] = entry;
          toursDatabase['49'] = entry;
        } else if (s.includes('charyn') || s.includes('almaty') || s.includes('kazak')) {
          toursDatabase['43'] = entry;
          toursDatabase['44'] = entry;
        } else if (s.includes('issyk') || s.includes('song-kul') || s.includes('son-kul')) {
          toursDatabase['38'] = entry;
          toursDatabase['39'] = entry;
        } else if (s.includes('ala-archa') || s.includes('bishkek')) {
          toursDatabase['37'] = entry;
          toursDatabase['ala-kul'] = entry;
        }
      });
    })
    .catch(() => { });
})();





/* ────────────────────────────────────────────────────────────

   2. TOUR MODAL POPUP (Quick View)

──────────────────────────────────────────────────────────── */

function openTourModal(tourKey) {

  const tour = toursDatabase[tourKey] || toursDatabase['57'] || toursDatabase['ocean-wave'];

  const modal = document.getElementById('tourModal');

  const body = document.getElementById('tourModalBody');

  if (!modal || !body) return;



  const itineraryItems = (tour.itinerary || []).map(item => `

    <li style="display:flex; gap:10px; margin-bottom:8px; font-size:14px; color:#374151;">

      <span style="color:#df8a3c; font-weight:700;">•</span>

      <span>${item}</span>

    </li>

  `).join('');



  const targetTourId = tour.tourId || tourKey;

  const waText = encodeURIComponent(`Здравствуйте, Elaman Travel! Я хочу забронировать тур «${tour.title}» (${tour.price}). Подскажите наличие мест на ближайшие даты?`);



  body.innerHTML = `

    <div style="height:240px; border-radius:18px; overflow:hidden; margin-bottom:20px; position:relative;">

      <img src="${escapeHtml(tour.image)}" alt="${escapeHtml(tour.title)}" style="width:100%; height:100%; object-fit:cover;" />

      <span style="position:absolute; top:16px; left:16px; background:#ffffff; color:#111; font-weight:700; padding:4px 14px; border-radius:999px; font-size:12px;">${escapeHtml(tour.location)}</span>

    </div>

    <h2 style="font-size:24px; font-weight:800; color:#111827; margin-bottom:8px;">${escapeHtml(tour.title)}</h2>

    <div style="display:flex; gap:16px; font-size:14px; color:#6B7280; margin-bottom:16px;">

      <span>⏱ ${escapeHtml(tour.duration)}</span>

      <span>💰 <strong style="color:#df8a3c;">${escapeHtml(tour.price)}</strong></span>

    </div>

    <p style="font-size:14.5px; line-height:1.65; color:#4B5563; margin-bottom:20px;">${escapeHtml(tour.desc)}</p>

    <h4 style="font-size:16px; font-weight:700; margin-bottom:12px;">Программа тура:</h4>

    <ul style="list-style:none; padding:0; margin-bottom:26px;">${itineraryItems}</ul>



    <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #E5E7EB; padding-top:20px; flex-wrap:wrap; gap:12px;">

      <div>

        <span style="font-size:12px; color:#9CA3AF; display:block;">Стоимость</span>

        <strong style="font-size:20px; color:#111827;">${escapeHtml(tour.price)}</strong>

      </div>

      <div style="display:flex; gap:10px;">

        <a href="tour.html?id=${encodeURIComponent(String(targetTourId))}" class="btn-pill-dark" style="background:#df8a3c; text-decoration:none;">

          Подробнее о туре

        </a>

        <a href="${escapeHtml(buildWhatsAppLink(`Здравствуйте! Ищу подробности о туре «${tour.title}» (${tour.price}).`))}" target="_blank" rel="noopener noreferrer" class="btn-pill-dark" style="text-decoration:none;">

          WhatsApp

        </a>

      </div>

    </div>

  `;



  modal.classList.add('open');

  document.body.style.overflow = 'hidden';

}



function closeTourModal() {

  const modal = document.getElementById('tourModal');

  if (modal) modal.classList.remove('open');

  document.body.style.overflow = '';

}



window.openTourModal = openTourModal;

window.closeTourModal = closeTourModal;





/* ────────────────────────────────────────────────────────────

   3. HERO SEARCH / EXPLORE BUTTON

──────────────────────────────────────────────────────────── */

function handleExploreNow() {
  const country = document.getElementById('heroWhereTo')?.value || 'all';
  const departure = document.getElementById('heroDeparture')?.value || '';
  const returnDate = document.getElementById('heroReturn')?.value || '';
  const travelers = document.getElementById('heroTraveler')?.value || '01 person';
  const params = new URLSearchParams();
  if (country && country !== 'all') params.set('country', country.charAt(0).toUpperCase() + country.slice(1));
  if (departure) params.set('departure', departure);
  if (returnDate) params.set('return', returnDate);
  if (travelers && travelers !== '01 person') params.set('travelers', travelers);
  window.location.href = `tours.html${params.toString() ? `?${params.toString()}` : ''}`;
}

window.handleExploreNow = handleExploreNow;





/* ────────────────────────────────────────────────────────────

   4. GROUP TOURS CATEGORY TABS

──────────────────────────────────────────────────────────── */

const tourTabs = document.querySelectorAll('.tour-tab-btn');

const tourCards = document.querySelectorAll('.nomad-tour-card');



if (tourTabs.length > 0) {

  tourTabs.forEach(tab => {

    tab.addEventListener('click', () => {

      tourTabs.forEach(t => t.classList.remove('active'));

      tab.classList.add('active');



      const filter = tab.getAttribute('data-filter');



      tourCards.forEach(card => {

        const cat = card.getAttribute('data-cat');

        if (filter === 'all' || cat === filter) {

          card.style.display = 'grid';

        } else {

          card.style.display = 'none';

        }

      });

    });

  });

}





/* ────────────────────────────────────────────────────────────

   5. AI TRAVEL ASSISTANT (Mode Switching & Interactive Chat)

──────────────────────────────────────────────────────────── */



// Tab Switcher between 'chat' and 'matcher'

function switchAiMode(mode) {

  const tabBtnChat = document.getElementById('tabBtnChat');

  const tabBtnMatcher = document.getElementById('tabBtnMatcher');

  const chatView = document.getElementById('aiChatView');

  const matcherView = document.getElementById('aiMatcherView');



  if (mode === 'chat') {

    if (tabBtnChat) tabBtnChat.classList.add('active');

    if (tabBtnMatcher) tabBtnMatcher.classList.remove('active');

    if (chatView) chatView.style.display = 'block';

    if (matcherView) matcherView.style.display = 'none';

  } else if (mode === 'matcher') {

    if (tabBtnChat) tabBtnChat.classList.remove('active');

    if (tabBtnMatcher) tabBtnMatcher.classList.add('active');

    if (chatView) chatView.style.display = 'none';

    if (matcherView) matcherView.style.display = 'block';

  }

}

window.switchAiMode = switchAiMode;



// Quick prompt chips intent mapping
const AI_INTENT_CHIPS = {
  mountains: {
    ky: 'Тоолорго 4-5 күнгө эң мыкты турду сунуштаңызчы',
    ru: 'Посоветуй лучший тур в горы на 4-5 дней',
    tr: '4-5 günlük en iyi dağ turunu tavsiye eder misiniz?',
    en: 'Recommend the best mountain tour for 4-5 days'
  },
  silk_road: {
    ky: 'Жибек Жолу жана Самарканд боюнча тур көргүм келет',
    ru: 'Хочу тур по древним городам Шелкового пути',
    tr: 'İpek Yolu ve Semerkant antik şehirleri turu istiyorum',
    en: 'I want a Silk Road & Samarkand ancient cities tour'
  },
  packing: {
    ky: 'Сапарга жана тоолорго эмнелерди алуу керек?',
    ru: 'Что нужно взять с собой в поездку?',
    tr: 'Seyahate giderken yanıma neler almalıyım?',
    en: 'What should I pack for the trip?'
  },
  budget: {
    ky: '$600 USD чейин кандай жеткиликтүү турлар бар?',
    ru: 'Какие туры доступны до $600 USD?',
    tr: '$600 USD altındaki uygun fiyatlı turlar nelerdir?',
    en: 'Which tours are available under $600 USD?'
  },
  season: {
    ky: 'Ысык-Көлгө жана тоолорго кайсы мезгилде барган жакшы?',
    ru: 'В какое время года лучше ехать на Иссык-Куль и в горы?',
    tr: 'Issık-Göl ve dağlara gitmek için en uygun mevsim hangisi?',
    en: 'When is the best season to visit Issyk-Kul and the mountains?'
  },
  yurts: {
    ky: 'Боз үйдө жашап, ат мине турган турлар кайсылар?',
    ru: 'Где покататься на лошадях и пожить в юрте?',
    tr: 'Nerede yurtta kalıp ata binebilirim?',
    en: 'Where can I stay in a yurt and ride horses?'
  }
};

// Quick prompt chip clicked
function askAiPrompt(promptKeyOrText) {
  const currentLang = (typeof getCurrentSiteLanguage === 'function' ? getCurrentSiteLanguage() : 'ky').toLowerCase();

  if (AI_INTENT_CHIPS[promptKeyOrText]) {
    sendAiMessage(AI_INTENT_CHIPS[promptKeyOrText][currentLang] || AI_INTENT_CHIPS[promptKeyOrText]['ru']);
    return;
  }

  // Fallback for legacy text calls
  for (const intent in AI_INTENT_CHIPS) {
    const variants = Object.values(AI_INTENT_CHIPS[intent]);
    if (
      variants.some(v => v.toLowerCase() === String(promptKeyOrText).toLowerCase()) ||
      (promptKeyOrText.includes('горы') && intent === 'mountains') ||
      (promptKeyOrText.includes('Шелкового') && intent === 'silk_road') ||
      (promptKeyOrText.includes('взять') && intent === 'packing') ||
      (promptKeyOrText.includes('600') && intent === 'budget') ||
      (promptKeyOrText.includes('время года') && intent === 'season') ||
      (promptKeyOrText.includes('юрте') && intent === 'yurts')
    ) {
      sendAiMessage(AI_INTENT_CHIPS[intent][currentLang] || promptKeyOrText);
      return;
    }
  }

  sendAiMessage(promptKeyOrText);
}
window.askAiPrompt = askAiPrompt;

// Input form submit
function handleAiInputSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('aiUserInput');
  if (!input) return;
  const userText = input.value.trim();
  if (!userText) return;

  input.value = '';
  sendAiMessage(userText);
}
window.handleAiInputSubmit = handleAiInputSubmit;

// Detect query language helper
function detectQueryLang(text, fallbackLang) {
  const t = (text || '').toLowerCase();
  if (/[өүң]/i.test(t) || /(кандай|канча|кайсы|күн|көл|тоо|барбы|жок|сунуш|баасы|сапар|кийим|боз үй|дагы|кошумча|экипировка|акча|шарттар)/i.test(t)) {
    return 'ky';
  }
  if (/[çğıöşü]/i.test(t) || /(hangi|kaç|neler|nerede|fiyat|fiyatı|öneri|tavsiye|var mı|nasıl|gidelim|başka|bütçe|dahil|rota)/i.test(t)) {
    return 'tr';
  }
  if (/(what|which|best|tour|tours|budget|price|trek|when|how|lake|mountain|guide|cost|days|recommend|pack|yurt|other|more)/i.test(t)) {
    return 'en';
  }
  if (/[а-яё]/i.test(t)) {
    return 'ru';
  }
  return fallbackLang || 'ky';
}

// Core message sending & dynamic AI backend concierge response pipeline
async function sendAiMessage(userText) {
  const stream = document.getElementById('aiChatStream');
  if (!stream) return;

  // 1. Append User Message Bubble
  const userMsgEl = document.createElement('div');
  userMsgEl.className = 'ai-msg user';
  userMsgEl.innerHTML = `<div class="ai-msg-bubble">${escapeHtml(userText)}</div>`;
  stream.appendChild(userMsgEl);
  stream.scrollTop = stream.scrollHeight;

  // 2. Detect Language & Show Localized Typing Indicator
  const siteLang = (typeof getCurrentSiteLanguage === 'function' ? getCurrentSiteLanguage() : 'ky').toLowerCase();
  const currentLang = detectQueryLang(userText, siteLang);

  const typingLabels = {
    ky: 'Elaman Travel AI маалымат базасын талдап жатат...',
    tr: 'Elaman Travel AI veritabanını tarıyor ve yanıt hazırlıyor...',
    ru: 'Elaman Travel AI анализирует базу туров...',
    en: 'Elaman Travel AI is consulting the live database...'
  };
  const typingStatusText = typingLabels[currentLang] || typingLabels['ru'];

  const typingEl = document.createElement('div');
  typingEl.className = 'ai-msg bot';
  typingEl.id = 'aiTypingIndicator';
  typingEl.innerHTML = `
    <div class="ai-avatar ai-avatar--sm" aria-hidden="true">
      <svg class="ai-avatar-icon" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9.25" stroke="currentColor" stroke-width="1.6"/>
        <path d="M12 2.75V4.5M12 19.5V21.25M2.75 12H4.5M19.5 12H21.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        <polygon points="15.8,8.2 13.4,13.4 10.6,10.6" fill="#E59546"/>
        <polygon points="8.2,15.8 10.6,10.6 13.4,13.4" fill="currentColor" fill-opacity="0.92"/>
        <circle cx="12" cy="12" r="1.1" fill="#0F172A"/>
      </svg>
    </div>
    <div class="ai-typing-indicator">
      <span></span><span></span><span></span>
      <small style="margin-left: 6px; font-weight: 500;">${typingStatusText}</small>
    </div>
  `;
  stream.appendChild(typingEl);
  stream.scrollTop = stream.scrollHeight;

  const btnSend = document.getElementById('btnAiSend');
  if (btnSend) btnSend.disabled = true;

  // 3. Request Live AI Concierge from Backend
  let responseData = null;
  const apiBase = (window.ELAMAN_API_URL || 'https://api.elamantravel.com').replace(/\/$/, '');

  try {
    const res = await fetch(`${apiBase}/ai/concierge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userText,
        lang: currentLang,
      }),
    });

    if (res.ok) {
      responseData = await res.json();
    } else {
      console.warn('AI Concierge endpoint returned status:', res.status);
    }
  } catch (netErr) {
    // Fallback to local engine
  }

  // Remove Typing Indicator
  const currentTyping = document.getElementById('aiTypingIndicator');
  if (currentTyping) currentTyping.remove();

  if (btnSend) btnSend.disabled = false;

  // 4. Resolve Response
  let replyHtml = '';
  let recTour = null;

  if (responseData && (responseData.reply_html || responseData.reply_text)) {
    replyHtml = responseData.reply_html || responseData.reply_text;
    recTour = responseData.recommended_tour;
  } else {
    const localAnswer = generateAiKnowledgeResponse(userText, currentLang);
    replyHtml = localAnswer.htmlText;
    recTour = localAnswer.recommendedTour;
  }

  // 5. Build Localized Tour Recommendation Card if available
  let cardHtml = '';
  if (recTour) {
    const tourId = recTour.id || recTour.tourId || '57';
    let tourTitle = recTour.title || 'Tour';
    if (typeof window.elamanI18n !== 'undefined' && typeof window.elamanI18n.t === 'function') {
      tourTitle = window.elamanI18n.t(tourTitle, currentLang);
    }
    const tourPrice = escapeHtml(recTour.price || '');
    let tourLocation = escapeHtml(recTour.location || '');
    if (typeof window.elamanI18n !== 'undefined' && typeof window.elamanI18n.t === 'function') {
      tourLocation = window.elamanI18n.t(tourLocation, currentLang);
    }
    let tourDuration = escapeHtml(recTour.duration || '');
    if (currentLang === 'ky') {
      tourDuration = tourDuration.replace(/Days?/i, 'Күн').replace(/Nights?/i, 'Түн').replace(/days?/i, 'күн');
    } else if (currentLang === 'tr') {
      tourDuration = tourDuration.replace(/Days?/i, 'Gün').replace(/Nights?/i, 'Gece').replace(/days?/i, 'gün');
    } else if (currentLang === 'ru') {
      tourDuration = tourDuration.replace(/Days?/i, 'дн.').replace(/Nights?/i, 'ноч.').replace(/days?/i, 'дней');
    }

    const tourImage = recTour.image || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80';
    const tourLink = recTour.link || `tour.html?id=${tourId}`;

    const btnLabels = {
      ky: { details: 'Турду көрүү', wa: 'WhatsApp' },
      tr: { details: 'Turu İncele', wa: 'WhatsApp' },
      ru: { details: 'Подробнее о туре', wa: 'WhatsApp' },
      en: { details: 'View Tour', wa: 'WhatsApp' }
    };
    const activeBtnLabels = btnLabels[currentLang] || btnLabels['ru'];

    let waCustomMsg = recTour.whatsapp_text;
    if (!waCustomMsg) {
      if (currentLang === 'ky') {
        waCustomMsg = `Саламатсызбы! Elaman Travel AI ассистенти мага «${tourTitle}» (${tourPrice}) турун сунуштады. Толук маалымат алып, орун ээлейин дедим эле!`;
      } else if (currentLang === 'tr') {
        waCustomMsg = `Merhaba! Elaman Travel AI asistanı bana «${tourTitle}» (${tourPrice}) turunu önerdi. Detaylı bilgi alıp rezervasyon yapmak istiyorum!`;
      } else if (currentLang === 'en') {
        waCustomMsg = `Hello! Elaman Travel AI Concierge recommended «${tourTitle}» (${tourPrice}). I would like to get more details and book!`;
      } else {
        waCustomMsg = `Здравствуйте! ИИ-ассистент Elaman Travel порекомендовал мне тур «${tourTitle}» (${tourPrice}). Хочу узнать подробнее и забронировать!`;
      }
    }
    const waUrl = typeof buildWhatsAppLink === 'function' ? buildWhatsAppLink(waCustomMsg) : `https://wa.me/996506170770?text=${encodeURIComponent(waCustomMsg)}`;

    cardHtml = `
      <div class="ai-tour-rec-card">
        <div class="ai-tour-rec-card__inner">
          <div class="ai-tour-rec-thumb">
            <img src="${escapeHtml(tourImage)}" alt="${escapeHtml(tourTitle)}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80';" />
          </div>
          <div class="ai-tour-rec-info">
            <h5>${escapeHtml(tourTitle)}</h5>
            <p>📍 ${tourLocation} · ⏱ ${tourDuration}</p>
            <div class="ai-tour-rec-price">${tourPrice}</div>
          </div>
        </div>
        <div class="ai-tour-rec-actions">
          <a href="${escapeHtml(tourLink)}" class="ai-tour-btn-link">${activeBtnLabels.details}</a>
          <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="ai-tour-btn-wa">${activeBtnLabels.wa}</a>
        </div>
      </div>
    `;
  }

  const botMsgEl = document.createElement('div');
  botMsgEl.className = 'ai-msg bot';
  botMsgEl.innerHTML = `
    <div class="ai-avatar ai-avatar--sm" aria-hidden="true">
      <svg class="ai-avatar-icon" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9.25" stroke="currentColor" stroke-width="1.6"/>
        <path d="M12 2.75V4.5M12 19.5V21.25M2.75 12H4.5M19.5 12H21.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        <polygon points="15.8,8.2 13.4,13.4 10.6,10.6" fill="#E59546"/>
        <polygon points="8.2,15.8 10.6,10.6 13.4,13.4" fill="currentColor" fill-opacity="0.92"/>
        <circle cx="12" cy="12" r="1.1" fill="#0F172A"/>
      </svg>
    </div>
    <div class="ai-msg-bubble">
      ${replyHtml}
      ${cardHtml}
    </div>
  `;

  stream.appendChild(botMsgEl);
  stream.scrollTop = stream.scrollHeight;
}

// ════════════════════════════════════════════════════════════════
// MULTILINGUAL AI KNOWLEDGE ENGINE (KY, RU, TR, EN)
// ════════════════════════════════════════════════════════════════
function generateAiKnowledgeResponse(query, targetLang) {
  const q = (query || '').toLowerCase().trim();
  const lang = targetLang || detectQueryLang(q, 'ky');

  // Helper for localized replies
  function respond(ky, ru, tr, en, tourKey) {
    const texts = { ky, ru, tr, en };
    const htmlText = texts[lang] || texts['ru'];
    const recommendedTour = toursDatabase[tourKey] || toursDatabase['37'];
    return { htmlText, recommendedTour };
  }

  // 1. SPECIFIC NAMED LOCATION / TOUR QUERIES (High priority)

  // Sary-Chelek
  if (/(сары-челек|сары челек|чаткал|sary-chelek|sary chelek|sarı-çelek)/i.test(q)) {
    return respond(
      `🌊 <strong>Сары-Челек биосфералык коругу — Кыргызстандын жашыруун бермети:</strong><br /><br />
      Чаткал кырка тоолорунда жайгашкан ЮНЕСКОнун коругунда 7 тунук тоо көлү бар. Биздин <strong>Тур по Сары-Челек</strong> (<strong>$1,000 USD</strong>) программабызда моторлуу кайык менен көлдү кезип, реликтовый жаңгак токойлорун аралап жөө жүрүш жасайсыз. Чакан топ менен же жеке автоунаада өтө ыңгайлуу!`,

      `🌊 <strong>Биосферный заповедник Сары-Челек — жемчужина Чаткала:</strong><br /><br />
      Заповедник ЮНЕСКО знаменит семью кристально чистыми горными озерами и реликтовыми ореховыми лесами. В туре <strong>Тур по Сары-Челек</strong> (<strong>$1,000 USD</strong>) вас ждут прогулка на моторном катере по главному озеру, трекинг к лесным озерам Ири-Куль и свежая форель на углях!`,

      `🌊 <strong>Sary-Chelek Biyosfer Rezervi — Saklı Cennet:</strong><br /><br />
      Çatkal dağ silsilesinde yer alan UNESCO korumasındaki 7 buzul gölü ve ceviz ormanları. <strong>Sary-Chelek Turu</strong> (<strong>$1,000 USD</strong>) ile gölde sürat motoru turu, orman yürüyüşleri ve eko-yurt konaklaması sizleri bekliyor!`,

      `🌊 <strong>Sary-Chelek Biosphere Reserve — Central Asia's Hidden Paradise:</strong><br /><br />
      A pristine UNESCO biosphere featuring 7 turquoise lakes framed by dramatic cliffs and ancient walnut forests. Our <strong>Sary-Chelek Expedition</strong> (<strong>$1,000 USD</strong>) includes a private boat cruise across the main lake, hikes to secluded hidden lakes, and authentic eco-lodge hospitality!`,
      '57'
    );
  }

  // Talas & Manas
  if (/(талас|манас|беш-таш|бешташ|talas|manas)/i.test(q)) {
    return respond(
      `🏹 <strong>Талас өрөөнү жана Улуттук «Манас Ордо» комплекси:</strong><br /><br />
      Кыргыз элинин баатырдык тарыхын жана кереметтүү жаратылышын таанытуучу тур: <strong>Талас жана Манас Ордо экспедициясы</strong> (3 күн, <strong>$290 USD</strong>).<br />
      • Манас баатырдын күмбөзү, тарыхый музей жана байыркы таш балбалдар.<br />
      • Беш-Таш улуттук жаратылыш паркы жана деңиз деңгээлинен 3000м бийиктиктеги көлдөр.<br />
      • Төө-Ашуу жана Суусамыр өрөөнү аркылуу кооз тоо маршруту.`,

      `🏹 <strong>Таласская долина и национальный комплекс «Манас Ордо»:</strong><br /><br />
      Историко-природный тур: <strong>Экспедиция в Талас и Манас Ордо</strong> (3 дня, <strong>$290 USD</strong>).<br />
      • Гумбез Манаса XIV века, музей эпоса и древние петроглифы.<br />
      • Высокогорное озеро и природный парк Беш-Таш на высоте 3000м.<br />
      • Живописнейший переезд через перевал Тёо-Ашуу и Суусамырскую долину.`,

      `🏹 <strong>Talas Vadisi ve Tarihi «Manas Ordo» Kompleksi:</strong><br /><br />
      Kırgız tarihini ve doğasını keşfedeceğiniz tur: <strong>Talas ve Manas Ordo Seferi</strong> (3 gün, <strong>$290 USD</strong>).<br />
      • Tarihi Manas Kümbeti, destan müzesi ve antik taş heykeller.<br />
      • Beş-Taş Milli Parkı ve 3.000m rakımdaki berrak dağ gölü.<br />
      • Töö-Aşuu geçidi ve Suusamır yaylası manzaraları.`,

      `🏹 <strong>Talas Valley & National "Manas Ordo" Historical Complex:</strong><br /><br />
      Heritage and natural beauty expedition: <strong>Talas & Manas Ordo Tour</strong> (3 days, <strong>$290 USD</strong>).<br />
      • 14th-century Mausoleum of Manas, Epic of Manas museum and ancient stone balbals.<br />
      • Besh-Tash National Natural Park and alpine lakes at 3,000m altitude.<br />
      • Stunning drive across Too-Ashuu Pass and Suusamyr high steppe valley.`,
      'talas'
    );
  }

  // Issyk-Kul
  if (/(иссык|ысык-көл|ысык көл|issyk|ıssık|сказка|барскоон|чолпон-ата|григорьев|семенов)/i.test(q)) {
    return respond(
      `🌊 <strong>Ысык-Көл — Борбордук Азиянын көгүлтүр бермети:</strong><br /><br />
      Дүйнөдөгү эң ири бийик тоолуу көлдөрдүн бири, суусу кристаллдай тунук жана кышында эч качан тоңбойт!<br />
      Биздин 6 күндүк <strong>Issyk-Kul and the Tien Shan mountains</strong> турубузда (<strong>$760 USD</strong>) көлдү тегеренип чыгасыз: Чолпон-Ата пляждары, Григорьев жана Семенов капчыгайлары, кызыл кумдуу «Сказка» каньоны, Барскоон шаркыратмасы жана бүркүт салуу (салбуурун) шоусу камтылган!`,

      `🌊 <strong>Иссык-Куль — жемчужина Центральной Азии:</strong><br /><br />
      Второе по величине высокогорное озеро в мире, вода в котором кристально чистая и никогда не замерзает зимой!<br />
      В нашем флагманском 6-дневном туре <strong>Issyk-Kul and the Tien Shan mountains</strong> (<strong>$760 USD</strong>) вы объедете всё озеро по кругу: посетите песчаные пляжи Чолпон-Аты, реликтовые ущелья Семеновское и Григорьевское, красные лабиринты каньона Сказка, водопады Барскоон и шоу соколиной охоты с беркутом!`,

      `🌊 <strong>Issık-Göl — Orta Asya'nın Turkuaz İncisi:</strong><br /><br />
      Dünyanın ikinci en büyük dağ gölü, suyu berraktır ve kışın asla donmaz!<br />
      6 günlük <strong>Issyk-Kul and the Tien Shan mountains</strong> turumuzda (<strong>$760 USD</strong>) gölün etrafını tam tur gezeceksiniz: Çolpon-Ata plajları, kanyonlar, şelaleler, açık hava termal kaplıcaları ve geleneksel kartal avı gösterisi!`,

      `🌊 <strong>Lake Issyk-Kul — The Pearl of Central Asia:</strong><br /><br />
      The world's second-largest high-altitude lake, famed for crystal-clear saline water that never freezes in winter!<br />
      In our flagship 6-day tour <strong>Issyk-Kul and the Tien Shan mountains</strong> (<strong>$760 USD</strong>), you circle the entire lake: golden beaches of Cholpon-Ata, red sandstone labyrinths of Skazka Canyon, roaring Barskoon waterfalls, and a private golden eagle hunting masterclass!`,
      '38'
    );
  }

  // Yurts & Song-Kul
  if (/(юрт|кочевник|лошад|кон|кумыс|кымыз|сон-кул|соң-көл|yurt|nomad|horse|kımız|çadır|göçebe|боз үй|көчмөн|жылкы|ат минүү|жайлоо)/i.test(q)) {
    return respond(
      `🏕 <strong>Көчмөн маданияты жана Соң-Көл жайлоосу:</strong><br /><br />
      Накта көчмөн жашоосун сезүү үчүн 3016 метр бийиктиктеги <strong>Son-Kul and the life of nomads</strong> туру эң сонун тандоо (4 күн, <strong>$520 USD</strong>)!<br /><br />
      Сизди эмнелер күтөт:<br />
      • Көлдүн жээгиндеги жылуу меши бар салттуу кийиз боз үйлөрдө түнөө.<br />
      • Гүлдөгөн жайлоодо күлүк жылкыларды минип сейилдөө.<br />
      • Жаңы саалган саамал жана табигый кымыз ичүү, улуттук боорсок, бешбармак жеш.<br />
      • Шаардын жарыгы жок түнкү асмандагы миллиондогон жылдыздарды көрүү!`,

      `🐎 <strong>Погружение в культуру кочевников:</strong><br /><br />
      Для этого нет места лучше, чем высокогорное озеро Сон-Куль (3016м) в туре <strong>Son-Kul and the life of nomads</strong> (4 дня, <strong>$520 USD</strong>)!<br /><br />
      Вас ждут:<br />
      • Ночевки в традиционных войлочных юртах с печным отоплением прямо на берегу озера.<br />
      • Конные прогулки по бескрайним альпийским пастбищам джайлоо.<br />
      • Дегустация натурального парного кобыльего молока и свежего кымыза.<br />
      • Звездное небо без светового загрязнения: Млечный путь виден невооруженным глазом!`,

      `⛺ <strong>Gerçek Göçebe Kültürü ve Son-Göl Deneyimi:</strong><br /><br />
      Geleneksel yaşamı deneyimlemek için 3.016 metredeki göl kenarında <strong>Son-Kul & Nomads</strong> turumuz rakipsizdir (4 gün, <strong>$520 USD</strong>)!<br /><br />
      Sizi bekleyenler:<br />
      • Göl kıyısında geleneksel keçe yurtlarda (kıl çadır) konaklama.<br />
      • Uçsuz bucaksız yaylalarda at binme turları.<br />
      • Taze kısrak sütü (saamal) ve kımız tadımı, geleneksel Kırgız lezzetleri.<br />
      • Şehir ışıklarından uzak Samanyolu altında yıldız gözlemi!`,

      `🏕 <strong>Authentic Nomadic Culture & Lake Song-Kul:</strong><br /><br />
      Nothing compares to Lake Song-Kul at 3,016m in our tour <strong>Son-Kul and the life of nomads</strong> (4 days, <strong>$520 USD</strong>)!<br /><br />
      What you will experience:<br />
      • Overnight stays in traditional felt yurts heated with crackling woodstoves right by the alpine shoreline.<br />
      • Guided horseback riding across endless alpine summer pastures (jailoo).<br />
      • Tasting fresh organic mare's milk and kymyz with warm homemade boorsok bread.<br />
      • Pristine dark skies with zero light pollution: the Milky Way stretches clearly above your yurt!`,
      '39'
    );
  }

  // Silk Road & Uzbekistan
  if (/(шелков|узбек|самарканд|бухар|ташкент|мечет|silk road|uzbekistan|ipek yolu|özbekistan|semerkant|buhara|жибек жолу|өзбек|палоо)/i.test(q)) {
    return respond(
      `🕌 <strong>Улуу Жибек Жолу жана байыркы Чыгыш шаарлары:</strong><br /><br />
      Сунушталган мыкты тур: <strong>Oriental Bazaars of Uzbekistan</strong> (4 күн, <strong>$690 USD</strong>).<br />
      Ташкенттен Самаркандга ылдам жүрүүчү заманбап «Афросиаб» поезди менен барасыз. Дүйнөгө белгилүү Регистан аянты, Амир Темурдун мавзолейи, Шахи-Зинда, байыркы медреселер жана Чорсу базарынын жыпар жыттуу татымалдары менен накта самарканд палоосу сизди күтөт!<br /><br />
      ✨ <em>Баасына тарыхый борбордогу 4★ мейманканалар, комфорттуу трансфер жана жергиликтүү гид толук кирет.</em>`,

      `🕌 <strong>Шелковый путь и сокровища древнего Востока:</strong><br /><br />
      Рекомендуем флагманский тур <strong>Oriental bazaars of Uzbekistan</strong> (4 дня, <strong>$690 USD</strong>).<br />
      Маршрут соединяет Ташкент и Самарканд на скоростном комфортабельном поезде «Афросиаб». Вы увидите грандиозную площадь Регистан с лазурными мозаиками, усыпальницу Тамерлана Гур-Эмир, некрополь Шахи-Зинда, а также колоритный базар Чорсу с восточными пряностями и дегустацией настоящего самаркандского плова!<br /><br />
      ✨ <em>Отели 4★ в историческом центре, билеты на поезд и сопровождение гида включены в стоимость.</em>`,

      `🕌 <strong>İpek Yolu Masalı ve Antik Doğu Şehirleri:</strong><br /><br />
      En popüler rotamız: <strong>Oriental Bazaars of Uzbekistan</strong> (4 gün, <strong>$690 USD</strong>).<br />
      Taşkent ve Semerkant arasında konforlu hızlı tren Afrosiyob ile seyahat edeceksiniz. Masmavi çinileriyle Registan Meydanı, Emir Timur Türbesi, Şah-ı Zinde ve meşhur Özbek pilavı eşliğinde tarihi Çorsu Çarşısı sizi bekliyor!<br /><br />
      ✨ <em>Tarihi merkezdeki 4★ oteller, tren biletleri ve rehberlik fiyata dahildir.</em>`,

      `🕌 <strong>The Great Silk Road & Architectural Gems of the Orient:</strong><br /><br />
      Recommended tour: <strong>Oriental Bazaars of Uzbekistan</strong> (4 days, <strong>$690 USD</strong>).<br />
      Travel between Tashkent and Samarkand aboard the high-speed Afrosiyob train. Marvel at turquoise tilework on Registan Square, visit Gur-e-Amir Mausoleum, explore the Shah-i-Zinda necropolis, and savor legendary Uzbek plov at bustling Chorsu Bazaar!<br /><br />
      ✨ <em>Includes 4★ heritage hotels, high-speed train tickets, private transport, and certified local guides.</em>`,
      '51'
    );
  }

  // Kazakhstan & Charyn
  if (/(казахстан|казакстан|чарын|кольсай|каинды|алмат|каньон|kazakhstan|charyn|kolsai|kaindy|almaty|çaryn|kanyon)/i.test(q)) {
    return respond(
      `🦅 <strong>Казакстан: Чарын каньоны жана Кайыңдынын суу астындагы токою:</strong><br /><br />
      Сунушталган мыкты тур: <strong>Kolsai and Kaindy Lakes</strong> (4 күн, <strong>$720 USD</strong>):<br />
      • Кайыңды көлү — бирюза суунун ичинен тикесинен чыгып турган 100 жылдык Тянь-Шань карагайлары.<br />
      • Көлсайдын кооз бийик тоолуу көлдөрү жана кайыкта сүзүү.<br />
      • Улуу Чарын каньоны («Сепилдер өрөөнү») — америкалык Гранд-Каньондон кем калышпаган жаратылыш керемети.<br />
      • Саты айылындагы жайлуу конок үйлөрү жана казактын даамдуу дасторкону.`,

      `🦅 <strong>Казахстан: горы, затонувший лес и марсианские каньоны!</strong><br /><br />
      Лучший выбор — тур <strong>Kolsai and Kaindy Lakes</strong> (4 дня, <strong>$720 USD</strong>):<br />
      • Таинственное озеро Каинды, где из бирюзовой воды поднимаются стволы столетних тянь-шаньских елей.<br />
      • Альпийские озера Кольсай и прогулки на лодках.<br />
      • Грандиозный Чарынский каньон («Долина замков»), не уступающий Гранд-Каньону США.<br />
      • Ночевки в уютных гостевых домах села Саты с домашней казахской кухней.`,

      `🦅 <strong>Kazakistan: Batık Orman ve Büyüleyici Çarın Kanyonu!</strong><br /><br />
      Tavsiye edilen rota: <strong>Kolsai and Kaindy Lakes</strong> (4 gün, <strong>$720 USD</strong>):<br />
      • Kaindy Gölü — turkuaz suyun içinden yükselen 100 yıllık Tanrı Dağları çam ağaçları.<br />
      • Kolsai göllerinde doğa yürüyüşü ve tekne turu.<br />
      • Görkemli Çarın Kanyonu («Kaleler Vadisi»).<br />
      • Satı köyünde sıcak Kazak misafirperverliği ve lezzetli yemekler.`,

      `🦅 <strong>Kazakhstan: Sunken Forest, Alpine Lakes & Martian Canyons:</strong><br /><br />
      Top recommendation: <strong>Kolsai and Kaindy Lakes</strong> (4 days, <strong>$720 USD</strong>):<br />
      • Mysterious Lake Kaindy, where century-old submerged spruce trees rise straight out of turquoise glacial water.<br />
      • Upper & Lower Kolsai lakes with scenic boating.<br />
      • Grand Charyn Canyon ("Valley of Castles"), rivalling the American Grand Canyon.<br />
      • Charming homestays in Saty village with hearty homemade Kazakh dinners.`,
      '44'
    );
  }

  // 2. ADDITIONAL TOURS / CATALOG OVERVIEW ("кошумча турлар", "дагы кандай турлар бар", "какие еще туры", "başka hangi turlar", "what other tours")
  const isAdditionalQuery = /(кошумча|дагы|башка|какие еще|другие|еще туры|more tours|other tours|another|başka|diğer|farklı|ekstra|кандай турлар|какие туры)/i.test(q);
  if (isAdditionalQuery) {
    return respond(
      `✨ <strong>Elaman Travel'дын толук турлар каталогу жана кошумча багыттары:</strong><br /><br />
      Биздин базада Борбордук Азиянын бардык табитине ылайык тутумдашкан 5 негизги багыт бар:<br /><br />
      1. 🏔 <strong>Бийик тоо жана трекинг:</strong> <em>Ala-Kul Trekking</em> ($360 USD, 4 күн), <em>Sary-Chelek Expedition</em> ($1,000 USD, 2-4 күн).<br />
      2. 🏕 <strong>Көчмөн жана этно-турлар:</strong> <em>Son-Kul & Nomads</em> ($520 USD, 4 күн) — боз үйлөр, ат минүү жана жайлоо жашоосу.<br />
      3. 🌊 <strong>Көлдөр жана каньондор:</strong> <em>Issyk-Kul & Tien Shan</em> ($760 USD, 6 күн) — «Сказка» каньоны, Барскоон шаркыратмалары жана бүркүт салуу.<br />
      4. 🕌 <strong>Жибек Жолу жана байыркы шаарлар:</strong> <em>Oriental Bazaars of Uzbekistan</em> ($690 USD, 4 күн) — Ташкент, Самарканд, Бухара.<br />
      5. 🦅 <strong>Экспедициялык маршруттар:</strong> <em>Kolsai & Kaindy Lakes</em> ($720 USD, 4 күн) жана <em>Талас & Манас Ордо</em> ($290 USD, 3 күн).<br /><br />
      💡 <em>Эгер өзүңүзгө гана ылайыктуу жеке программа кааласаңыз, биздин менеджерлер сиз каалаган датага жеке маршрут түзүп беришет!</em>`,

      `✨ <strong>Полный каталог туров и дополнительных направлений Elaman Travel:</strong><br /><br />
      В нашей базе представлены все топовые маршруты по Центральной Азии, разделенные по категориям:<br /><br />
      1. 🏔 <strong>Горы и трекинг:</strong> <em>Ala-Kul Trekking</em> ($360 USD, 4 дн.), <em>Sary-Chelek Expedition</em> ($1,000 USD, 2-4 дн.).<br />
      2. 🏕 <strong>Кочевники и этно-программы:</strong> <em>Son-Kul & Nomads</em> ($520 USD, 4 дн.) — ночевки в юртах, лошади и звездное небо.<br />
      3. 🌊 <strong>Озера и каньоны:</strong> <em>Issyk-Kul & Tien Shan</em> ($760 USD, 6 дн.) — каньон Сказка, водопады Барскоон и охота с беркутом.<br />
      4. 🕌 <strong>Шелковый путь:</strong> <em>Oriental Bazaars of Uzbekistan</em> ($690 USD, 4 дн.) — скоростной поезд «Афросиаб», Самарканд и Бухара.<br />
      5. 🦅 <strong>Экспедиции:</strong> <em>Kolsai & Kaindy Lakes</em> ($720 USD, 4 дн.) и <em>Талас & Манас Ордо</em> ($290 USD, 3 дн.).<br /><br />
      💡 <em>Мы также составляем любые индивидуальные авторские туры под ваши даты и пожелания!</em>`,

      `✨ <strong>Elaman Travel'ın Tam Tur Kataloğu ve Ek Rotaları:</strong><br /><br />
      Veritabanımızda Orta Asya'nın en popüler 5 ana kategorisinde zengin turlar bulunmaktadır:<br /><br />
      1. 🏔 <strong>Dağ ve Trekking:</strong> <em>Ala-Kul Trekking</em> ($360 USD, 4 gün), <em>Sary-Chelek Expedition</em> ($1,000 USD, 2-4 gün).<br />
      2. 🏕 <strong>Göçebe Kültürü:</strong> <em>Son-Kul & Nomads</em> ($520 USD, 4 gün) — geleneksel yurt konaklaması ve at turları.<br />
      3. 🌊 <strong>Göl ve Kanyonlar:</strong> <em>Issyk-Kul & Tien Shan</em> ($760 USD, 6 gün) — Skazka Kanyonu, Barskoon şelaleleri ve kartal avı gösterisi.<br />
      4. 🕌 <strong>İpek Yolu Antik Kentleri:</strong> <em>Oriental Bazaars of Uzbekistan</em> ($690 USD, 4 gün) — Semerkant ve Buhara.<br />
      5. 🦅 <strong>Doğa ve Keşif:</strong> <em>Kolsai & Kaindy Lakes</em> ($720 USD, 4 gün) ve <em>Talas & Manas Ordo</em> ($290 USD, 3 gün).<br /><br />
      💡 <em>Dilediğiniz tarihler için size özel butik rota da tasarlayabiliriz!</em>`,

      `✨ <strong>Complete Catalog of Tours & Additional Routes by Elaman Travel:</strong><br /><br />
      Our database covers the finest destinations across Central Asia categorized by travel style:<br /><br />
      1. 🏔 <strong>Alpine Trekking:</strong> <em>Ala-Kul Trekking</em> ($360 USD, 4 days), <em>Sary-Chelek Biosphere</em> ($1,000 USD, 2-4 days).<br />
      2. 🏕 <strong>Nomadic Immersion:</strong> <em>Son-Kul & Nomads</em> ($520 USD, 4 days) — genuine yurt stays, horse riding & jailoo pastures.<br />
      3. 🌊 <strong>Lakes & Canyons:</strong> <em>Issyk-Kul & Tien Shan</em> ($760 USD, 6 days) — Skazka Canyon, Barskoon waterfalls & golden eagle show.<br />
      4. 🕌 <strong>Silk Road Heritage:</strong> <em>Oriental Bazaars of Uzbekistan</em> ($690 USD, 4 days) — bullet train Afrosiyob, Samarkand & Bukhara.<br />
      5. 🦅 <strong>Expeditions:</strong> <em>Kolsai & Kaindy Lakes</em> ($720 USD, 4 days) and <em>Talas & Manas Ordo</em> ($290 USD, 3 days).<br /><br />
      💡 <em>We also organize 100% bespoke private expeditions tailored to your dates and party size!</em>`,
      '37'
    );
  }

  // 3. PACKING CHECKLIST / GEAR / WHAT TO BRING
  const isPackingQuery = /(взят|вещи|снаряжен|одежд|чемодан|рюкзак|экипировк|pack|bring|gear|ne al|kıyafet|eşya|эмне ал|кийим|өтүк|даярдык|буюм)/i.test(q);
  if (isPackingQuery) {
    return respond(
      `🎒 <strong>Сапарга жана тоолорго сөзсүз алуу керек болгон буюмдар тизмеси:</strong><br /><br />
      1. <strong>Бут кийим:</strong> Сыналган, тайгаланбаган ыңгайлуу трекинг кроссовкасы же тоо өтүгү.<br />
      2. <strong>Катмарлуу кийимдер:</strong> Тоолордо аба ырайы бат өзгөрөт. Термобельё, флис жемпир жана шамалдан, жамгырдан коргоочу куртка (мембрана/дождевик).<br />
      3. <strong>Күндөн коргонуу:</strong> UV400 көз айнек, SPF 50+ күндөн коргоочу крем жана баш кийим (кепка же панама).<br />
      4. <strong>Техника жана байланыш:</strong> 10 000+ мАч пауэрбанк (боз үйлөрдө розеткалар чектүү), камера жана кошумча эс тутум картасы.<br />
      5. <strong>Аптечка жана накталай акча:</strong> Жеке дары-дармектер, лейкопластырь, суусундуктар жана жергиликтүү сувенирлер үчүн накталай сом/сум.`,

      `🎒 <strong>Чек-лист: Что обязательно взять с собой в поездку в Центральную Азию:</strong><br /><br />
      1. <strong>Обувь:</strong> Удобные разношенные трекинговые кроссовки или ботинки с нескользящим протектором.<br />
      2. <strong>Одежда слоями:</strong> В горах погода переменчива. Возьмите термобельё, флисовую кофту и ветрозащитную мембранную куртку (windstopper/дождевик).<br />
      3. <strong>Защита от солнца:</strong> Очки с защитой UV400, крем SPF 50+ и головной убор (панама/кепка) — на высоте солнце очень активное.<br />
      4. <strong>Гаджеты & Связь:</strong> Powerbank от 10 000 mAh (в юртах ограниченное количество розеток), запасные карты памяти.<br />
      5. <strong>Аптечка & Наличные:</strong> Индивидуальные медикаменты, пластырь, наличные сомы/сумы на сувениры и чаевые.`,

      `🎒 <strong>Kontrol Listesi: Orta Asya Seyahatine Çıkarken Yanınıza Almanız Gerekenler:</strong><br /><br />
      1. <strong>Ayakkabı:</strong> Rahat, daha önce denenmiş kaymaz tabanlı yürüyüş/trekking ayakkabısı.<br />
      2. <strong>Katmanlı Giysiler:</strong> Dağlarda hava hızlı değişir. Termal içlik, polar hırka ve rüzgar/yağmur geçirmez koruyucu ceket.<br />
      3. <strong>Güneş Koruması:</strong> UV400 güneş gözlüğü, yüksek faktörlü SPF 50+ güneş kremi ve şapka.<br />
      4. <strong>Elektronik:</strong> En az 10.000 mAh Powerbank (yurt kamplarında priz sayısı sınırlıdır), yedek hafıza kartı.<br />
      5. <strong>İlk Yardım & Nakit:</strong> Kişisel ilaçlar, yara bandı, yerel el sanatları ve bahşişler için nakit para.`,

      `🎒 <strong>Packing Checklist: Essential Gear for Central Asia Expeditions:</strong><br /><br />
      1. <strong>Footwear:</strong> Broken-in trekking boots or sturdy trail shoes with aggressive grip.<br />
      2. <strong>Layered Clothing:</strong> Mountain weather shifts quickly. Bring thermal base layers, fleece jacket, and waterproof/windproof shell jacket.<br />
      3. <strong>Sun Protection:</strong> UV400 sunglasses, SPF 50+ sunscreen, and a wide-brimmed sun hat (high altitude UV is strong).<br />
      4. <strong>Gadgets & Power:</strong> 10,000+ mAh power bank (yurt camps have limited electrical outlets), spare camera batteries.<br />
      5. <strong>First-aid & Cash:</strong> Personal prescription medications, blister patches, and local cash (KGS/UZS) for artisan souvenirs and tips.`,
      '57'
    );
  }

  // 4. BUDGET UNDER $600 USD / LOW COST
  const isBudgetQuery = /(600|500|бюджет|дешев|недорог|цена|стоимост|скидк|budget|cheap|price|under|fiyat|bütçe|ucuz|арзан|жеткиликтүү|баасы|акча|чыгым)/i.test(q);
  if (isBudgetQuery) {
    return respond(
      `💰 <strong>$600 USD чейинки эң мыкты жана жеткиликтүү 5 тур:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Trekking</strong> — болгону <strong>$360 USD</strong> (4 күн, тоолор, чатырлар, ысык булактар).<br />
      2. <strong>Son-Kul and the life of nomads</strong> — <strong>$520 USD</strong> (4 күн, боз үйлөр, ат минүү, көл).<br />
      3. <strong>Astana for the weekend</strong> — <strong>$540 USD</strong> (3 күн, футуристтик борбор калаа).<br />
      4. <strong>Classic Samarkand</strong> — <strong>$560 USD</strong> (3 күн, Өзбекстандын бермети).<br />
      5. <strong>Almaty & Charyn Canyon</strong> — <strong>$590 USD</strong> (3 күн, тоолор жана каньондор).<br /><br />
      🔥 <em>Пайдалуу кеңеш: 4+ кишиден турган топ менен саякатка чыксаңыз, адам башына 25% кошумча арзандатуу бар!</em>`,

      `💰 <strong>Отличный выбор! До $600 USD у нас доступно сразу 5 потрясающих туров:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Trekking</strong> — всего <strong>$360 USD</strong> (4 дня, горы, палатки, горячие источники).<br />
      2. <strong>Son-Kul and the life of nomads</strong> — <strong>$520 USD</strong> (4 дня, юрты, лошади, озеро).<br />
      3. <strong>Astana for the weekend</strong> — <strong>$540 USD</strong> (3 дня, современная столица).<br />
      4. <strong>Classic Samarkand</strong> — <strong>$560 USD</strong> (3 дня, жемчужина Шелкового пути).<br />
      5. <strong>Almaty & Charyn Canyon</strong> — <strong>$590 USD</strong> (3 дня, каньоны и горы).<br /><br />
      🔥 <em>Совет: Для групп от 4 человек действует скидка 25% на каждого участника!</em>`,

      `💰 <strong>Harika bir bütçe! $600 USD altındaki 5 popüler turumuz:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Trekking</strong> — sadece <strong>$360 USD</strong> (4 gün, buzul gölü, kaplıcalar).<br />
      2. <strong>Son-Kul & Nomads</strong> — <strong>$520 USD</strong> (4 gün, yurt konaklaması, at turları).<br />
      3. <strong>Astana Weekend</strong> — <strong>$540 USD</strong> (3 gün, fütüristik başkent).<br />
      4. <strong>Classic Samarkand</strong> — <strong>$560 USD</strong> (3 gün, İpek Yolu incisi).<br />
      5. <strong>Almaty & Charyn Canyon</strong> — <strong>$590 USD</strong> (3 gün, kanyonlar ve doğa).<br /><br />
      🔥 <em>İpucu: 4 kişi ve üzeri gruplarda kişi başı %25 indirim uygulanır!</em>`,

      `💰 <strong>Great budget choice! Here are our 5 top tours under $600 USD:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Trekking</strong> — only <strong>$360 USD</strong> (4 days, glaciers, hot springs).<br />
      2. <strong>Son-Kul & Life of Nomads</strong> — <strong>$520 USD</strong> (4 days, yurt stays, horse riding).<br />
      3. <strong>Astana Weekend Escape</strong> — <strong>$540 USD</strong> (3 days, modern architecture).<br />
      4. <strong>Classic Samarkand</strong> — <strong>$560 USD</strong> (3 days, ancient Silk Road marvels).<br />
      5. <strong>Almaty & Charyn Canyon</strong> — <strong>$590 USD</strong> (3 days, scenic canyons & alpine meadows).<br /><br />
      🔥 <em>Tip: Groups of 4+ save 25% per person across all private departures!</em>`,
      '39'
    );
  }

  // 5. SEASON & WEATHER
  const isSeasonQuery = /(сезон|погод|когда лучше|время года|лет|осен|весн|климат|weather|season|best time|climate|mevsim|hava|ne zaman|мезгил|аба ырайы|качан)/i.test(q);
  if (isSeasonQuery) {
    return respond(
      `☀️ <strong>Борбордук Азияга саякаттоо үчүн эң ыңгайлуу убакыт:</strong><br /><br />
      • <strong>Ысык-Көл жана Соң-Көл (Кыргызстан):</strong> <strong>Июндан сентябрга чейин</strong>. Июль-августта Ысык-Көлдүн суусу +21...+23°C жылыйт, Соң-Көлдө жайлоо көркүнө чыгып, боз үйлөр жана ашуулар толук ачылат.<br />
      • <strong>Жибек Жолу (Өзбекстан):</strong> Эң сонун айлар — <strong>апрель–май</strong> жана <strong>сентябрь–ноябрь</strong>. Жайкы аптап жок, +23...+26°C жумшак аба ырайы жана бышкан таттуу коон-дарбыздар мезгили.<br />
      • <strong>Чарын каньоны жана Казакстан:</strong> <strong>Майдан октябрга чейин</strong>. Күзүндө Чарын каньоны алтын сымал өзгөчө түскө бөлөнөт.<br />
      • <strong>Кышкы мезгил:</strong> Каракол лыжа базасы декабрдан мартка чейин сонун кар каптоосу менен иштейт.`,

      `☀️ <strong>Лучшее время для путешествий по Центральной Азии:</strong><br /><br />
      • <strong>Иссык-Куль и Сон-Куль (Кыргызстан):</strong> С <strong>июня по сентябрь</strong>. В июле-августе вода в озере прогревается до +21...+23°C, цветут альпийские луга джайлоо, открыты все высокогорные перевалы и юрточные лагеря.<br />
      • <strong>Шелковый путь (Узбекистан):</strong> Идеальны <strong>апрель–май</strong> и <strong>сентябрь–ноябрь</strong>. Летом бывает жарко (+40°C), а осенью держится комфортная мягкая погода (+23...+26°C) и сезон фруктов.<br />
      • <strong>Каньоны и озера Казахстана:</strong> С <strong>мая по октябрь</strong>. В октябре Чарын окрашивается в невероятные золотые оттенки.<br />
      • <strong>Зимний сезон:</strong> Горнолыжный курорт Каракол открыт с декабря по март.`,

      `☀️ <strong>Orta Asya Bölgeleri İçin En Uygun Seyahat Mevsimleri:</strong><br /><br />
      • <strong>Issık-Göl ve Son-Göl (Kırgızistan):</strong> <strong>Haziran - Eylül</strong> arası. Temmuz-Ağustos aylarında göl suyu +22°C'ye ulaşır, yaylalarda yurt kampları açıktır.<br />
      • <strong>İpek Yolu (Özbekistan):</strong> <strong>Nisan-Mayıs</strong> ve <strong>Eylül-Kasım</strong> dönemleri. Yaz sıcağı olmadan ılık ve keyifli bir gezi sunar.<br />
      • <strong>Kazakistan Kanyonları:</strong> <strong>Mayıs - Ekim</strong> arası. Sonbaharda kanyonlar altın sarısı renklere bürünür.<br />
      • <strong>Kış Turizmi:</strong> Karakol kayak merkezi Aralık-Mart arası mükemmel kar kalitesi sunar.`,

      `☀️ <strong>Best Travel Seasons by Region across Central Asia:</strong><br /><br />
      • <strong>Issyk-Kul & Song-Kul (Kyrgyzstan):</strong> <strong>June through September</strong>. In July–August the lake warms to +21...+23°C, alpine passes are open, and authentic yurt camps welcome guests.<br />
      • <strong>Silk Road (Uzbekistan):</strong> Best in <strong>April–May</strong> and <strong>September–November</strong>, avoiding high summer heat and offering comfortable +24°C sightseeing weather.<br />
      • <strong>Canyons & Lakes of Kazakhstan:</strong> <strong>May through October</strong>. Autumn brings golden foliage across Kolsai and Charyn.<br />
      • <strong>Winter Sports:</strong> Karakol ski resort operates with powder snow from December to March.`,
      '38'
    );
  }

  // 6. MOUNTAINS / TREKKING / PEAKS (General)
  const isMountainQuery = /(гор[ыаеу]|горах|горам|горный|вершин[аы]|пик|трек|трекинг|поход|хайкинг|ala-kul|mountain|mountains|trek|trekking|hike|hiking|dağ|yürüyüş|тоо|тоолор|чоку|ашуу|жөө жүрүш)/i.test(q);
  if (isMountainQuery) {
    return respond(
      `🏔 <strong>Тоо жана жаратылышты сүйүүчүлөр үчүн эки мыкты маршрут:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Lake Trekking</strong> (4 күн, болгону <strong>$360 USD</strong>) — 3560м бийиктиктеги көгүлтүр көл, 3914м бийик ашуу, беш миңдик карлуу чокулар жана Алтын-Арашандагы дарылуу ысык булактар.<br />
      2. <strong>Сары-Челек биосфералык коругу</strong> (2 күн, <strong>$1,000 USD</strong> же чакан топто $750) — ЮНЕСКОнун коругундагы 7 кереметтүү көл жана кайык сейили.<br /><br />
      💡 <em>Кеңеш: Ала-Көл трекингине тоо өтүгү жана трекинг таякчалары менен чыгуу сунушталат!</em>`,

      `🏔 <strong>Для любителей гор у нас есть два непревзойденных фаворита:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Lake Trekking</strong> (4 дня, всего <strong>$360 USD</strong>) — подъем к бирюзовому ледниковому озеру Ала-Куль (3560м), перевал 3914м с панорамой пятитысячников и горячие радоновые источники Алтын-Арашан.<br />
      2. <strong>Тур по Сары-Челек</strong> (2 дня, <strong>$1,000 USD</strong>) — нетронутый биосферный заповедник ЮНЕСКО с семью реликтовыми озерами и прогулкой на катере.<br /><br />
      💡 <em>Для трекинга на Ала-Куль обязательно рекомендуем трекинговые ботинки с поддержкой голеностопа!</em>`,

      `🏔 <strong>Dağ ve Doğa Tutkunları İçin İki Eşsiz Rota:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Lake Trekking</strong> (4 gün, sadece <strong>$360 USD</strong>) — 3560 metredeki turkuaz buzul gölü, 3914m geçit ve Altyn-Arashan kaplıcaları.<br />
      2. <strong>Sary-Chelek Biyosfer Seferi</strong> (2 gün, <strong>$1,000 USD</strong>) — UNESCO korumasındaki 7 bakir dağ gölü ve tekne turu.<br /><br />
      💡 <em>Ala-Kul yürüyüşü için bileği saran trekking botları önerilir!</em>`,

      `🏔 <strong>For mountain lovers and trekking enthusiasts:</strong><br /><br />
      1. <strong>Ala-Kul Alpine Lake Trekking</strong> (4 days, only <strong>$360 USD</strong>) — ascent to turquoise glacial Lake Ala-Kul at 3,560m, cross the 3,914m pass, and relax in natural radon hot springs in Altyn-Arashan.<br />
      2. <strong>Sary-Chelek Biosphere Reserve</strong> (2 days, <strong>$1,000 USD</strong>) — UNESCO world biosphere with 7 pristine mountain lakes surrounded by ancient walnut forests.<br /><br />
      💡 <em>Sturdy trekking boots with ankle support and trekking poles are highly recommended for Ala-Kul!</em>`,
      'ala-kul'
    );
  }

  // 7. COUPLES & ROMANTIC TOURS
  const isCoupleQuery = /(пар|вдвоем|романти|медовый месяц|couple|romantic|honeymoon|çift|iki kişi|түгөй|эки адам|жубайлар|романтика)/i.test(q);
  if (isCoupleQuery) {
    return respond(
      `💑 <strong>Эки адам үчүн романтикалык саякат:</strong><br /><br />
      • <strong>Самарканд жана Бухара Экспресс</strong> (5 күн, <strong>$840 USD</strong>) — «Миң бир түн» жомогундай чыгыш романтикасы, кооз бутик-отелдер жана Регистандагы күндүн батышы.<br />
      • <strong>Ысык-Көл тегерегинде тур</strong> (6 күн, <strong>$760 USD</strong>) — ачык асман алдындагы дарылуу ысык булактар, обочолонгон тынч пляждар жана бийик тоо чокулары.`,

      `💑 <strong>Идеальные маршруты для путешествия вдвоем:</strong><br /><br />
      • <strong>Самарканд и Бухара Экспресс</strong> (5 дней, <strong>$840 USD</strong>) — восточная романтика «Тысячи и одной ночи», уютные бутик-отели во двориках медресе и закаты на площади Регистан.<br />
      • <strong>Круговой тур по Иссык-Кулю</strong> (6 дней, <strong>$760 USD</strong>) — термальные минеральные бассейны под открытым небом, уединенные пляжи и закаты над горными пиками.`,

      `💑 <strong>Çiftler İçin Romantik ve Özel Rotalar:</strong><br /><br />
      • <strong>Semerkant ve Buhara Ekspresi</strong> (5 gün, <strong>$840 USD</strong>) — Binbir Gece Masalları romantizmi, avlulu butik oteller ve Registan gün batımları.<br />
      • <strong>Issık-Göl Tam Tur</strong> (6 gün, <strong>$760 USD</strong>) — açık hava termal kaplıcaları, sakin kumsallar ve Tanrı Dağları manzarası.`,

      `💑 <strong>Romantic Getaways for Couples & Honeymooners:</strong><br /><br />
      • <strong>Samarkand & Bukhara Express</strong> (5 days, <strong>$840 USD</strong>) — Arabian Nights charm, private courtyard boutique hotels, and sunset vistas over Registan.<br />
      • <strong>Issyk-Kul Panoramic Loop</strong> (6 days, <strong>$760 USD</strong>) — open-air mineral thermal hot springs, secluded beaches, and majestic mountain peaks.`,
      '50'
    );
  }

  // 8. FAMILIES WITH KIDS
  const isFamilyQuery = /(семь|дет|ребенок|семейн|family|kids|children|aile|çocuk|үй-бүлө|балдар|бала менен)/i.test(q);
  if (isFamilyQuery) {
    return respond(
      `👨‍👩‍👧‍👦 <strong>Балдар менен үй-бүлөлүк эс алуу:</strong><br /><br />
      Ыңгайлуу транспорт жана жеңил темптеги маршруттар:<br />
      • <strong>Алматы жана Чарын каньоны</strong> (3 күн, <strong>$590 USD</strong>) — Медеу жана Шымбулак тоо курортуна асма жол (канатная дорога) менен чыгуу, каньондо коопсуз жеңил басуу.<br />
      • <strong>Ысык-Көл жана Теңир-Тоо</strong> (6 күн, <strong>$760 USD</strong>) — жылуу көлгө сууга түшүү, табият кучагында эс алуу, таза балдын даамын татуу жана балдарды суктандырган бүркүт шоусу!`,

      `👨‍👩‍👧‍👦 <strong>Для семейного отдыха с детьми мы рекомендуем туры с мягким темпом:</strong><br /><br />
      • <strong>Almaty and Charyn Canyon</strong> (3 дня, <strong>$590 USD</strong>) — комфортный трансфер, канатная дорога на высокогорный курорт Медеу/Шымбулак и легкие прогулки по каньону.<br />
      • <strong>Issyk-Kul and the Tien Shan mountains</strong> (6 дней, <strong>$760 USD</strong>) — купание в теплом озере, контакт с природой, дегустация меда и шоу охотничьих беркутов, от которого дети в полном восторге!`,

      `👨‍👩‍👧‍👦 <strong>Çocuklu Aileler İçin Rahat ve Güvenli Rotalar:</strong><br /><br />
      • <strong>Almatı ve Çarın Kanyonu</strong> (3 gün, <strong>$590 USD</strong>) — konforlu ulaşım, Medeu & Şımbulak teleferik turu ve kanyon gezisi.<br />
      • <strong>Issık-Göl ve Tanrı Dağları</strong> (6 gün, <strong>$760 USD</strong>) — gölde yüzme, doğayla iç içe dinlenme ve çocukların çok sevdiği geleneksel kartal gösterisi!`,

      `👨‍👩‍👧‍👦 <strong>Family-Friendly Itineraries with Kids:</strong><br /><br />
      • <strong>Almaty & Charyn Canyon</strong> (3 days, <strong>$590 USD</strong>) — gentle pacing, cable car ride to Medeu/Shymbulak ski resort, and safe scenic canyon strolls.<br />
      • <strong>Issyk-Kul & Tien Shan Mountains</strong> (6 days, <strong>$760 USD</strong>) — warm lake swimming, honey tastings, petroglyph open-air museum, and live golden eagle shows!`,
      '43'
    );
  }

  // 9. BOOKING & VISA & PAYMENT
  const isBookingQuery = /(брон|оплат|депозит|виз|договор|book|pay|visa|deposit|rezervasyon|ödeme|брондоо|төлөм|орун ээлөө)/i.test(q);
  if (isBookingQuery) {
    return respond(
      `📋 <strong>Турду брондоо тартиби жана кирүү шарттары:</strong><br /><br />
      • <strong>Брондоо:</strong> Топтон өз ордуңузду бекитүү үчүн 30% депозит төлөнөт. Калган сумманы сапарга келген күнү накталай же карта менен төлөйсүз.<br />
      • <strong>Виза:</strong> КМШ өлкөлөрүнүн (Орусия, Казакстан ж.б.), Европа Биримдигинин, АКШнын, Түркиянын жана 60+ өлкөнүн жарандары үчүн Кыргызстанга, Казакстанга жана Өзбекстанга кирүү <strong>визасыз</strong>!<br />
      • <strong>Кепилдик:</strong> 100% расмий келишим түзүлөт. Төмөнкү WhatsApp баскычын басып биздин менеджер менен заматта байланышып, күндөрдү тактап алсаңыз болот.`,

      `📋 <strong>Как забронировать тур и условия въезда:</strong><br /><br />
      • <strong>Бронирование:</strong> Для фиксации места в группе вносится депозит 30%. Остаток оплачивается в первый день тура.<br />
      • <strong>Визы:</strong> Для граждан стран СНГ (Россия, Казахстан, Беларусь и др.), стран Евросоюза, США, Турции и более 60 стран въезд в Кыргызстан, Узбекистан и Казахстан <strong>безвизовый</strong>!<br />
      • <strong>Поддержка:</strong> Нажмите кнопку ниже или напишите нам в WhatsApp — мы вышлем официальный договор и подтвердим даты мгновенно.`,

      `📋 <strong>Rezervasyon Süreci ve Vize Koşulları:</strong><br /><br />
      • <strong>Rezervasyon:</strong> Yerinizi kesinleştirmek için %30 ön ödeme (depozito) yeterlidir. Kalan tutar tur başlangıcında ödenir.<br />
      • <strong>Vize:</strong> Türkiye Cumhuriyeti, AB ülkeleri, ABD ve 60'tan fazla ülke vatandaşları için Kırgızistan, Kazakistan ve Özbekistan'a giriş <strong>vizesizdir</strong>!<br />
      • <strong>İletişim:</strong> Aşağıdaki WhatsApp butonuna tıklayarak tur danışmanımızla anında iletişime geçebilirsiniz.`,

      `📋 <strong>Booking Process & Visa Information:</strong><br /><br />
      • <strong>Booking:</strong> A 30% deposit secures your guaranteed seats. The remaining balance is payable upon arrival on Day 1.<br />
      • <strong>Visas:</strong> Citizens of the EU, USA, UK, Canada, Australia, Turkey, and 60+ countries enjoy <strong>visa-free entry</strong> to Kyrgyzstan, Kazakhstan, and Uzbekistan!<br />
      • <strong>Confirmation:</strong> We provide an official contract and itinerary confirmation. Click the WhatsApp button below for instant assistance from our team!`,
      '57'
    );
  }

  // 10. GREETINGS
  const isGreetingQuery = /(привет|здравствуй|салам|саламат|кандай|добрый день|hello|hi|hey|merhaba|selam|günaydın)/i.test(q);
  if (isGreetingQuery) {
    return respond(
      `👋 <strong>Саламатсызбы! Elaman Travel саякат агенттигине кош келиңиз!</strong><br /><br />
      Мен сиздин жеке ИИ саякат консьержиңизмин. Борбордук Азия (Кыргызстан, Өзбекстан, Казакстан) боюнча каалаган сурооңузга жооп берүүгө даярмын:<br /><br />
      • 🏔 Бийик тоо трекингдери жана Сары-Челек, Ала-Көл көлдөрү<br />
      • 🕌 Улуу Жибек Жолу жана Самарканд, Бухара тарыхы<br />
      • 🏕 Соң-Көл жайлоосундагы боз үйлөр жана ат минүү<br />
      • 🎒 Сапарга керектүү кийим-кече жана даярдык кеңештери<br />
      • 💰 Сиздин бюджетиңизге ылайык кошумча турлар<br /><br />
      Жогорудагы баскычтардын бирин басыңыз же өз сурооңузду жазыңыз!`,

      `👋 <strong>Здравствуйте! Рад приветствовать вас в Elaman Travel!</strong><br /><br />
      Я ваш персональный ИИ-консьерж по путешествиям. Я знаю всё о маршрутах по Кыргызстану, Узбекистану и Казахстану:<br /><br />
      • 🏔 Горные треки, перевалы Тянь-Шаня и озера Ала-Куль, Сары-Челек<br />
      • 🕌 Шелковый путь: Самарканд, Бухара, Ташкент на поездах «Афросиаб»<br />
      • 🏕 Ночевки в юртах на озере Сон-Куль и конные туры<br />
      • 🎒 Чек-листы вещей и советы по подготовке<br />
      • 💰 Подбор дополнительных туров под ваши даты и бюджет<br /><br />
      Нажмите любую подсказку выше или задайте свой вопрос!`,

      `👋 <strong>Merhaba! Elaman Travel'a Hoş Geldiniz!</strong><br /><br />
      Ben kişisel yapay zeka seyahat danışmanınızım. Kırgızistan, Özbekistan ve Kazakistan rotalarında size yardımcı olmaktan mutluluk duyarım:<br /><br />
      • 🏔 Tanrı Dağları yürüyüşleri, Ala-Kul ve Sarı-Çelek gölleri<br />
      • 🕌 İpek Yolu masalı: Semerkant ve Buhara hızlı tren turları<br />
      • 🏕 Son-Göl yaylasında geleneksel yurt konaklaması<br />
      • 🎒 Seyahat hazırlığı ve bavul kontrol listeleri<br />
      • 💰 Bütçenize uygun ek tur önerileri<br /><br />
      Yukarıdaki hazır butonlara tıklayabilir veya sorunuzu yazabilirsiniz!`,

      `👋 <strong>Hello! Welcome to Elaman Travel!</strong><br /><br />
      I am your personal AI Travel Concierge for Central Asia. I can help you plan your journey across Kyrgyzstan, Uzbekistan, and Kazakhstan:<br /><br />
      • 🏔 Alpine treks to Ala-Kul, Sary-Chelek, and Tien Shan passes<br />
      • 🕌 Silk Road heritage journeys across Samarkand, Bukhara & Tashkent<br />
      • 🏕 Traditional yurt stays at Lake Song-Kul and horseback adventures<br />
      • 🎒 Packing guides, seasonal weather, and travel tips<br />
      • 💰 Recommendations matched to your budget and travel dates<br /><br />
      Click any quick chip above or type your question below!`,
      '37'
    );
  }

  // 11. GENERAL FALLBACK (Overview with Top Bestseller)
  return respond(
    `✨ <strong>Рахмат! Борбордук Азия — кайталангыс кооз табияты жана бай тарыхы бар аймак:</strong><br /><br />
    • <strong>Кыргызстан:</strong> Заповедные көлдөр (Сары-Челек, Соң-Көл, Ысык-Көл, Ала-Көл), жайлоо, боз үйлөр жана бийик тоолуу ашуулар.<br />
    • <strong>Өзбекстан:</strong> Улуу Жибек Жолунун борбору, Самарканд жана Бухаранын лазурь куполдору, «Афросиаб» поездары.<br />
    • <strong>Казакстан:</strong> Чарын каньоны, Көлсай жана Кайыңдынын кереметтүү көлдөрү.<br /><br />
    Аймак менен биринчи таанышуу үчүн эң популярдуу жана толук маршрутубуз:`,

    `✨ <strong>Спасибо за вопрос! Центральная Азия богата уникальными направлениями:</strong><br /><br />
    • <strong>Кыргызстан:</strong> Заповедные озера Сары-Челек и Сон-Куль, трекинг на Ала-Куль, теплое озеро Иссык-Куль и юрточные лагеря.<br />
    • <strong>Узбекистан:</strong> Древние памятники Шелкового пути в Самарканде и Бухаре, поезда «Афросиаб» и восточные базары.<br />
    • <strong>Казахстан:</strong> Затонувший лес Каинды, озера Кольсай и грандиозный Чарынский каньон.<br /><br />
    Вот наш самый популярный и всеобъемлющий тур для первого знакомства с регионом:`,

    `✨ <strong>Teşekkürler! Orta Asya benzersiz rotalarıyla sizleri bekliyor:</strong><br /><br />
    • <strong>Kırgızistan:</strong> Sarı-Çelek ve Son-Göl, Ala-Kul buzul gölü, Issık-Göl ve otantik yurt kampları.<br />
    • <strong>Özbekistan:</strong> İpek Yolu antik kentleri Semerkant, Buhara ve hızlı tren Afrosiyob.<br />
    • <strong>Kazakistan:</strong> Batık orman Kaindy, Kolsai gölleri ve Çarın kanyonu.<br /><br />
    Bölgeyi keşfetmek için en kapsamlı ve sevilen amiral gemisi turumuz:`,

    `✨ <strong>Thank you for your question! Central Asia offers breathtaking adventures:</strong><br /><br />
    • <strong>Kyrgyzstan:</strong> Alpine gems of Sary-Chelek, Song-Kul, Ala-Kul, warm Lake Issyk-Kul, and nomadic yurt camps.<br />
    • <strong>Uzbekistan:</strong> Ancient Silk Road architectural wonders in Samarkand, Bukhara, and high-speed Afrosiyob trains.<br />
    • <strong>Kazakhstan:</strong> Sunken forest of Lake Kaindy, Kolsai lakes, and majestic Charyn Canyon.<br /><br />
    Here is our most popular flagship journey for a first-time exploration:`,
    '37'
  );
}

function escapeHtml(text) {

  const div = document.createElement('div');

  div.textContent = text;

  return div.innerHTML;

}





/* ────────────────────────────────────────────────────────────

   6. GUIDED TOUR MATCHER (4-Step Wizard)

──────────────────────────────────────────────────────────── */

const quizAnswers = {};



function quizPick(step, answer) {

  quizAnswers[`step${step}`] = answer;



  const currentPanel = document.getElementById(`quizPanel${step}`);

  if (currentPanel) currentPanel.classList.remove('active');



  const nextStep = step + 1;

  const nextPanel = document.getElementById(`quizPanel${nextStep}`);

  const bar = document.getElementById('quizBar');

  const label = document.getElementById('quizStepLabel');



  if (nextPanel) {

    nextPanel.classList.add('active');

    if (bar) bar.style.width = `${nextStep * 25}%`;

    if (label) label.textContent = `Step ${nextStep} of 4`;

  } else {

    // Show match results!

    if (bar) bar.style.width = '100%';

    if (label) label.textContent = '✨ 100% Match Ready!';

    displayQuizMatch();

  }

}



function displayQuizMatch() {

  const resultView = document.getElementById('quizResultView');

  const matchedContainer = document.getElementById('quizMatchedCard');

  if (!resultView || !matchedContainer) return;



  // Smart decision tree based on answers

  let matchKey = '38'; // Default Issyk-Kul



  const style = quizAnswers.step2 || 'nature';

  const duration = quizAnswers.step3 || 'medium';

  const budget = quizAnswers.step4 || 'standard';



  if (style === 'culture') {

    matchKey = budget === 'premium' ? '50' : '51';

  } else if (style === 'trekking') {

    matchKey = 'ala-kul';

  } else if (style === 'beach') {

    matchKey = '38';

  } else if (style === 'nature') {

    if (duration === 'short') {

      matchKey = '43'; // Almaty & Charyn

    } else if (budget === 'premium') {

      matchKey = '57'; // Sary-Chelek VIP

    } else {

      matchKey = '39'; // Son-Kul nomads

    }

  }



  const tour = toursDatabase[matchKey] || toursDatabase['38'];

  window.matchedQuizKey = matchKey;



  const targetTourId = tour.tourId || matchKey;



  matchedContainer.innerHTML = `

    <div style="display:flex; gap:18px; align-items:center; flex-wrap:wrap;">

      <img src="${tour.image}" alt="${tour.title}" style="width:130px; height:95px; border-radius:12px; object-fit:cover;" />

      <div style="flex:1; min-width:200px;">

        <span style="font-size:11px; font-weight:800; color:#059669; letter-spacing:0.05em;">✨ 100% AI Recommendation</span>

        <h4 style="font-size:19px; font-weight:800; color:#111827; margin:3px 0 6px;">${tour.title}</h4>

        <div style="font-size:14px; color:#4B5563;">

          <span>📍 ${tour.location}</span> · 

          <span>⏱ ${tour.duration}</span> · 

          <strong style="color:#df8a3c; font-size:15px;">${tour.price}</strong>

        </div>

      </div>

    </div>

    <p style="font-size:14px; color:#4B5563; margin-top:14px; line-height:1.6;">${tour.desc}</p>

    <div style="margin-top:14px; padding-top:12px; border-top:1px solid #E5E7EB; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">

      <span style="font-size:13px; color:#6B7280;">Идеально подходит под ваш профиль путешественника!</span>

      <a href="tour.html?id=${targetTourId}" style="color:#df8a3c; font-weight:700; font-size:13.5px; text-decoration:none;">Посмотреть маршрут по дням →</a>

    </div>

  `;



  resultView.style.display = 'block';

}



function bookQuizWhatsApp() {

  const key = window.matchedQuizKey || '38';

  const tour = toursDatabase[key] || toursDatabase['38'];
  const text = encodeURIComponent(`Здравствуйте, Elaman Travel! Я прошел умный опрос подбора тура и система выбрала «${tour.title}» (${tour.price}). Хочу забронировать или задать пару вопросов!`);
  window.open(buildWhatsAppLink(text), '_blank');

}



function resetQuiz() {

  const resultView = document.getElementById('quizResultView');

  if (resultView) resultView.style.display = 'none';



  for (let i = 1; i <= 4; i++) {

    const p = document.getElementById(`quizPanel${i}`);

    if (p) p.classList.remove('active');

  }

  const first = document.getElementById('quizPanel1');

  if (first) first.classList.add('active');



  const bar = document.getElementById('quizBar');

  const label = document.getElementById('quizStepLabel');

  if (bar) bar.style.width = '25%';

  if (label) label.textContent = 'Step 1 of 4';

}



window.quizPick = quizPick;

window.bookQuizWhatsApp = bookQuizWhatsApp;

window.resetQuiz = resetQuiz;





/* ────────────────────────────────────────────────────────────

   7. LEAD INQUIRY FORM

──────────────────────────────────────────────────────────── */

function handleLeadSubmit(e) {

  e.preventDefault();

  const name = document.getElementById('leadName')?.value || '';

  const email = document.getElementById('leadEmail')?.value || '';

  const phone = document.getElementById('leadPhone')?.value || '';

  const dest = document.getElementById('leadDest')?.value || '';

  const message = document.getElementById('leadMessage')?.value || '';

  const banner = document.getElementById('formSuccessBanner');



  if (banner) banner.style.display = 'block';



  // Option to forward to WhatsApp
  const waMsg = encodeURIComponent(`Запрос расчета тура с сайта Elaman Travel:\nИмя: ${name}\nEmail: ${email}\nТелефон: ${phone}\nНаправление: ${dest}\nПожелания: ${message}`);
  setTimeout(() => {

    if (confirm('Заявка успешно отправлена! Хотите также открыть чат в WhatsApp с менеджером?')) {

      window.open(buildWhatsAppLink(waMsg), '_blank');

    }

  }, 400);

}

window.handleLeadSubmit = handleLeadSubmit;





/* ────────────────────────────────────────────────────────────

   8. NAVBAR SCROLL & MOBILE BURGER

──────────────────────────────────────────────────────────── */

const navbar = document.getElementById('navbar') || document.getElementById('mainNavbar') || document.querySelector('.navbar');

const burger = document.getElementById('burger');

const navLinks = document.getElementById('navLinks');



window.addEventListener('scroll', () => {

  if (navbar) {

    if (window.scrollY > 10) {
      navbar.classList.add('navbar--scrolled');
      navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
    } else {
      navbar.classList.remove('navbar--scrolled');
      navbar.style.boxShadow = 'none';
    }

  }

}, { passive: true });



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



// Auto year in footer

const yr = document.getElementById('year');

if (yr) yr.textContent = new Date().getFullYear();



/* ────────────────────────────────────────────────────────────
   9. FAQ ACCORDION TOGGLE (Referencing early robust implementation)
──────────────────────────────────────────────────────────── */
// window.toggleFaq is already defined above with full open/close support
