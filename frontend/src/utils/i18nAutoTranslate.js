// ============================================================================
// ELAMAN TRAVEL — HYBRID AUTO-TRANSLATION & GLOSSARY UTILITY FOR ADMIN PANEL
// Supports: EN (English), RU (Russian), KY (Kyrgyz), TR (Turkish)
// ============================================================================

import { API_BASE_URL } from '../config/api'

export const LANG_TABS = [
  { code: 'ky', label: 'Кыргызча', flag: '🇰🇬', badge: 'KG' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', badge: 'RU' },
  { code: 'en', label: 'English', flag: '🇬🇧', badge: 'EN' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', badge: 'TR' },
]

export const TOURISM_GLOSSARY = [
  {
    en: 'Issyk-Kul',
    ru: 'Иссык-Куль',
    ky: 'Ысык-Көл',
    tr: 'Issık Göl',
    variants: ['ысык-көл', 'ысык көл', 'иссык-куль', 'иссык куль', 'issyk-kul', 'issyk kul', 'issık göl'],
  },
  {
    en: 'Song-Kul',
    ru: 'Сон-Куль',
    ky: 'Соң-Көл',
    tr: 'Son-Göl',
    variants: ['соң-көл', 'сон-көл', 'сон-куль', 'сон куль', 'son-kul', 'song-kul', 'son-göl'],
  },
  {
    en: 'Sary-Chelek',
    ru: 'Сары-Челек',
    ky: 'Сары-Челек',
    tr: 'Sarı-Çelek',
    variants: ['сары-челек', 'sary-chelek', 'sarı-çelek'],
  },
  {
    en: 'Ala-Archa',
    ru: 'Ала-Арча',
    ky: 'Ала-Арча',
    tr: 'Ala-Arça',
    variants: ['ала-арча', 'ala-archa', 'ala-arça'],
  },
  {
    en: 'Jeti-Oguz',
    ru: 'Джети-Огуз',
    ky: 'Жети-Өгүз',
    tr: 'Ceti-Ögüz',
    variants: ['жети-өгүз', 'джети-огуз', 'jeti-oguz', 'dzheti-oguz', 'ceti-ögüz'],
  },
  {
    en: 'Kel-Suu',
    ru: 'Кель-Суу',
    ky: 'Кел-Суу',
    tr: 'Kel-Suu',
    variants: ['кел-суу', 'кель-суу', 'kel-suu'],
  },
  {
    en: 'Tash-Rabat',
    ru: 'Таш-Рабат',
    ky: 'Таш-Рабат',
    tr: 'Taş-Rabat',
    variants: ['таш-рабат', 'tash-rabat', 'taş-rabat'],
  },
  {
    en: 'Ala-Kul',
    ru: 'Ала-Куль',
    ky: 'Ала-Көл',
    tr: 'Ala-Kul',
    variants: ['ала-көл', 'ала-куль', 'ala-kul'],
  },
  {
    en: 'Altyn-Arashan',
    ru: 'Алтын-Арашан',
    ky: 'Алтын-Арашан',
    tr: 'Altın-Araşan',
    variants: ['алтын-арашан', 'altyn-arashan', 'altın-araşan'],
  },
  {
    en: 'Skazka Canyon',
    ru: 'Каньон Сказка',
    ky: 'Сказка каньону',
    tr: 'Masal (Skazka) Kanyonu',
    variants: ['сказка каньону', 'каньон сказка', 'skazka canyon'],
  },
  {
    en: 'Burana Tower',
    ru: 'Башня Бурана',
    ky: 'Бурана мунарасы',
    tr: 'Burana Kulesi',
    variants: ['бурана мунарасы', 'башня бурана', 'burana tower', 'burana kulesi'],
  },
  {
    en: 'Chon-Kemin',
    ru: 'Чон-Кемин',
    ky: 'Чоң-Кемин',
    tr: 'Çon-Kemin',
    variants: ['чоң-кемин', 'чон-кемин', 'chon-kemin', 'çon-kemin'],
  },
  {
    en: 'Barskoon',
    ru: 'Барскоон',
    ky: 'Барскоон',
    tr: 'Barskoon',
    variants: ['барскоон', 'barskoon'],
  },
  {
    en: 'Karakol',
    ru: 'Каракол',
    ky: 'Каракол',
    tr: 'Karakol',
    variants: ['каракол', 'karakol'],
  },
  {
    en: 'Cholpon-Ata',
    ru: 'Чолпон-Ата',
    ky: 'Чолпон-Ата',
    tr: 'Çolpon-Ata',
    variants: ['чолпон-ата', 'cholpon-ata', 'çolpon-ata'],
  },
  {
    en: 'Kochkor',
    ru: 'Кочкор',
    ky: 'Кочкор',
    tr: 'Koçkor',
    variants: ['кочкор', 'kochkor', 'koçkor'],
  },
  {
    en: 'Bokonbaevo',
    ru: 'Боконбаево',
    ky: 'Бөкөнбаев',
    tr: 'Bökonbayevo',
    variants: ['бөкөнбаев', 'боконбаево', 'bokonbaevo'],
  },
  {
    en: 'Arslanbob',
    ru: 'Арсланбоб',
    ky: 'Арсланбаб',
    tr: 'Arslanbob',
    variants: ['арсланбаб', 'арстанбап', 'арсланбоб', 'arslanbob'],
  },
  {
    en: 'Sulaiman-Too',
    ru: 'Сулайман-Тоо',
    ky: 'Сулайман-Тоо',
    tr: 'Süleyman Dağı',
    variants: ['сулайман-тоо', 'sulaiman-too', 'süleyman dağı'],
  },
  {
    en: 'Samarkand',
    ru: 'Самарканд',
    ky: 'Самарканд',
    tr: 'Semerkant',
    variants: ['самарканд', 'samarkand', 'semerkant'],
  },
  {
    en: 'Bukhara',
    ru: 'Бухара',
    ky: 'Бухара',
    tr: 'Buhara',
    variants: ['бухара', 'bukhara', 'buhara'],
  },
  {
    en: 'Tashkent',
    ru: 'Ташкент',
    ky: 'Ташкент',
    tr: 'Taşkent',
    variants: ['ташкент', 'tashkent', 'taşkent'],
  },
  {
    en: 'Charyn Canyon',
    ru: 'Чарынский каньон',
    ky: 'Чарын каньону',
    tr: 'Çarın Kanyonu',
    variants: ['чарын каньону', 'чарынский каньон', 'charyn canyon', 'çarın kanyonu'],
  },
  {
    en: 'Kolsai',
    ru: 'Кольсай',
    ky: 'Көлсай',
    tr: 'Kolsay',
    variants: ['көлсай', 'кольсай', 'kolsai', 'kolsay'],
  },
  {
    en: 'Kaindy',
    ru: 'Каинды',
    ky: 'Кайыңды',
    tr: 'Kayındı',
    variants: ['кайыңды', 'каинды', 'kaindy', 'kayındı'],
  },
  {
    en: 'Hotel',
    ru: 'Гостиница',
    ky: 'Мейманкана',
    tr: 'Otel',
    variants: ['мейманкана', 'meimankana'],
  },
  {
    en: 'Guesthouse',
    ru: 'Гостевой дом',
    ky: 'Конок үйү',
    tr: 'Konukevi',
    variants: ['конок үйү', 'конок үй', 'конок уйу', 'конок уй', 'guest house', 'guesthouse'],
  },
  {
    en: 'Yurt',
    ru: 'Юрта',
    ky: 'Боз үй',
    tr: 'Yurt',
    variants: ['боз үй', 'боз уй', 'yurt', 'юрта'],
  },
  {
    en: 'Yurt camp',
    ru: 'Юрточный лагерь',
    ky: 'Боз үй лагери',
    tr: 'Yurt kampı',
    variants: ['боз үй лагери', 'боз уй лагери', 'yurt camp', 'юрточный лагерь'],
  },
  {
    en: 'Trekking / Hiking',
    ru: 'Пеший поход',
    ky: 'Жөө жүрүш',
    tr: 'Doğa yürüyüşü',
    variants: ['жөө жүрүш', 'жөө журуш', 'hiking', 'trekking'],
  },
  {
    en: 'Horseback riding',
    ru: 'Конная прогулка',
    ky: 'Ат минүү',
    tr: 'At binme',
    variants: ['ат минүү', 'ат минуу', 'horseback riding'],
  },
  {
    en: 'Breakfast',
    ru: 'Завтрак',
    ky: 'Таңкы тамак',
    tr: 'Kahvaltı',
    variants: ['таңкы тамак', 'танкы тамак'],
  },
  {
    en: 'Lunch',
    ru: 'Обед',
    ky: 'Түшкү тамак',
    tr: 'Öğle yemeği',
    variants: ['түшкү тамак', 'тушку тамак'],
  },
  {
    en: 'Dinner',
    ru: 'Ужин',
    ky: 'Кечки тамак',
    tr: 'Akşam yemeği',
    variants: ['кечки тамак'],
  },
]

export function detectSourceLanguage(text) {
  const s = String(text || '').toLowerCase()
  if (/[өүң]/.test(s)) return 'ky'
  if (/[ğşıç]/.test(s)) return 'tr'
  if (/[а-яё]/i.test(s)) {
    if (/(жана|менен|үчүн|шаары|шаар|көлү|көл|тоолору|тоо|капчыгайы|капчыгай|туру|тур|боюнча|кооз|күн|саякат|саякаттоо|мейманкана|конок|боз үй|жайлоо|нарын|талас|баткен|ош|чуй|чүй|тамак|жөө|жүрүш|ат|минүү|айыл|район|району|облус|облусу)/i.test(s)) {
      return 'ky'
    }
    if (/(кана|дагы|деги|догу|дөгү|шаары|району|облусу|айылы|көлү|капчыгайы|жайлоосу|ашуусу|чокусу)\b/i.test(s)) {
      return 'ky'
    }
    if (/\b(и|в|на|с|по|для|о|об|от|до|из|к|не|что|как|это|город|озеро|горы|ущелье|перевал|район|область|гостиница|отель|завтрак|обед|ужин)\b/i.test(s)) {
      return 'ru'
    }
    return 'ky'
  }
  return 'en'
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function applyGlossaryFixes(translatedText, targetLang, originalSourceText) {
  let result = String(translatedText || '')
  const srcLower = String(originalSourceText || '').toLowerCase()

  for (const item of TOURISM_GLOSSARY) {
    const matchedInSource = item.variants.some((v) => srcLower.includes(v))
    if (matchedInSource) {
      const targetTerm = item[targetLang] || item.en
      for (const v of item.variants) {
        const re = new RegExp(escapeRegExp(v), 'gi')
        if (re.test(result)) {
          result = result.replace(re, targetTerm)
        }
      }
    }
  }

  // Structural tourism terms post-fixes
  if (targetLang === 'en') {
    result = result.replace(/\bmeimankana\b/gi, 'Hotel')
    result = result.replace(/\b([A-Za-z\-]+)\s+shaary\b/gi, '$1 city')
    result = result.replace(/\b([A-Za-z\-]+)\s+rayonu\b/gi, '$1 district')
    result = result.replace(/\b([A-Za-z\-]+)\s+oblusu\b/gi, '$1 region')
    if (srcLower.includes('боз үй') || srcLower.includes('боз уй')) {
      result = result.replace(/\bgray house\b/gi, 'Yurt')
    }
  } else if (targetLang === 'ru') {
    result = result.replace(/\bмейманкана\b/gi, 'Гостиница')
    result = result.replace(/\b([А-Яа-яЁё\-]+)\s+шаары\b/gi, 'город $1')
    result = result.replace(/\b([А-Яа-яЁё\-]+)\s+району\b/gi, '$1 район')
    if (srcLower.includes('боз үй') || srcLower.includes('боз уй')) {
      result = result.replace(/\bсерый дом\b/gi, 'Юрта')
    }
  } else if (targetLang === 'tr') {
    result = result.replace(/\bmeimankana\b/gi, 'Otel')
    result = result.replace(/\b([A-Za-z\-]+)\s+shaary\b/gi, '$1 şehri')
    result = result.replace(/\b([A-Za-z\-]+)\s+rayonu\b/gi, '$1 bölgesi')
    if (srcLower.includes('боз үй') || srcLower.includes('боз уй')) {
      result = result.replace(/\bgri ev\b/gi, 'Yurt')
    }
  }

  return result
}

export async function autoTranslateBatch(texts, sourceLang = null, apiUrl = API_BASE_URL, force = true) {
  if (!Array.isArray(texts)) return {}
  const cleanTexts = Array.from(
    new Set(
      texts
        .map((t) => (typeof t === 'string' ? t.trim() : ''))
        .filter((t) => Boolean(t))
    )
  )
  if (cleanTexts.length === 0) return {}

  const response = await fetch(`${apiUrl}/translations/auto-translate`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      texts: cleanTexts,
      force: Boolean(force),
      ...(sourceLang ? { source_lang: sourceLang } : {}),
    }),
  })

  if (response.status === 401 || response.status === 403) {
    throw new Error('Admin oturumu geçersiz veya yetkiniz yok (401/403). Lütfen tekrar giriş yapın.')
  }

  if (!response.ok) {
    let detail = ''
    try {
      const errJson = await response.json()
      detail = errJson.detail || errJson.message || ''
    } catch {
      // ignore JSON parsing error
    }
    throw new Error(detail || `Котормо кызматы жеткиликсиз болду (HTTP ${response.status})`)
  }

  const data = await response.json()
  if (!data || typeof data.translations !== 'object' || data.translations === null) {
    throw new Error('Котормо серверинен жараксыз жооп келди.')
  }

  return data.translations
}

