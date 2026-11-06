#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 * ELAMAN TRAVEL — FULL-PROJECT END-TO-END (E2E) TEST SUITE
 * ════════════════════════════════════════════════════════════════════════════
 * Covers:
 * 1. Backend REST API & Live Endpoint Health
 * 2. 4-Language Translation Engine & Route Location Chains (KY · RU · EN · TR)
 * 3. Tourism Terminology, Glossary & Anti-Transliteration Rules
 * 4. Public Web Pages, Reviews Read-More, WhatsApp CTAs & Assets Integrity
 * 5. Admin CRM Panel, Vite Build & Auto-Translate Integrations
 * ════════════════════════════════════════════════════════════════════════════
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const API_BASE_URL = (process.env.ELAMAN_API_URL || 'https://api.elamantravel.com').replace(/\/+$/, '');
const PUBLIC_BASE_URL = (process.env.ELAMAN_PUBLIC_URL || 'https://elamantravel.com').replace(/\/+$/, '');

// Terminal colors
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failures = [];

function testCase(category, name, fn) {
  totalTests++;
  const label = `[${category}] ${name}`;
  try {
    fn();
    passedTests++;
    console.log(`  ${c.green}✔ PASS${c.reset}  ${label}`);
  } catch (err) {
    failedTests++;
    failures.push({ label, error: err.message || String(err) });
    console.log(`  ${c.red}✖ FAIL${c.reset}  ${label}`);
    console.log(`         ${c.red}↳ ${err.message || String(err)}${c.reset}`);
  }
}

