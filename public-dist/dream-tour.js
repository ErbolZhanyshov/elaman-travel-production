/**
 * ELAMAN TRAVEL — DYNAMIC DREAM TOUR BUILDER ENGINE
 * Connects the 8-step interactive quiz & "Why Plan With Us" section to FastAPI backend & PostgreSQL.
 * Supports full 4-language instant switching (KY, TR, EN, RU).
 */
(function (global) {
  'use strict';

  let cachedDreamTourData = null;
  const totalSteps = 8;
  let currentStep = 1;

  const quizAnswers = {
    country: 'Kyrgyzstan',
    format: 'Private Tailor-Made Tour',
    duration: '4 - 7 Days (Classic Highlights)',
    season: 'Summer (June - August)',
    activities: ['Alpine Trekking', 'Horseback Riding', 'Nomadic Yurt Stay'],
    companions: 'Couple (2 travelers)',
    comfort: 'Balanced Comfort (3★/4★ Hotels & Premium Yurts)'
  };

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

  function getCurrentLanguage() {
    try {
      if (window.elamanI18n && typeof window.elamanI18n.getLanguage === 'function') {
        const l = window.elamanI18n.getLanguage();
        if (l) return l.toLowerCase();
      }
      const saved = localStorage.getItem('elaman_lang') || localStorage.getItem('selectedLanguage');
      if (saved) return saved.toLowerCase();
    } catch (_) {}
    return 'en';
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

  // Mobile Burger Menu
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.dataset.burgerInitialized = 'true';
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

  // DOM Elements
  const quizStepText = document.getElementById('quizStepText');
  const quizPercentText = document.getElementById('quizPercentText');
  const quizProgressFill = document.getElementById('quizProgressFill');
  const btnQuizBack = document.getElementById('btnQuizBack');
  const btnQuizNext = document.getElementById('btnQuizNext');
  const summaryChips = document.getElementById('summaryChips');
  const quizWhatsappBtn = document.getElementById('quizWhatsappBtn');

  // Re-attach handlers for options
  function bindOptionClicks() {
    document.querySelectorAll('.quiz-step-pane').forEach((pane) => {
      const stepNum = parseInt(pane.getAttribute('data-step'), 10);
      if (stepNum === 5 || stepNum === 8) return;

      const buttons = pane.querySelectorAll('.quiz-option-btn');
      buttons.forEach((btn) => {
        btn.onclick = function () {
          buttons.forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');

          const val = btn.getAttribute('data-value') || btn.querySelector('.option-title')?.textContent?.trim() || '';
          if (stepNum === 1) quizAnswers.country = val;
          if (stepNum === 2) quizAnswers.format = val;
          if (stepNum === 3) quizAnswers.duration = val;
          if (stepNum === 4) quizAnswers.season = val;
          if (stepNum === 6) quizAnswers.companions = val;
          if (stepNum === 7) quizAnswers.comfort = val;
          updateWhatsAppLink();
        };
      });
    });

    // Multi-select for Step 5
    const multiButtons = document.querySelectorAll('#activitiesGrid .multi-btn, .quiz-step-pane[data-step="5"] .quiz-option-btn');
    multiButtons.forEach((btn) => {
      btn.onclick = function () {
        btn.classList.toggle('selected');
        const val = btn.getAttribute('data-value') || btn.querySelector('.option-title')?.textContent?.trim() || '';
        if (btn.classList.contains('selected')) {
          if (!quizAnswers.activities.includes(val)) quizAnswers.activities.push(val);
        } else {
          quizAnswers.activities = quizAnswers.activities.filter((a) => a !== val);
        }
        updateWhatsAppLink();
      };
    });
  }

  // Update Step visibility & Progress calculation
  function renderStep() {
    document.querySelectorAll('.quiz-step-pane').forEach((pane) => {
      const stepNum = parseInt(pane.getAttribute('data-step'), 10);
      pane.style.display = stepNum === currentStep ? 'block' : 'none';
    });

    const pct = Math.round((currentStep / totalSteps) * 100);
    const navConfig = cachedDreamTourData?.nav || {};
    const stepLabel = navConfig.step_label || 'Step';
    const ofLabel = navConfig.of_label || 'of';
    const completedLabel = navConfig.completed_label || 'Completed';

    if (quizStepText) quizStepText.textContent = `${stepLabel} ${currentStep} ${ofLabel} ${totalSteps}`;
    if (quizPercentText) quizPercentText.textContent = `${pct}% ${completedLabel}`;
    if (quizProgressFill) quizProgressFill.style.width = `${pct}%`;

    if (btnQuizBack) {
      btnQuizBack.disabled = currentStep === 1;
      const prevText = navConfig.prev_text || 'Previous';
      btnQuizBack.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg> ${escapeHtml(prevText)}`;
    }

    if (currentStep === totalSteps) {
      if (btnQuizNext) btnQuizNext.style.display = 'none';
      renderSummary();
      updateWhatsAppLink();
    } else {
      if (btnQuizNext) {
        btnQuizNext.style.display = 'inline-flex';
        const nextText = navConfig.next_text || 'Next Step';
        btnQuizNext.innerHTML = `${escapeHtml(nextText)} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
      }
    }

    const quizCard = document.getElementById('quizCard');
    if (quizCard) {
      const topPos = quizCard.getBoundingClientRect().top + window.pageYOffset - 90;
      if (window.pageYOffset > topPos) {
        window.scrollTo({ top: topPos, behavior: 'smooth' });
      }
    }
  }

  // Render Dynamic Summary Chips on Step 8
  function renderSummary() {
    if (!summaryChips) return;
    const chips = [
      `📍 Destination: ${quizAnswers.country}`,
      `🌟 Format: ${quizAnswers.format}`,
      `⏱️ Duration: ${quizAnswers.duration}`,
      `📅 Season: ${quizAnswers.season}`,
      `👥 Group: ${quizAnswers.companions}`,
      `🏨 Comfort: ${quizAnswers.comfort}`,
    ];

    if (quizAnswers.activities && quizAnswers.activities.length > 0) {
      chips.push(`✨ Activities: ${quizAnswers.activities.join(', ')}`);
    }

    summaryChips.innerHTML = chips.map((chip) => `<span class="quiz-chip">${escapeHtml(chip)}</span>`).join('');
  }

  // Generate WhatsApp Link
  function updateWhatsAppLink() {
    if (!quizWhatsappBtn) return;
    const name = document.getElementById('travelerName')?.value || '';
    const phone = document.getElementById('travelerPhone')?.value || '';
    const notes = document.getElementById('travelerNotes')?.value || '';

    const msgLines = [
      'Hello Elaman Travel! I just created my Dream Tour request on your website:',
      '',
      `📍 Destination: ${quizAnswers.country}`,
      `🌟 Travel Format: ${quizAnswers.format}`,
      `⏱️ Trip Duration: ${quizAnswers.duration}`,
      `📅 Preferred Season: ${quizAnswers.season}`,
      `👥 Group Size: ${quizAnswers.companions}`,
      `🏨 Comfort Level: ${quizAnswers.comfort}`,
      `🎯 Preferred Activities: ${quizAnswers.activities.join(', ') || 'Flexible'}`,
    ];

    if (name) msgLines.push(`👤 Traveler Name: ${name}`);
    if (phone) msgLines.push(`📞 WhatsApp/Phone: ${phone}`);
    if (notes) msgLines.push(`📝 Special Requests: ${notes}`);

    msgLines.push('', 'Could you please provide an estimated itinerary and quotation? Thank you!');

    const encodedMsg = encodeURIComponent(msgLines.join('\n'));
    quizWhatsappBtn.href = `https://wa.me/996700123456?text=${encodedMsg}`;
  }

  // Listen to input changes in Step 8
  ['travelerName', 'travelerPhone', 'travelerNotes'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateWhatsAppLink);
  });

  // Next / Back Button Handlers
  if (btnQuizNext) {
    btnQuizNext.addEventListener('click', () => {
      if (currentStep < totalSteps) {
        currentStep++;
        renderStep();
      }
    });
  }

  if (btnQuizBack) {
    btnQuizBack.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        renderStep();
      }
    });
  }

  // Email Submission Handler
  window.submitQuizByEmail = async function () {
    const successBox = document.getElementById('quizSuccessBox');
    const contactForm = document.getElementById('quizContactForm');
    const submitBtn = contactForm ? contactForm.querySelector('button[type="submit"]') : null;
    const name = (document.getElementById('travelerName')?.value || '').trim();
    const phone = (document.getElementById('travelerPhone')?.value || '').trim();
    const email = (document.getElementById('travelerEmail')?.value || '').trim();
    const country = (document.getElementById('travelerCountry')?.value || '').trim();
    const notes = (document.getElementById('travelerNotes')?.value || '').trim();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    const details = [
      `Destination: ${quizAnswers.country || 'Flexible'}`,
      `Format: ${quizAnswers.format || 'Flexible'}`,
      `Duration: ${quizAnswers.duration || 'Flexible'}`,
      `Season/Month: ${quizAnswers.season || 'Flexible'}`,
      `Group Size: ${quizAnswers.companions || 'Flexible'}`,
      `Comfort Level: ${quizAnswers.comfort || 'Flexible'}`,
      `Activities: ${(quizAnswers.activities || []).join(', ') || 'Flexible'}`,
      country ? `Residence: ${country}` : '',
      notes ? `Special Requests: ${notes}` : '',
    ].filter(Boolean).join('\n');

    const payload = {
      full_name: name || 'Guest Traveler',
      phone: phone || '+996000000000',
      email: email || 'inquiry@elaman_travel_kg',
      message: `🎯 Dream Tour Custom Inquiry:\n${details}`,
      source_page: 'dream-tour.html',
    };

    try {
      const apiBase = getApiUrl();
      await fetch(`${apiBase}/private-inquiries/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.warn('Dream tour API submit error:', err);
    }

    if (successBox) successBox.style.display = 'block';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = '✓ Request Submitted Successfully!';
      submitBtn.style.background = '#059669';
    }
  };

  // 0.2 HAVE QUESTIONS INQUIRY FORM
  window.handleHqInquiry = function (e) {
    e.preventDefault();
    const name = document.getElementById('hqName')?.value || '';
    const contact = document.getElementById('hqContact')?.value || '';
    const comment = document.getElementById('hqComment')?.value || '';
    const btn = document.getElementById('hqSubmitBtn');

    if (btn) {
      btn.textContent = '✓ Request Sent!';
      btn.style.background = '#25D366';
      btn.disabled = true;
    }

    const msg =
      `👋 *NEW INQUIRY FROM ELAMAN TRAVEL SITE (Dream Tour)*\n\n` +
      `👤 *Name:* ${name}\n` +
      `📞 *Contact:* ${contact}\n` +
      `💬 *Message:* ${comment || 'Questions about custom dream tour'}\n\n` +
      `_Sent via dream-tour page_`;

    setTimeout(() => {
      window.open(`https://wa.me/996700123456?text=${encodeURIComponent(msg)}`, '_blank');
    }, 600);
  };

  // Apply Live Config Data to Page
  function applyDreamTourData(data, lang) {
    if (!data) return;

    // 1. Hero Header
    if (data.hero) {
      const badgeEl = document.querySelector('.group-tours-hero-page .slanted-badge');
      const titleEl = document.querySelector('.group-tours-hero-page .dest-headline');
      const subEl = document.querySelector('.group-tours-hero-page .group-tours-hero-sub');

      if (badgeEl && data.hero.badge) badgeEl.textContent = data.hero.badge;
      if (titleEl && data.hero.title) titleEl.textContent = data.hero.title;
      if (subEl && data.hero.subtitle) subEl.textContent = data.hero.subtitle;
    }

    // 2. Steps 1 to 7
    if (Array.isArray(data.steps)) {
      data.steps.forEach((s) => {
        const stepNum = s.step_num;
        const pane = document.querySelector(`.quiz-step-pane[data-step="${stepNum}"]`);
        if (!pane) return;

        const tagEl = pane.querySelector('.quiz-step-tag');
        const titleEl = pane.querySelector('.quiz-question-title');
        if (tagEl && s.tag) tagEl.textContent = s.tag;
        if (titleEl && s.title) titleEl.textContent = s.title;

        // Populate Options for Steps 1 to 7
        if (stepNum < 8 && Array.isArray(s.options)) {
          const gridEl = pane.querySelector('.quiz-options-grid');
          if (gridEl) {
            let html = '';
            s.options.forEach((opt, idx) => {
              const val = opt.value || opt.title || '';
              let isSelected = false;

              if (stepNum === 1 && (quizAnswers.country === val || (idx === 0 && !quizAnswers.country))) isSelected = true;
              if (stepNum === 2 && (quizAnswers.format === val || (idx === 0 && !quizAnswers.format))) isSelected = true;
              if (stepNum === 3 && (quizAnswers.duration === val || (idx === 1 && !quizAnswers.duration))) isSelected = true;
              if (stepNum === 4 && (quizAnswers.season === val || (idx === 1 && !quizAnswers.season))) isSelected = true;
              if (stepNum === 5 && (quizAnswers.activities || []).includes(val)) isSelected = true;
              if (stepNum === 6 && (quizAnswers.companions === val || (idx === 1 && !quizAnswers.companions))) isSelected = true;
              if (stepNum === 7 && (quizAnswers.comfort === val || (idx === 1 && !quizAnswers.comfort))) isSelected = true;

              const isMulti = s.is_multi;
              html += `
                <button type="button" class="quiz-option-btn ${isSelected ? 'selected' : ''} ${isMulti ? 'multi-btn' : ''}" data-value="${escapeHtml(val)}">
                  <span class="option-icon">${escapeHtml(opt.icon || '📍')}</span>
                  <div class="option-text-group">
                    <span class="option-title">${escapeHtml(opt.title)}</span>
                    <span class="option-subtitle">${escapeHtml(opt.subtitle || '')}</span>
                  </div>
                  <span class="quiz-option-indicator">✓</span>
                </button>
              `;
            });
            gridEl.innerHTML = html;
          }
        }

        // Step 8 Contact & Review elements
        if (stepNum === 8) {
          const summaryTitleEl = pane.querySelector('.quiz-summary-title');
          if (summaryTitleEl && s.summary_title) summaryTitleEl.textContent = s.summary_title;

          // Labels
          const nameLabel = pane.querySelector('label[for="travelerName"]');
          const phoneLabel = pane.querySelector('label[for="travelerPhone"]');
          const emailLabel = pane.querySelector('label[for="travelerEmail"]');
          const countryLabel = pane.querySelector('label[for="travelerCountry"]');
          const notesLabel = pane.querySelector('label[for="travelerNotes"]');

          if (nameLabel && s.name_label) nameLabel.textContent = s.name_label;
          if (phoneLabel && s.phone_label) phoneLabel.textContent = s.phone_label;
          if (emailLabel && s.email_label) emailLabel.textContent = s.email_label;
          if (countryLabel && s.country_label) countryLabel.textContent = s.country_label;
          if (notesLabel && s.notes_label) notesLabel.textContent = s.notes_label;

          // Placeholders
          const nameInput = document.getElementById('travelerName');
          const phoneInput = document.getElementById('travelerPhone');
          const emailInput = document.getElementById('travelerEmail');
          const countryInput = document.getElementById('travelerCountry');
          const notesInput = document.getElementById('travelerNotes');

          if (nameInput && s.name_placeholder) nameInput.placeholder = s.name_placeholder;
          if (phoneInput && s.phone_placeholder) phoneInput.placeholder = s.phone_placeholder;
          if (emailInput && s.email_placeholder) emailInput.placeholder = s.email_placeholder;
          if (countryInput && s.country_placeholder) countryInput.placeholder = s.country_placeholder;
          if (notesInput && s.notes_placeholder) notesInput.placeholder = s.notes_placeholder;

          // Button Texts
          const waBtn = document.getElementById('quizWhatsappBtn');
          if (waBtn && s.whatsapp_btn_text) {
            waBtn.innerHTML = `
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.966.527 1.777.814 2.79.814 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.586-5.766-5.767-5.766zm9.969 5.766c0 5.485-4.463 9.948-9.969 9.948-1.714 0-3.32-.437-4.731-1.205l-5.27 1.379 1.405-5.137c-.896-1.499-1.404-3.245-1.404-5.021 0-5.485 4.463-9.948 9.969-9.948 5.506 0 9.969 4.463 9.969 9.948z" />
              </svg>
              ${escapeHtml(s.whatsapp_btn_text)}
            `;
          }

          const emailBtn = document.querySelector('#quizContactForm button[type="submit"]');
          if (emailBtn && s.email_btn_text) {
            emailBtn.textContent = s.email_btn_text;
          }

          // Success Box
          const successTitleEl = document.querySelector('#quizSuccessBox h3');
          const successDescEl = document.querySelector('#quizSuccessBox p');
          if (successTitleEl && s.success_title) successTitleEl.textContent = s.success_title;
          if (successDescEl && s.success_desc) successDescEl.textContent = s.success_desc;
        }
      });
    }

    // 3. Why Plan With Us Section
    if (data.why_us) {
      const whyBadgeEl = document.querySelector('.private-benefits-section .slanted-badge');
      const whyTitleEl = document.querySelector('.private-benefits-section .dest-headline');
      const whySubEl = document.querySelector('.private-benefits-section .group-tours-hero-sub');

      if (whyBadgeEl && data.why_us.badge) whyBadgeEl.textContent = data.why_us.badge;
      if (whyTitleEl && data.why_us.title) whyTitleEl.textContent = data.why_us.title;
      if (whySubEl && data.why_us.subtitle) whySubEl.textContent = data.why_us.subtitle;

      if (Array.isArray(data.why_us.cards)) {
        const gridEl = document.querySelector('.private-benefits-grid');
        if (gridEl) {
          let cardsHtml = '';
          data.why_us.cards.forEach((c) => {
            cardsHtml += `
              <div class="private-benefit-card">
                <div class="private-benefit-icon">${escapeHtml(c.icon || '✨')}</div>
                <h3 class="private-benefit-title">${escapeHtml(c.title)}</h3>
                <p class="private-benefit-desc">${escapeHtml(c.desc)}</p>
              </div>
            `;
          });
          gridEl.innerHTML = cardsHtml;
        }
      }
    }

    bindOptionClicks();
    renderStep();
    renderSummary();
    updateWhatsAppLink();
  }

  // Fetch Dream Tour Settings
  async function fetchDreamTourData(lang) {
    const activeLang = (lang || getCurrentLanguage()).toLowerCase();
    const apiUrl = getApiUrl();

    try {
      const res = await fetch(`${apiUrl}/settings/dream-tour?lang=${encodeURIComponent(activeLang)}`, {
        cache: 'no-cache',
      });
      if (res.ok) {
        const data = await res.json();
        cachedDreamTourData = data;
        applyDreamTourData(data, activeLang);
      }
    } catch (err) {
      console.warn('[Elaman Dream Tour] Could not fetch live settings, using fallback HTML:', err);
    }
  }

  // React to language changes in Navbar
  window.addEventListener('languageChanged', (e) => {
    const newLang = (e && e.detail && e.detail.lang) || getCurrentLanguage();
    fetchDreamTourData(newLang);
  });

  // Initial bindings and fetch
  bindOptionClicks();
  renderStep();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => fetchDreamTourData());
  } else {
    fetchDreamTourData();
  }

  global.fetchDreamTourData = fetchDreamTourData;
  global.applyDreamTourData = applyDreamTourData;
})(typeof window !== 'undefined' ? window : this);