export async function autoTranslateToFourLangs(text, existingEntry = null, sourceLang = null, apiUrl = API_BASE_URL) {
  const clean = String(text || '').trim()
  if (!clean) {
    return { en: '', ru: '', ky: '', tr: '' }
  }

  // If existingEntry already has all 4 languages populated with non-empty text, return them immediately
  if (
    existingEntry &&
    typeof existingEntry === 'object' &&
    ['en', 'ru', 'ky', 'tr'].every((k) => (existingEntry[k] || '').trim())
  ) {
    return {
      en: existingEntry.en.trim(),
      ru: existingEntry.ru.trim(),
      ky: existingEntry.ky.trim(),
      tr: existingEntry.tr.trim(),
    }
  }

  const translationsMap = await autoTranslateBatch([clean], sourceLang, apiUrl)
  const entry = translationsMap[clean] || {}

  const effectiveSrc = (sourceLang || detectSourceLanguage(clean)).toLowerCase()

  return {
    en: (existingEntry?.en?.trim()) || entry.en || (effectiveSrc === 'en' ? clean : ''),
    ru: (existingEntry?.ru?.trim()) || entry.ru || (effectiveSrc === 'ru' ? clean : ''),
    ky: (existingEntry?.ky?.trim()) || entry.ky || (effectiveSrc === 'ky' ? clean : ''),
    tr: (existingEntry?.tr?.trim()) || entry.tr || (effectiveSrc === 'tr' ? clean : ''),
  }
}

