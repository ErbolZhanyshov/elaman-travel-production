/**
 * ELAMAN TRAVEL — SHARED CONTACT & INQUIRY SECTION (HAVE QUESTIONS)
 * Automatically syncs the 24/7 Support & Quick Inquiry section across:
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

  function getApiUrl() {
    if (typeof window !== 'undefined' && window.ELAMAN_API_URL) {
      return window.ELAMAN_API_URL.replace(/\/$/, '');
    }
    const hostname = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).toLowerCase()
      : 'elamantravel.com';
    const isLocalDev = ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname);
    if (isLocalDev) {
      return 'http://localhost:8000';
    }
    const protocol = (typeof window !== 'undefined' && window.location && window.location.protocol)
      ? window.location.protocol
      : 'https:';
    return `${protocol}//${hostname || 'elamantravel.com'}`;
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

  function cleanDigits(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '996700123456';
    if (digits.startsWith('996')) return digits;
    if (digits.startsWith('0') && digits.length === 10) return '996' + digits.slice(1);
    return digits;
  }

  function updateLabelText(labelEl, newText, isRequired) {
    if (!labelEl) return;
    const hasReq = isRequired || !!labelEl.querySelector('.req') || labelEl.textContent.includes('*');
    labelEl.innerHTML = '';
    labelEl.appendChild(document.createTextNode(newText.replace(/\s*\*+$/, '') + ' '));
    if (hasReq) {
      const reqSpan = document.createElement('span');
      reqSpan.className = 'req';
      reqSpan.textContent = '*';
      labelEl.appendChild(reqSpan);
    }
  }

  function updateTextPreservingSvg(containerEl, newText) {
    if (!containerEl) return;
    const svg = containerEl.querySelector('svg');
    const nodes = Array.from(containerEl.childNodes);
    nodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        containerEl.removeChild(node);
      }
    });
    if (svg) {
      containerEl.appendChild(document.createTextNode(' ' + newText));
    } else {
      containerEl.textContent = newText;
    }
  }

  function applySharedInquiryData(data) {
    if (!data) return;
    const sections = document.querySelectorAll('.have-questions-section');
    if (!sections || !sections.length) return;

    sections.forEach(section => {
      // ─────────────────────────────────────────────────────────────
      // 1. SOL İLETİŞİM KARTI (.hq-info-box)
      // ─────────────────────────────────────────────────────────────
      const leftCard = section.querySelector('.hq-info-box');
      if (leftCard) {
        // Üst etiket (Badge)
        const leftBadge = leftCard.querySelector('.slanted-badge');
        if (leftBadge && data.left_badge) {
          leftBadge.textContent = data.left_badge;
        }

        // Ana Başlık (Title)
        const leftTitle = leftCard.querySelector('.hq-title');
        if (leftTitle && data.left_title) {
          leftTitle.innerHTML = String(data.left_title).replace(/\n/g, '<br />');
        }

        // Açıklama (Description)
        const leftDesc = leftCard.querySelector('.hq-info-sub');
        if (leftDesc && data.left_desc) {
          leftDesc.textContent = data.left_desc;
        }

        // WhatsApp Kartı
        const waCard = leftCard.querySelector('.hq-whatsapp-card');
        if (waCard) {
          const title = data.wa_title || 'Мгновенный чат в WhatsApp';
          const ph = data.whatsapp || data.phone || '+996 700 123 456';
          const btnText = data.wa_btn_text || 'Написать сейчас';
          const digits = cleanDigits(data.whatsapp || data.phone || '996700123456');

          const existingBtn = waCard.querySelector('.btn-hq-write');
          let textParam = '?text=' + encodeURIComponent('Здравствуйте! Я хочу получить информацию о турах Elaman Travel.');
          if (existingBtn) {
            const curHref = existingBtn.getAttribute('href') || '';
            const matchText = curHref.match(/[?&]text=([^&]+)/);
            if (matchText) textParam = '?text=' + matchText[1];
          }

          waCard.innerHTML = `
            <div class="hq-wa-text">
              <h4>${title}</h4>
              <p>${ph}</p>
            </div>
            <a href="https://wa.me/${digits}${textParam}" target="_blank" rel="noopener noreferrer" class="btn-hq-write">
              <span>${btnText}</span>
            </a>
          `;
        }

        // Doğrudan İletişim Listesi (.hq-contacts-list)
        const contactsList = leftCard.querySelector('.hq-contacts-list');
        if (contactsList) {
          const directTitle = contactsList.querySelector('h4');
          if (directTitle && data.direct_contacts_title) {
            directTitle.textContent = data.direct_contacts_title;
          }

          // Telefon
          const phoneLink = contactsList.querySelector('a[href^="tel:"]');
          if (phoneLink && data.phone) {
            phoneLink.href = 'tel:' + String(data.phone).replace(/[^0-9+]/g, '');
            updateTextPreservingSvg(phoneLink, data.phone);
          }

          // E-posta
          const emailLink = contactsList.querySelector('a[href^="mailto:"]');
          if (emailLink && data.email) {
            emailLink.href = 'mailto:' + data.email.trim();
            updateTextPreservingSvg(emailLink, data.email.trim());
          }

          // Adres (son liste elemanı içindeki span)
          const allLis = contactsList.querySelectorAll('li');
          if (allLis && allLis.length >= 1 && data.address) {
            const addressLi = allLis[allLis.length - 1];
            const addrSpan = addressLi.querySelector('span');
            if (addrSpan) {
              updateTextPreservingSvg(addrSpan, data.address);
            }
          }
        }
      }

      // ─────────────────────────────────────────────────────────────
      // 2. SAĞ TALEP FORMU (.hq-form-box / .hq-form-card)
      // ─────────────────────────────────────────────────────────────
      const rightFormBox = section.querySelector('.hq-form-box, .hq-form-card');
      if (rightFormBox) {
        // Üst etiket
        const formBadge = rightFormBox.querySelector('.slanted-badge');
        if (formBadge && data.form_badge) {
          formBadge.textContent = data.form_badge;
        }

        // Form Başlığı
        const formTitle = rightFormBox.querySelector('.hq-form-title');
        if (formTitle && data.form_title) {
          formTitle.textContent = data.form_title;
        }

        // Form Açıklaması
        const formDesc = rightFormBox.querySelector('.hq-form-sub, .hq-form-desc');
        if (formDesc && data.form_desc) {
          formDesc.textContent = data.form_desc;
        }

        // ── Form Alanları ──
        // Ad Soyad
        const nameInput = rightFormBox.querySelector('#destName, #attrName, #gName, #pName, #hqName, #inquiryName, #leadName, #elamanFullName, input[name="name"], input[name="full_name"]');
        if (nameInput) {
          if (data.name_placeholder) nameInput.placeholder = data.name_placeholder;
          const group = nameInput.closest('.hq-form-group, .input-field, .quote-field-group');
          if (group) {
            const lbl = group.querySelector('label');
            if (lbl && data.name_label) updateLabelText(lbl, data.name_label, true);
          }
        }

        // E-posta
        const emailInput = rightFormBox.querySelector('input[type="email"], #gEmail, #pEmail, #inquiryEmail, #leadEmail, #elamanEmail, input[name="email"]');
        if (emailInput) {
          if (data.email_placeholder) emailInput.placeholder = data.email_placeholder;
          const group = emailInput.closest('.hq-form-group, .input-field, .quote-field-group');
          if (group) {
            const lbl = group.querySelector('label');
            if (lbl && data.email_label) updateLabelText(lbl, data.email_label, true);
          }
        }

        // Telefon
        const phoneInput = rightFormBox.querySelector('input[type="tel"], #gPhone, #pPhone, #inquiryPhone, #leadPhone, #elamanPhone, input[name="phone"]');
        if (phoneInput) {
          if (data.phone_placeholder) phoneInput.placeholder = data.phone_placeholder;
          const group = phoneInput.closest('.hq-form-group, .input-field, .quote-field-group');
          if (group) {
            const lbl = group.querySelector('label');
            if (lbl && data.phone_label) updateLabelText(lbl, data.phone_label, true);
          }
        }

        // Birleşik İletişim Alanı (Destinations & Attractions & Dream Tour'daki ortak contact inputu)
        const contactInput = rightFormBox.querySelector('#destContact, #attrContact, #hqContact');
        if (contactInput && !phoneInput) {
          const combPlaceholder = (data.phone_placeholder || '+996 ...') + ' / ' + (data.email_placeholder || 'you@example.com');
          contactInput.placeholder = combPlaceholder;
          const group = contactInput.closest('.hq-form-group, .input-field, .quote-field-group');
          if (group) {
            const lbl = group.querySelector('label');
            if (lbl && data.phone_label) updateLabelText(lbl, data.phone_label, true);
          }
        }

        // Mesaj / Sorular (Textarea)
        const msgInput = rightFormBox.querySelector('textarea, #destQuestions, #attrWishlist, #gMessage, #pMessage, #hqComment, #inquiryMessage, #leadMessage, #elamanMessage');
        if (msgInput) {
          if (data.message_placeholder) msgInput.placeholder = data.message_placeholder;
          const group = msgInput.closest('.hq-form-group, .input-field, .quote-field-group');
          if (group) {
            const lbl = group.querySelector('label');
            if (lbl && data.message_label) updateLabelText(lbl, data.message_label, false);
          }
        }

        // Gönder Butonu (Submit Button)
        const submitBtn = rightFormBox.querySelector('.btn-hq-submit, #elamanMessageSubmit, button[type="submit"]');
        if (submitBtn) {
          const btnSpan = submitBtn.querySelector('span');
          if (btnSpan && data.submit_btn_text) {
            btnSpan.textContent = data.submit_btn_text;
          } else if (data.submit_btn_text) {
            updateTextPreservingSvg(submitBtn, data.submit_btn_text);
          }
        }

        // Güven Rozeti (Trust badge)
        const trustBox = rightFormBox.querySelector('.hq-form-trust');
        if (trustBox) {
          const trustSpan = trustBox.querySelector('span');
          if (trustSpan) {
            const trustDict = {
              ru: "100% бесплатная консультация · Без спама · Быстрый ответ в WhatsApp",
              ky: "100% акысыз консультация · Спам жок · WhatsApp аркылуу ыкчам жооп",
              tr: "%100 Ücretsiz danışmanlık · İstenmeyen e-posta yok · WhatsApp ile anında yanıt",
              en: "100% Free consultation · No spam · Instant reply via WhatsApp"
            };
            const curLang = getCurrentLanguage();
            const localizedTrust = trustDict[curLang] || trustDict.ru;
            trustSpan.textContent = '✓ ' + localizedTrust.replace(/^[✓\s]+/, '');
          }
        }
      }
    });
  }

  const FALLBACK_TRANSLATIONS = {
    tr: {
      left_badge: 'Bize Ulaşın',
      left_title: 'Sorularınız mı var?\nSeyahatinizi\nbirlikte\nplanlayalım.',
      wa_title: 'Anında WhatsApp Sohbeti',
      wa_btn_text: 'Şimdi Yazın',
      address: 'Elaman Travel Merkez Ofisi, Bişkek, Kırgızistan',
      form_title: 'Özel Fiyat Teklifi Alın',
      form_desc: 'Seyahat tercihlerinizi girin, baş planlamacımız 15 dakika içinde size geri dönsün.',
      name_label: 'Adınız Soyadınız',
      name_placeholder: 'Adınız',
      email_label: 'E-posta Adresiniz',
      email_placeholder: 'you@example.com',
      phone_label: 'Telefon / WhatsApp',
      phone_placeholder: '+996 ...',
      message_label: 'Mesaj (isteğe bağlı)',
      message_placeholder: 'Planlarınızdan bahsedin veya soru sorun...',
      submit_btn_text: 'Talep Gönder'
    },
    ky: {
      left_badge: 'Биз менен байланышыңыз',
      left_title: 'Суроолоруңуз барбы?\nСаякатыңызды\nбирге\nпландайлы.',
      wa_title: 'Ыкчам WhatsApp чат',
      wa_btn_text: 'Азыр жазуу',
      address: 'Elaman Travel башкы кеңсеси, Бишкек шаары, Кыргызстан',
      form_title: 'Турдун баасын суроо',
      form_desc: 'Каалоолоруңузду жазыңыз, башкы координаторубуз 15 мүнөттүн ичинде байланышат.',
      name_label: 'Толук аты-жөнүңүз',
      name_placeholder: 'Атыңыз',
      email_label: 'Сиздин Email',
      email_placeholder: 'you@example.com',
      phone_label: 'Телефон / WhatsApp',
      phone_placeholder: '+996 ...',
      message_label: 'Билдирүү (милдеттүү эмес)',
      message_placeholder: 'Пландарыңыз жөнүндө айтып бериңиз же суроо бериңиз...',
      submit_btn_text: 'Өтүнмө жөнөтүү'
    },
    en: {
      left_badge: 'Get In Touch',
      left_title: "Have questions?\nLet's plan your\njourney together.",
      wa_title: 'Instant WhatsApp Chat',
      wa_btn_text: 'Chat Now',
      address: 'Elaman Travel Headquarters, Bishkek, Kyrgyzstan',
      form_title: 'Request a Custom Quote',
      form_desc: 'Fill in your travel preferences and our lead planner will get back to you within 15 minutes.',
      name_label: 'Your Name',
      name_placeholder: 'Alexander',
      email_label: 'Email Address',
      email_placeholder: 'you@example.com',
      phone_label: 'Phone / WhatsApp',
      phone_placeholder: '+996 ...',
      message_label: 'Message (optional)',
      message_placeholder: 'Tell us about your plans or ask a question...',
      submit_btn_text: 'Submit Request'
    },
    ru: {
      left_badge: 'Свяжитесь с нами',
      left_title: 'Есть вопросы?\nДавайте спланируем\nваше\nпутешествие вместе.',
      wa_title: 'Мгновенный чат в WhatsApp',
      wa_btn_text: 'Написать сейчас',
      address: 'Главный офис Elaman Travel, г. Бишкек, Кыргызстан',
      form_title: 'Запросить расчет тура',
      form_desc: 'Заполните ваши пожелания к поездке, и наш старший координатор свяжется с вами в течение 15 минут.',
      name_label: 'Полное имя',
      name_placeholder: 'Ваше имя',
      email_label: 'Ваш Email',
      email_placeholder: 'you@example.com',
      phone_label: 'Телефон / WhatsApp',
      phone_placeholder: '+996 ...',
      message_label: 'Сообщение (необязательно)',
      message_placeholder: 'Расскажите о ваших планах или задайте вопрос...',
      submit_btn_text: 'Отправить заявку'
    }
  };

  // Cache to avoid unnecessary network roundtrips
  let cachedConfig = null;

  async function fetchLiveSharedInquiry() {
    const lang = getCurrentLanguage();
    const fallbackTrans = FALLBACK_TRANSLATIONS[lang] || FALLBACK_TRANSLATIONS.ru;
    try {
      const url = getApiUrl() + '/settings/shared-inquiry?lang=' + encodeURIComponent(lang);
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      cachedConfig = data;
      applySharedInquiryData(data);
    } catch (_) {
      // Offline fallback: apply clean localized defaults
      applySharedInquiryData(Object.assign({
        phone: '+996 700 123 456',
        whatsapp: '+996 700 123 456',
        email: 'info@elaman_travel_kg',
        translations: FALLBACK_TRANSLATIONS
      }, fallbackTrans));
    }
  }

  function onLanguageChanged(e) {
    const newLang = (e && e.detail && e.detail.lang ? e.detail.lang : getCurrentLanguage()).toLowerCase();
    if (cachedConfig && cachedConfig.translations && cachedConfig.translations[newLang]) {
      const trans = cachedConfig.translations[newLang];
      const merged = Object.assign({}, cachedConfig, trans, { lang: newLang });
      applySharedInquiryData(merged);
    } else if (FALLBACK_TRANSLATIONS[newLang]) {
      applySharedInquiryData(Object.assign({
        phone: (cachedConfig && cachedConfig.phone) || '+996 700 123 456',
        whatsapp: (cachedConfig && cachedConfig.whatsapp) || '+996 700 123 456',
        email: (cachedConfig && cachedConfig.email) || 'info@elaman_travel_kg'
      }, FALLBACK_TRANSLATIONS[newLang]));
      fetchLiveSharedInquiry();
    } else {
      fetchLiveSharedInquiry();
    }
  }

  window.addEventListener('languageChanged', onLanguageChanged);
  window.addEventListener('storage', function (e) {
    if (e.key === 'elaman_lang' || e.key === 'selectedLanguage') {
      onLanguageChanged();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fetchLiveSharedInquiry);
  } else {
    fetchLiveSharedInquiry();
  }
  window.addEventListener('load', fetchLiveSharedInquiry);

  global.elamanSharedInquiry = {
    fetchLive: fetchLiveSharedInquiry,
    apply: applySharedInquiryData,
  };
})(typeof window !== 'undefined' ? window : this);