async function asyncTestCase(category, name, fn) {
  totalTests++;
  const label = `[${category}] ${name}`;
  try {
    await fn();
    passedTests++;
    console.log(`  ${c.green}✔ PASS${c.reset}  ${label}`);
  } catch (err) {
    failedTests++;
    failures.push({ label, error: err.message || String(err) });
    console.log(`  ${c.red}✖ FAIL${c.reset}  ${label}`);
    console.log(`         ${c.red}↳ ${err.message || String(err)}${c.reset}`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message ? message + ': ' : ''}Expected "${expected}", received "${actual}"`);
  }
}

// ────────────────────────────────────────────────────────────────────────────
// SETUP ENVIRONMENT FOR TRANSLATIONS.JS TESTING
// ────────────────────────────────────────────────────────────────────────────
function loadTranslationEngine() {
  const code = fs.readFileSync(path.join(ROOT_DIR, 'translations.js'), 'utf8');
  
  // Mock browser globals
  globalThis.window = {
    location: { hostname: 'elamantravel.com', protocol: 'https:', origin: 'https://elamantravel.com' },
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  globalThis.document = {
    querySelectorAll: () => [],
    querySelector: () => null,
    getElementById: () => null,
    addEventListener: () => {},
    documentElement: { lang: 'en', setAttribute: () => {} },
  };
  globalThis.localStorage = {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; },
  };
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  };

  // Execute translations.js in this context
  const evalFunc = new Function(code);
  evalFunc();

  return globalThis.window;
}

// ────────────────────────────────────────────────────────────────────────────
// RUN TEST SUITES
// ────────────────────────────────────────────────────────────────────────────
async function runAllSuites() {
  console.log(`\n${c.bold}${c.cyan}══════════════════════════════════════════════════════════════════${c.reset}`);
  console.log(`${c.bold}${c.cyan}   ELAMAN TRAVEL — FULL-PROJECT E2E TEST RUNNER${c.reset}`);
  console.log(`${c.bold}${c.cyan}══════════════════════════════════════════════════════════════════${c.reset}`);
  console.log(`${c.dim}Target Backend:  ${API_BASE_URL}`);
  console.log(`Target Public:   ${PUBLIC_BASE_URL}${c.reset}\n`);

  // ══════════════════════════════════════════════════════════════════════════
  // SUITE 1: 4-LANGUAGE TRANSLATION ENGINE & LOCATION CHAINS
  // ══════════════════════════════════════════════════════════════════════════
  console.log(`${c.bold}${c.magenta}▶ SUITE 1: 4-Language Translation Engine & Route Location Chains${c.reset}`);
  const win = loadTranslationEngine();

  testCase('i18n', 'Translation engine initializes and exports __elamanTranslateLocation', () => {
    assert(typeof win.__elamanTranslateLocation === 'function', '__elamanTranslateLocation function is missing');
    assert(typeof win.elamanI18n === 'object', 'elamanI18n public API is missing');
  });

  testCase('i18n', 'Translates Issyk-Kul route arrow chain (User Request Screenshot 1)', () => {
    const raw = 'Кыргызстан → Ысык-Көл облусу → Ысык-Көл району';
    
    const en = win.__elamanTranslateLocation(raw, 'en');
    assertEqual(en, 'Kyrgyzstan → Issyk-Kul region → Issyk-Kul district', 'English route location mismatch');

    const ru = win.__elamanTranslateLocation(raw, 'ru');
    assertEqual(ru, 'Кыргызстан → Иссык-Кульская область → Иссык-Кульский район', 'Russian route location mismatch');

    const tr = win.__elamanTranslateLocation(raw, 'tr');
    assertEqual(tr, 'Kırgızistan → Issık-Göl bölgesi → Issık-Göl ilçesi', 'Turkish route location mismatch');

    const ky = win.__elamanTranslateLocation(raw, 'ky');
    assertEqual(ky, 'Кыргызстан → Ысык-Көл облусу → Ысык-Көл району', 'Kyrgyz route location mismatch');
  });

  testCase('i18n', 'Translates Naryn & Kochkor route arrow chain', () => {
    const raw = 'Кыргызстан → Нарын облусу → Кочкор району';
    
    const en = win.__elamanTranslateLocation(raw, 'en');
    assertEqual(en, 'Kyrgyzstan → Naryn region → Kochkor district', 'English Naryn route mismatch');

    const ru = win.__elamanTranslateLocation(raw, 'ru');
    assertEqual(ru, 'Кыргызстан → Нарынская область → Кочкорский район', 'Russian Naryn route mismatch');

    const tr = win.__elamanTranslateLocation(raw, 'tr');
    assertEqual(tr, 'Kırgızistan → Narın bölgesi → Koçkor ilçesi', 'Turkish Naryn route mismatch');
  });

  testCase('i18n', 'Translates Chuy & Bishkek route arrow chain', () => {
    const raw = 'Кыргызстан → Чүй облусу → Бишкек шаары';
    
    const en = win.__elamanTranslateLocation(raw, 'en');
    assertEqual(en, 'Kyrgyzstan → Chuy region → Bishkek City', 'English Bishkek route mismatch');

    const ru = win.__elamanTranslateLocation(raw, 'ru');
    assertEqual(ru, 'Кыргызстан → Чуйская область → г. Бишкек', 'Russian Bishkek route mismatch');
  });

  testCase('i18n', 'Translates English destination chain to Russian and Turkish', () => {
    const raw = 'Bishkek → Song-Kul → Tash-Rabat';
    
    const ru = win.__elamanTranslateLocation(raw, 'ru');
    assertEqual(ru, 'Бишкек → Сон-Куль → Таш-Рабат', 'Russian Tash-Rabat route mismatch');

    const tr = win.__elamanTranslateLocation(raw, 'tr');
    assertEqual(tr, 'Bişkek → Son-Göl → Taş-Rabat', 'Turkish Tash-Rabat route mismatch');
  });

  testCase('i18n', 'Strict tourism glossary: Hotel, Yurt, and Breakfast translate properly (No transliterations)', () => {
    const rawLookup = win.elamanI18n.rawLookup;
    
    // Мейманкана -> Hotel (never 'meimankana')
    const meimanEn = rawLookup('Мейманкана', 'en');
    assert(meimanEn && meimanEn.toLowerCase() !== 'meimankana', `Мейманкана transliterated to: ${meimanEn}`);
    
    // Боз үй -> Yurt
    const yurtEn = rawLookup('Боз үй', 'en');
    assert(yurtEn && yurtEn.toLowerCase() === 'yurt', `Боз үй expected 'Yurt', got: ${yurtEn}`);

    // Бишкек шаары -> Bishkek city (never 'Bishkek shaary')
    const bishkekEn = rawLookup('Бишкек шаары', 'en');
    assert(bishkekEn && !bishkekEn.toLowerCase().includes('shaary'), `Бишкек шаары transliterated to: ${bishkekEn}`);
  });

  testCase('i18n', 'Dynamic patterns: Duration, Discounts, and Group Sizes', () => {
    const rawLookup = win.elamanI18n.rawLookup;

    assertEqual(rawLookup('5 days', 'ru'), '5 дней', 'Duration 5 days RU');
    assertEqual(rawLookup('5 days', 'ky'), '5 күн', 'Duration 5 days KY');
    assertEqual(rawLookup('5 days', 'tr'), '5 gün', 'Duration 5 days TR');

    assertEqual(rawLookup('🔥 15% OFF', 'ru'), '🔥 Скидка 15%', 'Discount RU');
    assertEqual(rawLookup('🔥 15% OFF', 'ky'), '🔥 15% Арзандатуу', 'Discount KY');
    assertEqual(rawLookup('🔥 15% OFF', 'tr'), '🔥 %15 İndirim', 'Discount TR');

    assertEqual(rawLookup('Up to 5 persons', 'ru'), 'До 5 чел.', 'Group size RU');
    assertEqual(rawLookup('Up to 5 persons', 'ky'), '5 адамга чейин', 'Group size KY');
    assertEqual(rawLookup('Up to 5 persons', 'tr'), 'En fazla 5 kişi', 'Group size TR');
  });

  // ══════════════════════════════════════════════════════════════════════════
  // SUITE 2: BACKEND LIVE REST API VERIFICATION
  // ══════════════════════════════════════════════════════════════════════════
  console.log(`\n${c.bold}${c.magenta}▶ SUITE 2: Backend Live REST API & Data Integrity${c.reset}`);

  let siteSettings = {};
  await asyncTestCase('API', 'GET /settings/ returns valid branding and Gemini AI configuration', async () => {
    const res = await fetch(`${API_BASE_URL}/settings/`);
    assert(res.ok, `HTTP ${res.status}: ${res.statusText}`);
    siteSettings = await res.json();
    assert(typeof siteSettings === 'object', 'Settings must be a JSON object');
    assert(siteSettings.gemini_model === 'gemini-3.5-flash', `Expected gemini_model 'gemini-3.5-flash', got '${siteSettings.gemini_model}'`);
    assert(Boolean(siteSettings.gemini_api_key), 'gemini_api_key must be configured in settings');
  });

  let toursList = [];
  await asyncTestCase('API', 'GET /tours/?active_only=true returns active tours with pricing & location summary', async () => {
    const res = await fetch(`${API_BASE_URL}/tours/?active_only=true&sort=bestselling`);
    assert(res.ok, `HTTP ${res.status}: ${res.statusText}`);
    toursList = await res.json();
    assert(Array.isArray(toursList) && toursList.length > 0, 'Tours list must not be empty');

    const firstTour = toursList[0];
    assert(Boolean(firstTour.title), 'Tour must have a title');
    assert(Number(firstTour.price) > 0, 'Tour must have a price > 0');
    assert(firstTour.currency === 'USD', `Expected currency 'USD', got '${firstTour.currency}'`);
    assert(typeof firstTour.effective_price === 'number', 'Tour must have effective_price calculated');
  });

  await asyncTestCase('API', 'GET /reviews/ returns 200 OK and valid reviews array schema', async () => {
    const res = await fetch(`${API_BASE_URL}/reviews/`);
    assert(res.ok, `HTTP ${res.status}: ${res.statusText}`);
    const reviews = await res.json();
    assert(Array.isArray(reviews), 'Reviews response must be an array');
    if (reviews.length > 0) {
      const sampleRev = reviews[0];
      assert(Boolean(sampleRev.author_name), 'Review must have author_name');
      assert(Boolean(sampleRev.comment || sampleRev.text), 'Review must have comment');
      assert(typeof sampleRev.rating === 'number' && sampleRev.rating >= 1 && sampleRev.rating <= 5, 'Rating must be 1-5');
    }
  });

  await asyncTestCase('API', 'GET /team-members/ returns guides with language badges & bios', async () => {
    const res = await fetch(`${API_BASE_URL}/team-members/`);
    assert(res.ok, `HTTP ${res.status}: ${res.statusText}`);
    const team = await res.json();
    assert(Array.isArray(team) && team.length > 0, 'Team members must not be empty');

    const sampleMember = team[0];
    assert(Boolean(sampleMember.name), 'Team member must have name');
    assert(Boolean(sampleMember.role), 'Team member must have role');
  });

  await asyncTestCase('API', 'GET /translations/custom returns 4-language dictionary with Central Asia terms', async () => {
    const res = await fetch(`${API_BASE_URL}/translations/custom`);
    assert(res.ok, `HTTP ${res.status}: ${res.statusText}`);
    const custom = await res.json();
    assert(typeof custom === 'object', 'Custom translations must be a dictionary');
    assert(Object.keys(custom).length > 50, `Expected > 50 custom translations, found ${Object.keys(custom).length}`);

    // Verify key regional terms are present
    assert('Кыргызстан' in custom, 'Кыргызстан missing from custom translations');
    assert('Ысык-Көл' in custom || 'Issyk-Kul' in custom, 'Issyk-Kul missing from custom translations');
  });

  // ══════════════════════════════════════════════════════════════════════════
  // SUITE 3: PUBLIC WEB PAGES, RESPONSIVENESS & DOM SCRIPTS
  // ══════════════════════════════════════════════════════════════════════════
  console.log(`\n${c.bold}${c.magenta}▶ SUITE 3: Public Web Pages, Read-More Toggle & DOM Scripts${c.reset}`);

  const requiredHtmlPages = [
    'index.html',
    'tours.html',
    'tour.html',
    'group-tours.html',
    'private-tours.html',
    'destinations.html',
    'attractions.html',
    'dream-tour.html',
  ];

  for (const pageName of requiredHtmlPages) {
    testCase('HTML', `Public page ${pageName} exists and has valid markup`, () => {
      const filePath = path.join(ROOT_DIR, pageName);
      assert(fs.existsSync(filePath), `File ${pageName} is missing`);
      const content = fs.readFileSync(filePath, 'utf8');
      assert(content.includes('<!DOCTYPE html>'), `${pageName} missing DOCTYPE`);
      assert(content.includes('translations.js'), `${pageName} must include translations.js`);
      assert(content.includes('style.css'), `${pageName} must link style.css`);
    });
  }

  testCase('UX', 'index.html contains Read-More / Read-Less toggle logic for long reviews (User Request 8)', () => {
    const indexContent = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    assert(indexContent.includes('toggleReviewExpand'), 'toggleReviewExpand function missing from index.html');
    assert(indexContent.includes('review-read-more-btn'), 'review-read-more-btn class missing from index.html');
    assert(indexContent.includes('isLong = commentText.length > 210'), 'Character threshold > 210 missing');
    assert(indexContent.includes('Кененирээк') || indexContent.includes('READ_MORE_I18N'), 'Read more multi-language labels missing');
  });

  testCase('UX', 'index.html translates route location chains on tour cards', () => {
    const indexContent = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    assert(indexContent.includes('getTourLocation'), 'getTourLocation function missing from index.html');
    assert(indexContent.includes('__elamanTranslateLocation'), '__elamanTranslateLocation call missing from getTourLocation');
  });

  testCase('Branding', 'Favicon and Site Logo handlers exist across public pages', () => {
    const translationsContent = fs.readFileSync(path.join(ROOT_DIR, 'translations.js'), 'utf8');
    assert(translationsContent.includes('updateAllLogosOnPage'), 'updateAllLogosOnPage missing in translations.js');
    assert(translationsContent.includes('updateAllWhatsAppLinks'), 'updateAllWhatsAppLinks missing in translations.js');
  });

  // ══════════════════════════════════════════════════════════════════════════
  // SUITE 4: ADMIN CRM PANEL & BUILD INTEGRITY
  // ══════════════════════════════════════════════════════════════════════════
  console.log(`\n${c.bold}${c.magenta}▶ SUITE 4: Admin CRM Panel, Vite Build & Auto-Translate Integrations${c.reset}`);

  testCase('Admin', 'Admin Settings page has tab 11 for Gemini AI configuration', () => {
    const settingsPage = fs.readFileSync(
      path.join(ROOT_DIR, 'frontend/src/pages/admin/AdminSettingsPage.jsx'),
      'utf8'
    );
    assert(settingsPage.includes('Gemini AI (Авто-которуу)'), 'Tab 11 Gemini AI missing in AdminSettingsPage');
    assert(settingsPage.includes('/translations/test-gemini'), 'Test Gemini endpoint call missing');
    assert(settingsPage.includes('gemini-3.5-flash'), 'Gemini 3.5 Flash model option missing');
  });

  testCase('Admin', 'Admin Tours Page triggers auto-translate with force=true', () => {
    const toursPage = fs.readFileSync(
      path.join(ROOT_DIR, 'frontend/src/pages/admin/AdminToursPage.jsx'),
      'utf8'
    );
    assert(toursPage.includes('autoTranslateBatch(texts, activeLangTab, API_URL, true)'), 'AdminToursPage must pass force=true to autoTranslateBatch');
    assert(toursPage.includes('Gemini AI'), 'Notice mentioning Gemini AI missing');
  });

  testCase('Admin', 'Admin Tour Details Page triggers auto-translate with force=true', () => {
    const tourDetailsPage = fs.readFileSync(
      path.join(ROOT_DIR, 'frontend/src/pages/admin/AdminTourDetailsPage.jsx'),
      'utf8'
    );
    assert(tourDetailsPage.includes('autoTranslateBatch(textList, activeLangTab, API_URL, true)'), 'AdminTourDetailsPage must pass force=true to autoTranslateBatch');
  });

  testCase('Admin', 'Frontend compiles via Vite with 0 syntax or bundle errors', () => {
    const buildOutput = execSync('npm --prefix frontend run build', {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert(buildOutput.includes('built in'), 'Vite build did not report successful completion');
    const distHtml = path.join(ROOT_DIR, 'frontend/dist/index.html');
    assert(fs.existsSync(distHtml), 'frontend/dist/index.html was not generated');
  });

  // ══════════════════════════════════════════════════════════════════════════
  // SUMMARY REPORT
  // ══════════════════════════════════════════════════════════════════════════
  console.log(`\n${c.bold}${c.cyan}══════════════════════════════════════════════════════════════════${c.reset}`);
  console.log(`${c.bold}E2E TEST RUN SUMMARY:${c.reset}`);
  console.log(`  Total Test Cases:    ${c.bold}${totalTests}${c.reset}`);
  console.log(`  Passed:              ${c.bold}${c.green}${passedTests}${c.reset}`);
  console.log(`  Failed:              ${failedTests > 0 ? c.bold + c.red : c.green}${failedTests}${c.reset}`);
  console.log(`${c.bold}${c.cyan}══════════════════════════════════════════════════════════════════${c.reset}`);

  if (failedTests > 0) {
    console.log(`\n${c.bold}${c.red}FAILURES REPORT:${c.reset}`);
    for (const fail of failures) {
      console.log(`  ${c.red}✖ ${fail.label}${c.reset}`);
      console.log(`    ${fail.error}\n`);
    }
    process.exit(1);
  } else {
    console.log(`\n${c.bold}${c.green}🎉 ALL ${totalTests} E2E TESTS PASSED SUCCESSFULLY WITH 100% SUCCESS RATE!${c.reset}\n`);
    process.exit(0);
  }
}

runAllSuites().catch((err) => {
  console.error('Fatal E2E test runner error:', err);
  process.exit(1);
});