/**
 * Strictly verifies and retrieves the custom translations map from the server.
 * Returns { verified: true, map: { ... } } ONLY if the server responded successfully
 * and the custom_translations value was actually retrieved and parsed.
 * Never treats an empty response from a failed or unverified request as a valid map.
 */
export async function fetchVerifiedCustomTranslations(apiUrl = API_BASE_URL) {
  // 1. First try the dedicated /translations/custom endpoint
  try {
    const resCust = await fetch(`${apiUrl}/translations/custom`, { credentials: 'include' })
    if (resCust.ok) {
      const dataCust = await resCust.json()
      if (dataCust && typeof dataCust === 'object' && !Array.isArray(dataCust)) {
        if (Object.keys(dataCust).length > 0) {
          return { verified: true, map: dataCust, source: '/translations/custom' }
        }
      }
    }
  } catch (err) {
    console.warn('Could not verify translations from /translations/custom:', err)
  }

  // 2. Check /settings/ to retrieve custom_translations setting row
  try {
    const resSettings = await fetch(`${apiUrl}/settings/`, { credentials: 'include' })
    if (!resSettings.ok) {
      return {
        verified: false,
        map: null,
        error: `Сервердин жөндөөлөр кызматы жооп берген жок (HTTP ${resSettings.status})`,
      }
    }
    const settingsData = await resSettings.json()
    if (!settingsData || typeof settingsData !== 'object') {
      return {
        verified: false,
        map: null,
        error: 'Серверден жөндөөлөр жараксыз форматта келди',
      }
    }

    // Verify response authenticity (check for standard settings keys)
    const isAuthentic = Boolean(
      settingsData.site_title || settingsData.phone || settingsData.whatsapp || ('custom_translations' in settingsData)
    )
    if (!isAuthentic) {
      return {
        verified: false,
        map: null,
        error: 'Сервердин жөндөөлөр базасы тастыкталган жок',
      }
    }

    if (typeof settingsData.custom_translations === 'string') {
      const raw = settingsData.custom_translations.trim()
      if (!raw || raw === '{}') {
        return { verified: true, map: {}, source: '/settings/' }
      }
      try {
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return { verified: true, map: parsed, source: '/settings/' }
        }
        return {
          verified: false,
          map: null,
          error: 'Сервердеги custom_translations JSON форматы бузулган',
        }
      } catch (parseErr) {
        return {
          verified: false,
          map: null,
          error: `custom_translations JSON парсинг катасы: ${parseErr.message}`,
        }
      }
    } else if (settingsData.custom_translations && typeof settingsData.custom_translations === 'object') {
      return { verified: true, map: settingsData.custom_translations, source: '/settings/' }
    } else if (!('custom_translations' in settingsData)) {
      // Authentic settings, but no custom_translations key yet saved
      return { verified: true, map: {}, source: '/settings/initial' }
    }
  } catch (err) {
    return {
      verified: false,
      map: null,
      error: `Серверге туташуу катасы: ${err.message}`,
    }
  }

  return {
    verified: false,
    map: null,
    error: 'Учурдагы котормолорду серверден тастыктоо мүмкүн болгон жок',
  }
}

export async function loadCustomTranslationsMap(apiUrl = API_BASE_URL) {
  const result = await fetchVerifiedCustomTranslations(apiUrl)
  if (result.verified && result.map) {
    return result.map
  }
  return {}
}

export async function saveCustomTranslationsMap(apiUrl = API_BASE_URL, newEntries = {}) {
  try {
    const cleanedMap = {}
    for (const [rawKey, langMap] of Object.entries(newEntries || {})) {
      const key = String(rawKey || '').trim()
      if (!key || !langMap || typeof langMap !== 'object') continue
      const entry = {
        en: String(langMap.en || '').trim(),
        ru: String(langMap.ru || '').trim(),
        ky: String(langMap.ky || '').trim(),
        tr: String(langMap.tr || '').trim(),
      }
      cleanedMap[key] = entry
      // Also index by each translated variant so lookup works regardless of which language is stored in DB
      for (const variant of Object.values(entry)) {
        if (variant && !cleanedMap[variant]) {
          cleanedMap[variant] = entry
        }
      }
    }

    if (Object.keys(cleanedMap).length === 0) {
      return await loadCustomTranslationsMap(apiUrl)
    }

    // ── 1. PREFERRED: Authenticated atomic backend /translations/save ──
    // Merges atomically on server side with zero risk of wiping existing entries
    let saveRes = null
    let saveNetworkError = null
    try {
      saveRes = await fetch(`${apiUrl}/translations/save`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ translations: cleanedMap }),
      })
    } catch (netErr) {
      saveNetworkError = netErr
      console.warn('/translations/save network error, evaluating verified fallback:', netErr)
    }

    if (saveRes) {
      if (saveRes.status === 401 || saveRes.status === 403) {
        throw new Error('Admin oturumu geçersiz veya yetkiniz yok (401/403). Lütfen tekrar giriş yapın.')
      }
      if (saveRes.ok) {
        // Atomic save succeeded!
        return await loadCustomTranslationsMap(apiUrl)
      }
    }

    // ── 2. FALLBACK: /settings/bulk with STRICT DATA INTEGRITY VERIFICATION ──
    // RULE 1: Never treat an empty object returned by loadCustomTranslationsMap() as successfully loaded.
    // RULE 2: Verify that existing custom_translations was actually retrieved and parsed from DB.
    // RULE 3: If existing map cannot be verified, STOP immediately — NEVER send an incomplete map to /settings/bulk!
    // RULE 4: Preserve all unrelated translation entries by merging onto verified existing map.
    const verification = await fetchVerifiedCustomTranslations(apiUrl)

    if (!verification.verified || verification.map === null) {
      const reason = verification.error || saveNetworkError?.message || 'Серверден котормо базасы тастыкталган жок'
      throw new Error(
        `Котормолорду сактоо токтотулду: учурдагы котормолор базасы серверден тастыкталган жок (${reason}). Бар болгон котормолорду жоготпоо үчүн сактоо токтотулду.`
      )
    }

    const verifiedExistingMap = verification.map
    const merged = { ...verifiedExistingMap, ...cleanedMap }

    // Final safety assertion: never send a truncated/reduced map
    if (Object.keys(merged).length < Object.keys(verifiedExistingMap).length) {
      throw new Error(
        'Котормолорду сактоо токтотулду: котормолор базасынын көлөмү азайып кетүү коркунучу бар. Бар болгон маалыматтарды коргоо үчүн сактоо токтотулду.'
      )
    }

    const bulkRes = await fetch(`${apiUrl}/settings/bulk`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        settings: {
          custom_translations: JSON.stringify(merged),
        },
      }),
    })

    if (bulkRes.status === 401 || bulkRes.status === 403) {
      throw new Error('Admin oturumu geçersiz veya yetkiniz yok (401/403). Lütfen tekrar giriş yapın.')
    }

    if (!bulkRes.ok) {
      throw new Error(`Котормолорду сактоо оңушсуз болду (HTTP ${bulkRes.status})`)
    }

    return merged
  } catch (err) {
    console.error('Could not save custom_translations:', err)
    throw err
  }
}
