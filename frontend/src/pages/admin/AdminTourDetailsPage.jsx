

import { useEffect, useState, useMemo } from 'react'

import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'

import { ArrowLeft, Plus, Trash2, Save, RefreshCw, Upload, ChevronLeft, ChevronRight, X, Navigation, Globe, Check, Sparkles, Link2 } from 'lucide-react'
import {
  LANG_TABS,
  autoTranslateBatch,
  autoTranslateToFourLangs,
  loadCustomTranslationsMap,
  saveCustomTranslationsMap,
} from '../../utils/i18nAutoTranslate'
import AdminRouteMapBuilder from '../../components/admin/AdminRouteMapBuilder'
import { API_BASE_URL } from '../../config/api'

const API_URL = API_BASE_URL

const PRESET_DESTINATIONS = [
  { label: '— Тизмеден тандаңыз —', name: '', city: '', lat: null, lng: null },
  { label: '📍 Бишкек шаары (Борбор)', name: 'Бишкек шаары', city: 'Бишкек / Чүй', lat: 42.8746, lng: 74.5698 },
  { label: '✈️ «Манас» эл аралык аэропорту', name: 'Манас аэропорту', city: 'Чүй облусу', lat: 43.0611, lng: 74.4776 },
  { label: '🌲 Ала-Арча улуттук паркы', name: 'Ала-Арча капчыгайы', city: 'Чүй облусу', lat: 42.6467, lng: 74.4833 },
  { label: '🏰 Бурана мунарасы', name: 'Бурана мунарасы', city: 'Чүй (Токмок)', lat: 42.7470, lng: 75.2500 },
  { label: '🏞️ Чоң-Кемин капчыгайы', name: 'Чоң-Кемин улуттук паркы', city: 'Чүй облусу', lat: 42.7833, lng: 76.0500 },
  { label: '🌊 Балыкчы шаары (Көл башы)', name: 'Балыкчы шаары', city: 'Ысык-Көл облусу', lat: 42.4600, lng: 76.1800 },
  { label: '🏖️ Чолпон-Ата шаары (Ысык-Көл)', name: 'Чолпон-Ата шаары', city: 'Ысык-Көл облусу', lat: 42.6500, lng: 77.0800 },
  { label: '🏛️ Рух Ордо маданий борбору', name: 'Рух Ордо комплекси', city: 'Чолпон-Ата', lat: 42.6480, lng: 77.0900 },
  { label: '🌲 Григорьевка капчыгайы', name: 'Григорьевка капчыгайы', city: 'Ысык-Көл облусу', lat: 42.7300, lng: 77.4500 },
  { label: '🏔️ Каракол шаары', name: 'Каракол шаары', city: 'Ысык-Көл облусу', lat: 42.4907, lng: 78.3936 },
  { label: '⛷️ Каракол тоо-лыжа базасы', name: 'Каракол лыжа базасы', city: 'Каракол', lat: 42.4167, lng: 78.5000 },
  { label: '🪨 Жети-Өгүз капчыгайы (Жарылган жүрөк)', name: 'Жети-Өгүз капчыгайы', city: 'Ысык-Көл облусу', lat: 42.3314, lng: 78.2389 },
  { label: '♨️ Алтын-Арашан капчыгайы (Ысык булактар)', name: 'Алтын-Арашан', city: 'Ысык-Көл облусу', lat: 42.3700, lng: 78.6000 },
  { label: '💎 Ала-Көл бийик тоолуу көлү', name: 'Ала-Көл көлү', city: 'Ысык-Көл облусу', lat: 42.3167, lng: 78.5333 },
  { label: '🌊 Барскоон шаркыратмасы', name: 'Барскоон капчыгайы', city: 'Ысык-Көл облусу', lat: 42.1583, lng: 77.6000 },
  { label: '🏜️ «Сказка» каньону', name: 'Сказка каньону', city: 'Ысык-Көл (Тосор)', lat: 42.1580, lng: 77.3600 },
  { label: '🦅 Бөкөнбаев айылы (Бүркүтчүлөр)', name: 'Бөкөнбаев айылы', city: 'Ысык-Көл облусу', lat: 42.1000, lng: 76.9800 },
  { label: '🧶 Кочкор айылы (Шырдак, кол өнөрчүлүк)', name: 'Кочкор айылы', city: 'Нарын облусу', lat: 42.2167, lng: 75.7500 },
  { label: '⛺ Сон-Көл жайлоосу жана көлү', name: 'Сон-Көл көлү', city: 'Нарын облусу', lat: 41.8333, lng: 75.1500 },
  { label: '🏔️ Нарын шаары', name: 'Нарын шаары', city: 'Нарын облусу', lat: 41.4287, lng: 75.9911 },
  { label: '🏰 Таш-Рабат кербен сарайы (Жибек Жолу)', name: 'Таш-Рабат тарыхый комплекси', city: 'Нарын облусу (Ат-Башы)', lat: 41.0833, lng: 75.2833 },
  { label: '💎 Кел-Суу керемет көлү', name: 'Кел-Суу көлү', city: 'Нарын облусу (Ак-Сай)', lat: 40.6700, lng: 76.4000 },
  { label: '⛰️ Ош шаары (Сулайман-Тоо)', name: 'Сулайман-Тоо / Ош шаары', city: 'Ош облусу', lat: 40.5139, lng: 72.8161 },
  { label: '🏛️ Өзгөн тарыхый мунарасы', name: 'Өзгөн тарыхый комплекси', city: 'Ош облусу', lat: 40.7667, lng: 73.3000 },
  { label: '🏙️ Жалал-Абад шаары', name: 'Жалал-Абад шаары', city: 'Жалал-Абад облусу', lat: 40.9333, lng: 72.9833 },
  { label: '🌰 Арсланбаб жаңгак токою жана шаркыратмасы', name: 'Арсланбаб жаңгак токою', city: 'Жалал-Абад облусу', lat: 41.3361, lng: 72.9278 },
  { label: '🌿 Сары-Челек биосфералык коругу', name: 'Сары-Челек көлү', city: 'Жалал-Абад облусу (Аксы)', lat: 41.8703, lng: 71.9794 },
  { label: '🏹 Талас шаары (Манас Ордо)', name: 'Манас Ордо комплекси', city: 'Талас облусу', lat: 42.5228, lng: 72.2428 },
  { label: '🌺 Баткен шаары (Айгүл тоо)', name: 'Баткен шаары', city: 'Баткен облусу', lat: 40.0553, lng: 70.8197 },
  { label: '🕌 Самарканд (Регистан аянты)', name: 'Самарканд шаары', city: 'Өзбекстан', lat: 39.6542, lng: 66.9597 },
  { label: '🕌 Бухара эски шаары', name: 'Бухара шаары', city: 'Өзбекстан', lat: 39.7747, lng: 64.4286 },
  { label: '🏙️ Ташкент шаары', name: 'Ташкент шаары', city: 'Өзбекстан', lat: 41.2995, lng: 69.2401 },
  { label: '🍎 Алматы шаары / Медеу', name: 'Алматы шаары', city: 'Казакстан', lat: 43.2220, lng: 76.8512 },
  { label: '🌲 Көлсай жана Кайыңды көлдөрү', name: 'Көлсай көлдөрү', city: 'Казакстан', lat: 42.9800, lng: 78.3200 },
  { label: '🏜️ Чарын каньону', name: 'Чарын каньону', city: 'Казакстан', lat: 43.3500, lng: 79.0800 },
]

function findPresetCoordinates(name, city) {
  const query = `${name || ''} ${city || ''}`.toLowerCase()
  for (const item of PRESET_DESTINATIONS) {
    if (!item.lat || !item.lng) continue
    const kName = item.name.toLowerCase()
    const kLabel = item.label.toLowerCase()
    if (kName && (query.includes(kName) || kName.includes(query))) return [item.lat, item.lng]
    if (kLabel && query.includes(kLabel)) return [item.lat, item.lng]
  }
  return null
}

const emptyDetails = () => ({

  country: '',
  category: 'Group Tour',

  group_size: 'Up to 10 persons',

  difficulty: 'Easy',

  season: 'Year-round',

  overview_description: '',

  hero_image: '',

  overview_image: '',

  days: [],

  locations: [],

  inclusions: [],

  exclusions: [],

  extra_services: [],

})

const inputClass =
  'w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition'

function Section({ title, children }) {
  return (
    <section className="space-y-5 rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
      <h3 className="text-base sm:text-lg font-bold font-heading text-gray-900 border-b border-gray-100 pb-3">{title}</h3>
      {children}
    </section>
  )
}


function Field({ label, value, onChange, placeholder = '', type = 'text' }) {

  return (

    <label className="block space-y-1.5">

      <span className="text-sm font-medium text-gray-700">{label}</span>

      <input

        className={inputClass}

        type={type}

        value={value ?? ''}

        placeholder={placeholder}

        onChange={(event) => onChange(event.target.value)}

      />

    </label>

  )

}

function SelectField({ label, value, onChange, options, required = false }) {
  const normalizedOptions = options.includes(value) || !value ? options : [value, ...options]
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <select className={inputClass} value={value ?? ''} required={required} onChange={(event) => onChange(event.target.value)}>
        {required && <option value="">Тандаңыз...</option>}
        {normalizedOptions.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  )
}

function TextField({ label, value, onChange, placeholder = '', rows = 3 }) {

  return (

    <label className="block space-y-1.5">

      <span className="text-sm font-medium text-slate-700">{label}</span>

      <textarea

        className={inputClass}

        rows={rows}

        value={value ?? ''}

        placeholder={placeholder}

        onChange={(event) => onChange(event.target.value)}

      />

    </label>

  )

}

export default function AdminTourDetailsPage() {

  const navigate = useNavigate()
  const { t, adminLang } = useAdminLang()

  const [searchParams] = useSearchParams()

  const [tours, setTours] = useState([])

  const [tourId, setTourId] = useState(searchParams.get('tourId') || '')

  const [details, setDetails] = useState(emptyDetails())

  const [loading, setLoading] = useState(false)

  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')

  const [notice, setNotice] = useState('')

  const [uploadingDay, setUploadingDay] = useState(null)

  const [uploadingDetailImage, setUploadingDetailImage] = useState('')

  const [deletingImage, setDeletingImage] = useState(null)
  const [selectedFiles, setSelectedFiles] = useState({})
  const [savedDayNumbers, setSavedDayNumbers] = useState([])
  const [departures, setDepartures] = useState([])
  const [loadingDepartures, setLoadingDepartures] = useState(false)
  const [savingDepartures, setSavingDepartures] = useState(false)
  const [expandedCoords, setExpandedCoords] = useState({})
  const [heroImageTab, setHeroImageTab] = useState('file')
  const [overviewImageTab, setOverviewImageTab] = useState('file')
  const [dayImageTabs, setDayImageTabs] = useState({})
  const [dayUrlInputs, setDayUrlInputs] = useState({})

  // Hybrid 4-Language Auto-Translate + Manual Review State for Tour Details
  const [activeLangTab, setActiveLangTab] = useState(adminLang === 'ru' || adminLang === 'tr' ? adminLang : 'ky')
  const [translatingDetails, setTranslatingDetails] = useState(false)
  const [detailsI18nMap, setDetailsI18nMap] = useState({})
  const [showTranslationsReview, setShowTranslationsReview] = useState(false)

  const currentTour = tours.find((t) => String(t.id) === String(tourId)) || null

  useEffect(() => {
    loadCustomTranslationsMap(API_URL).then((map) => {
      if (map) setDetailsI18nMap(map)
    })
  }, [tourId])

  function getDetailTranslation(rawText, langCode) {
    const key = String(rawText || '').trim()
    if (!key) return ''
    return detailsI18nMap[key]?.[langCode] || ''
  }

  function setDetailTranslation(rawText, langCode, newValue) {
    const key = String(rawText || '').trim()
    if (!key) return
    setDetailsI18nMap((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || { en: '', ru: '', ky: '', tr: '' }),
        [langCode]: newValue,
      },
    }))
  }

  function collectCurrentTourTexts(tour, tourDetails) {
    const set = new Set()
    if (tour?.title?.trim()) set.add(tour.title.trim())
    if (tour?.description?.trim()) set.add(tour.description.trim())
    if (tourDetails?.overview_description?.trim()) set.add(tourDetails.overview_description.trim())
    for (const d of tourDetails?.days || []) {
      if (d.title?.trim()) set.add(d.title.trim())
      if (d.description?.trim()) set.add(d.description.trim())
      if (d.accommodation?.trim()) set.add(d.accommodation.trim())
      if (Array.isArray(d.activities)) {
        d.activities.forEach((act) => {
          const cleanAct = String(act || '').trim()
          if (cleanAct) set.add(cleanAct)
        })
      }
    }
    for (const loc of tourDetails?.locations || []) {
      if (loc.name?.trim()) set.add(loc.name.trim())
      if (loc.city?.trim()) set.add(loc.city.trim())
      if (loc.description?.trim()) set.add(loc.description.trim())
    }
    for (const inc of tourDetails?.inclusions || []) {
      const cleanInc = String(inc || '').trim()
      if (cleanInc) set.add(cleanInc)
    }
    for (const exc of tourDetails?.exclusions || []) {
      const cleanExc = String(exc || '').trim()
      if (cleanExc) set.add(cleanExc)
    }
    for (const srv of tourDetails?.extra_services || []) {
      if (srv.title?.trim()) set.add(srv.title.trim())
      if (srv.description?.trim()) set.add(srv.description.trim())
    }
    return Array.from(set)
  }

  const relevantTourTexts = useMemo(() => {
    return collectCurrentTourTexts(currentTour, details)
  }, [currentTour, details])

  useEffect(() => {
    if (currentTour?.description?.trim() && !details.overview_description?.trim()) {
      setDetails((prev) => ({
        ...prev,
        overview_description: prev.overview_description?.trim() || currentTour.description.trim(),
      }))
    }
  }, [currentTour, details.overview_description])

  async function handleAutoTranslateAllDetails() {
    let effectiveOverview = (details.overview_description || '').trim()
    if (!effectiveOverview && currentTour?.description?.trim()) {
      effectiveOverview = currentTour.description.trim()
      setDetails((prev) => ({ ...prev, overview_description: effectiveOverview }))
    }

    const currentDetails = {
      ...details,
      overview_description: effectiveOverview,
    }
    const textList = collectCurrentTourTexts(currentTour, currentDetails)

    if (textList.length === 0) {
      setError(
        adminLang === 'ru'
          ? 'Для перевода сначала заполните описание тура, программу дней или локации.'
          : 'Которуу үчүн адегенде турдун сүрөттөлүшүн же күндөр программасын жазыңыз.'
      )
      return
    }

    setTranslatingDetails(true)
    setError('')
    try {
      const translationsMap = await autoTranslateBatch(textList, activeLangTab, API_URL, true)
      const updated = { ...detailsI18nMap }
      const toSave = {}
      let incompleteCount = 0

      for (const txt of textList) {
        const fetched = translationsMap[txt] || {}
        const existing = updated[txt] || {}
        const isBadExisting = (val) => {
          if (!val) return true
          const v = String(val).trim().toLowerCase()
          return v === 'meimankana' || v.includes('shaary') || v.includes('rayonu')
        }
        const mergedEntry = {
          en: fetched.en?.trim() || (!isBadExisting(existing.en) ? existing.en?.trim() : '') || (activeLangTab === 'en' ? txt : ''),
          ru: fetched.ru?.trim() || (!isBadExisting(existing.ru) ? existing.ru?.trim() : '') || (activeLangTab === 'ru' ? txt : ''),
          ky: fetched.ky?.trim() || (!isBadExisting(existing.ky) ? existing.ky?.trim() : '') || (activeLangTab === 'ky' ? txt : ''),
          tr: fetched.tr?.trim() || (!isBadExisting(existing.tr) ? existing.tr?.trim() : '') || (activeLangTab === 'tr' ? txt : ''),
        }
        updated[txt] = mergedEntry
        toSave[txt] = mergedEntry
        for (const lang of ['en', 'ru', 'ky', 'tr']) {
          if (!mergedEntry[lang]) {
            incompleteCount++
          }
        }
      }
      setDetailsI18nMap(updated)
      setShowTranslationsReview(true)

      try {
        await saveCustomTranslationsMap(API_URL, toSave)
      } catch (saveErr) {
        console.warn('Could not immediately persist translations:', saveErr)
      }

      if (incompleteCount > 0) {
        setError(
          adminLang === 'ru'
            ? `Внимание: перевод завершен, но ${incompleteCount} значений остались пустыми. Проверьте вкладки языков.`
            : `Эскертүү: Авто-которуу аяктады, бирок ${incompleteCount} котормо бош калды. Төмөнкү тил табдарынан текшерип, кол менен толтуруңуз.`
        )
        setNotice('')
      } else {
        const titleLabel = currentTour?.title ? `«${currentTour.title}»` : ''
        setNotice(
          adminLang === 'ru'
            ? `✨ Все детали и программа тура ${titleLabel} успешно переведены на 4 языка (KG, RU, EN, TR)!`
            : `✨ ${titleLabel} турунун бардык программасы жана деталдары 4 тилге (KG, RU, EN, TR) авто-которулду! Төмөндөн текшерип же оңдоп сактай аласыз.`
        )
      }
    } catch (err) {
      setError(err.message || 'Авто-которууда ката кетти. Мурунку котормолор сакталды.')
    } finally {
      setTranslatingDetails(false)
    }
  }

  // Country Management State
  const DEFAULT_COUNTRIES = ['Kyrgyzstan', 'Kazakhstan', 'Uzbekistan', 'Tajikistan', 'Turkey']
  const [countries, setCountries] = useState(DEFAULT_COUNTRIES)
  const [showCountryModal, setShowCountryModal] = useState(false)
  const [newCountryInput, setNewCountryInput] = useState('')

  useEffect(() => {
    async function loadCountries() {
      try {
        const res = await fetch(`${API_URL}/settings/`)
        if (res.ok) {
          const data = await res.json()
          if (data.available_countries) {
            try {
              const list = JSON.parse(data.available_countries)
              if (Array.isArray(list) && list.length) setCountries(list)
            } catch {
              const list = data.available_countries.split(',').map((s) => s.trim()).filter(Boolean)
              if (list.length) setCountries(list)
            }
          }
        }
      } catch (e) {
        // use default
      }
    }
    loadCountries()
  }, [])

  async function saveCountriesList(newList) {
    setCountries(newList)
    try {
      await fetch(`${API_URL}/settings/bulk`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: {
            available_countries: JSON.stringify(newList),
          },
        }),
      })
    } catch (err) {
      console.error('Failed to save countries:', err)
    }
  }

  function handleAddCountry(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault()
    const name = newCountryInput.trim()
    if (!name) return
    if (countries.some((c) => c.toLowerCase() === name.toLowerCase())) {
      const existing = countries.find((c) => c.toLowerCase() === name.toLowerCase())
      update('country', existing)
      setNewCountryInput('')
      setShowCountryModal(false)
      return
    }
    const updated = [...countries, name]
    saveCountriesList(updated)
    update('country', name)
    setNewCountryInput('')
    setNotice(`«${name}» өлкөсү кошулду жана тандалды!`)
  }

  function handleRemoveCountry(countryName) {
    if (countries.length <= 1) {
      alert('Тизмеде кеминде 1 өлкө калышы керек.')
      return
    }
    if (!window.confirm(`«${countryName}» өлкөсүн тизмеден өчүрүүнү каалайсызбы?`)) return
    const updated = countries.filter((c) => c !== countryName)
    saveCountriesList(updated)
    if (details.country === countryName) {
      update('country', updated[0] || '')
    }
    setNotice(`«${countryName}» өлкөсү тизмеден өчүрүлдү.`)
  }

  function toggleCoords(index) {
    setExpandedCoords((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  function selectPresetDestination(index, presetLabel) {
    const item = PRESET_DESTINATIONS.find((p) => p.label === presetLabel)
    if (!item || !item.name) return
    setDetails((previous) => {
      const updated = previous.locations.map((loc, i) => {
        if (i !== index) return loc
        return {
          ...loc,
          name: item.name,
          city: item.city,
          latitude: item.lat,
          longitude: item.lng,
        }
      })
      return { ...previous, locations: updated }
    })
  }

  useEffect(() => {

    let active = true

    async function loadTours() {

      try {

        const session = await fetch(`${API_URL}/admin/me`, {

          credentials: 'include',

        })

        if (!session.ok) {

          navigate('/admin/login', { replace: true })

          return

        }

        const response = await fetch(`${API_URL}/tours/`, {

          credentials: 'include',

        })

        if (!response.ok) throw new Error('Turlar yüklenemedi.')

        const data = await response.json()

        if (active) {

          setTours(Array.isArray(data) ? data : [])

        }

      } catch (err) {

        if (active) setError(err.message || 'Backend bağlantısı kurulamadı.')

      }

    }

    loadTours()

    return () => {

      active = false

    }

  }, [navigate])

  useEffect(() => {
    if (!tourId) {
      setDepartures([])
      return
    }
    let active = true
    async function loadDepartures() {
      setLoadingDepartures(true)
      try {
        const response = await fetch(`${API_URL}/tours/${tourId}/departures/`, { credentials: 'include' })
        if (response.status === 401) {
          setError('Admin oturumu doğrulanamadı. Lütfen admin paneline giriş yapıp tekrar deneyin.')
          return
        }
        if (!response.ok) throw new Error('Tur tarihleri yüklenemedi.')
        const data = await response.json()
        if (active) setDepartures(Array.isArray(data) ? data.map((item) => ({ ...item })) : [])
      } catch (err) {
        if (active) setError(err.message || 'Tur tarihleri yüklenemedi.')
      } finally {
        if (active) setLoadingDepartures(false)
      }
    }
    loadDepartures()
    return () => { active = false }
  }, [tourId])

  function updateDeparture(index, field, value) {
    setDepartures((previous) => previous.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  function addDeparture() {
    setDepartures((previous) => [...previous, { start_date: '', end_date: '', is_active: true }])
  }

  async function saveDepartures() {
    const invalid = departures.find((item) => (item.start_date || item.end_date) && (!item.start_date || !item.end_date || item.end_date < item.start_date))
    if (invalid) {
      setError('Her tarih aralığında geçerli başlangıç ve bitiş tarihlerini gir. Bitiş tarihi başlangıçtan önce olamaz.')
      return
    }
    setSavingDepartures(true)
    setError('')
    setNotice('')
    try {
      const existingResponse = await fetch(`${API_URL}/tours/${tourId}/departures/`, { credentials: 'include' })
      if (existingResponse.status === 401) {
        setError('Admin oturumu doğrulanamadı. Lütfen tekrar giriş yap.')
        return
      }
      if (!existingResponse.ok) throw new Error('Mevcut tur tarihleri alınamadı.')
      const existing = await existingResponse.json()
      const keepIds = departures.filter((item) => item.id && item.start_date && item.end_date).map((item) => Number(item.id))
      for (const oldItem of existing) {
        if (!keepIds.includes(Number(oldItem.id))) {
          const response = await fetch(`${API_URL}/tours/${tourId}/departures/${oldItem.id}`, { method: 'DELETE', credentials: 'include' })
          if (!response.ok) throw new Error('Bir tarih aralığı silinemedi.')
        }
      }
      const saved = []
      for (const item of departures) {
        if (!item.start_date && !item.end_date) continue
        const response = await fetch(item.id ? `${API_URL}/tours/${tourId}/departures/${item.id}` : `${API_URL}/tours/${tourId}/departures/`, {
          method: item.id ? 'PUT' : 'POST', credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ start_date: item.start_date, end_date: item.end_date, is_active: item.is_active !== false }),
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.detail || 'Tarih aralığı kaydedilemedi.')
        saved.push(data)
      }
      setDepartures(saved)
      setNotice('Tur tarihleri başarıyla kaydedildi.')
    } catch (err) {
      setError(err.message || 'Tur tarihleri kaydedilemedi.')
    } finally {
      setSavingDepartures(false)
    }
  }

  useEffect(() => {

    if (!tourId) {

      setDetails(emptyDetails())

      return

    }

    let active = true

    async function loadDetails() {

      setLoading(true)

      setError('')

      setNotice('')

      try {

        const response = await fetch(

          `${API_URL}/tours/${tourId}/details`,

          { credentials: 'include' },

        )

        if (response.status === 401) {

          navigate('/admin/login', { replace: true })

          return

        }

        if (!response.ok) {

          throw new Error('Tur detayları yüklenemedi.')

        }

        const data = await response.json()

        if (active) {
          const loadedTour = tours.find((t) => String(t.id) === String(tourId))
          const initialOverview = (data.overview_description || '').trim() || (loadedTour?.description || '').trim()

          setDetails({

            ...emptyDetails(),

            ...data,

            hero_image: data.hero_image ?? '',

            overview_image: data.overview_image ?? '',

            overview_description: initialOverview,

            days: (data.days ?? []).map((day) => ({
              ...day,
              image_urls: Array.isArray(day.image_urls) ? day.image_urls : [],
            })),

            locations: (data.locations ?? []).map((loc, idx) => ({
              ...loc,
              sort_order: Number(loc.sort_order ?? idx),
              is_saved: true,
            })),

            inclusions: data.inclusions ?? [],

            exclusions: data.exclusions ?? [],

            extra_services: data.extra_services ?? [],

          })
          setSavedDayNumbers((data.days ?? []).map((day) => Number(day.day_number)))
          setDayUrlInputs({})
          setSelectedFiles({})

        }

      } catch (err) {

        if (active) setError(err.message || 'Tur detayları yüklenemedi.')

      } finally {

        if (active) setLoading(false)

      }

    }

    loadDetails()

    return () => {

      active = false

    }

  }, [tourId, navigate])

  function update(field, value) {

    setDetails((previous) => ({ ...previous, [field]: value }))

  }

  function updateItem(listName, index, field, value) {
    setDetails((previous) => ({
      ...previous,
      [listName]: previous[listName].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }))
  }

  function handleLocationChange(index, field, value) {
    setDetails((previous) => {
      const updated = previous.locations.map((loc, i) => {
        if (i !== index) return loc
        const nextLoc = { ...loc, [field]: value }
        if ((field === 'name' || field === 'city') && (!nextLoc.latitude && !nextLoc.longitude)) {
          const auto = findPresetCoordinates(nextLoc.name, nextLoc.city)
          if (auto) {
            nextLoc.latitude = auto[0]
            nextLoc.longitude = auto[1]
          }
        }
        return nextLoc
      })
      return { ...previous, locations: updated }
    })
  }

  function autoFillCoords(index) {
    setDetails((previous) => {
      const loc = previous.locations[index]
      if (!loc) return previous
      const auto = findPresetCoordinates(loc.name, loc.city)
      if (auto) {
        const updated = previous.locations.map((item, i) =>
          i === index ? { ...item, latitude: auto[0], longitude: auto[1] } : item
        )
        return { ...previous, locations: updated }
      }
      return previous
    })
  }

  function addItem(listName, item) {

    setDetails((previous) => ({

      ...previous,

      [listName]: [...previous[listName], item],

    }))

  }

  function removeItem(listName, index) {
    setDetails((previous) => ({
      ...previous,
      [listName]: previous[listName].filter((_, i) => i !== index),
    }))
  }

  function imageSource(value) {
    if (!value) return ''
    if (/^(https?:|data:|blob:)/i.test(value)) return value
    const encodedKey = String(value).replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/')
    return `${API_URL}/media/images/${encodedKey}`
  }

  async function uploadDetailImage(imageType, file, locationIndex = null) {
    if (!file) return
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError(
        adminLang === 'ru'
          ? 'Разрешены только файлы JPG, PNG или WebP.'
          : adminLang === 'tr'
          ? 'Yalnızca JPG, PNG veya WebP dosyaları seçebilirsin.'
          : 'JPG, PNG же WebP форматтары гана кабыл алынат.'
      )
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(
        adminLang === 'ru'
          ? 'Размер фото не должен превышать 10 МБ.'
          : adminLang === 'tr'
          ? 'Fotoğraf en fazla 10 MB olabilir.'
          : 'Сүрөттүн көлөмү 10 МБдан ашпашы керек.'
      )
      return
    }
    setUploadingDetailImage(imageType === 'location' ? `location-${locationIndex}` : imageType)
    setError('')
    setNotice('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await fetch(`${API_URL}/media/tours/${tourId}/details-images/${imageType}`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      const data = await response.json().catch(() => ({}))
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok || !data.key) {
        throw new Error(
          data.detail ||
            (adminLang === 'ru'
              ? 'Не удалось загрузить фото.'
              : adminLang === 'tr'
              ? 'Fotoğraf yüklenemedi.'
              : 'Сүрөт жүктөлгөн жок.')
        )
      }
      if (imageType === 'hero') update('hero_image', data.key)
      else if (imageType === 'overview') update('overview_image', data.key)
      else if (imageType === 'location' && locationIndex !== null) updateItem('locations', locationIndex, 'image_url', data.key)
      setNotice(
        adminLang === 'ru'
          ? 'Фото загружено. Чтобы сохранить изменения, нажмите «Сохранить детали».'
          : adminLang === 'tr'
          ? 'Fotoğraf yüklendi. Değişikliklerin kalıcı olması için “Detayları kaydet” düğmesine bas.'
          : 'Сүрөт жүктөлдү. Өзгөртүүлөрдү сактоо үчүн «Деталдарды сактоо» баскычын басыңыз.'
      )
    } catch (err) {
      setError(
        err.message ||
          (adminLang === 'ru'
            ? 'Ошибка загрузки фото.'
            : adminLang === 'tr'
            ? 'Fotoğraf yükleme başarısız oldu.'
            : 'Сүрөт жүктөө ишке ашкан жок.')
      )
    } finally {
      setUploadingDetailImage('')
    }
  }

  async function refreshTourDetails() {
    const response = await fetch(`${API_URL}/tours/${tourId}/details`, { credentials: 'include' })
    if (response.status === 401) {
      navigate('/admin/login', { replace: true })
      throw new Error('Oturum süresi dolmuş. Lütfen tekrar giriş yap.')
    }
    if (!response.ok) throw new Error('Tur detayları yenilenemedi.')
    const data = await response.json()
    const days = (data.days ?? []).map((day) => ({
      ...day,
      image_urls: Array.isArray(day.image_urls) ? day.image_urls : [],
    }))
    setDetails((previous) => ({ ...previous, ...data, days }))
    setSavedDayNumbers(days.map((day) => Number(day.day_number)))
    return days
  }

  async function uploadFilesForDay(dayNumber, fileItems) {
    if (!fileItems || !fileItems.length) return
    setUploadingDay(Number(dayNumber))
    setError('')
    setNotice('')
    try {
      const formData = new FormData()
      fileItems.forEach(({ file }) => formData.append('files', file))
      const response = await fetch(`${API_URL}/media/tours/${tourId}/days/${dayNumber}/images`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      const data = await response.json().catch(() => ({}))
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error(data.detail || 'Сүрөттөр жүктөлгөн жок.')
      await refreshTourDetails()
      setSelectedFiles((previous) => {
        const next = { ...previous }
        ;(next[dayNumber] || []).forEach((item) => URL.revokeObjectURL(item.preview))
        delete next[dayNumber]
        return next
      })
      setNotice(
        adminLang === 'ru'
          ? `✨ Фотографии дня ${dayNumber} успешно загружены и сохранены!`
          : `✨ ${dayNumber}-күндүн сүрөттөрү ийгиликтүү жүктөлдү жана сакталды!`
      )
    } catch (err) {
      setError(err.message || 'Сүрөт жүктөө ишке ашкан жок.')
    } finally {
      setUploadingDay(null)
    }
  }

  async function handleFileSelection(dayNumber, fileList) {
    const rawFiles = Array.from(fileList || [])
    if (!rawFiles.length) return
    const day = details.days.find((item) => Number(item.day_number) === Number(dayNumber))
    const currentCount = Array.isArray(day?.image_urls) ? day.image_urls.length : 0
    if (currentCount + rawFiles.length > 10) {
      setError(
        adminLang === 'ru'
          ? `Для дня ${dayNumber} максимум 10 фотографий. Уже загружено: ${currentCount}.`
          : `${dayNumber}-күн үчүн эң көп 10 сүрөт болушу мүмкүн. Учурдагы сүрөттөр: ${currentCount}.`
      )
      return
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    const invalid = rawFiles.find((file) => !allowedTypes.includes(file.type))
    if (invalid) {
      setError(
        adminLang === 'ru'
          ? 'Поддерживаются только форматы JPG, PNG или WebP.'
          : 'JPG, PNG же WebP форматтарындагы гана файлдарды тандаңыз.'
      )
      return
    }
    setError('')
    const fileItems = rawFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))

    setSelectedFiles((previous) => ({
      ...previous,
      [dayNumber]: fileItems,
    }))

    // Auto-upload immediately if day is already saved in database!
    if (savedDayNumbers.includes(Number(dayNumber))) {
      await uploadFilesForDay(dayNumber, fileItems)
    } else {
      setNotice(
        adminLang === 'ru'
          ? `Фотографии выбраны. Нажмите «Сохранить детали» ниже, чтобы сохранить день и загрузить фото.`
          : `Сүрөттөр тандалды. Күндү сактап жана сүрөттөрдү жүктөө үчүн төмөнкү «Деталдарды сактоо» баскычын басыңыз.`
      )
    }
  }

  async function uploadDayImages(dayNumber) {
    const files = selectedFiles[dayNumber] || []
    if (!files.length) {
      setError(
        adminLang === 'ru' ? 'Сначала выберите фотографии.' : 'Адегенде жүктөлүүчү сүрөттөрдү тандаңыз.'
      )
      return
    }
    if (!savedDayNumbers.includes(Number(dayNumber))) {
      setError(
        adminLang === 'ru'
          ? `Сначала сохраните день ${dayNumber} через «Сохранить детали», затем загружайте фото.`
          : `Адегенде ${dayNumber}-күндүн маалыматын «Деталдарды сактоо» баскычы менен сактап, андан кийин сүрөт жүктөңүз.`
      )
      return
    }
    await uploadFilesForDay(dayNumber, files)
  }

  function handleAddDayImageUrl(dayNumber) {
    const url = (dayUrlInputs[dayNumber] || '').trim()
    if (!url) return
    if (!/^https?:\/\//i.test(url)) {
      alert(
        adminLang === 'ru'
          ? 'Введите корректный URL (начинающийся с http:// или https://)'
          : adminLang === 'tr'
          ? 'Lütfen geçerli bir URL girin (http:// veya https:// ile başlayan)'
          : 'Сураныч, http:// же https:// менен башталган туура URL шилтеме жазыңыз.'
      )
      return
    }
    setDetails((previous) => ({
      ...previous,
      days: previous.days.map((d) => {
        if (Number(d.day_number) !== Number(dayNumber)) return d
        const currentImages = Array.isArray(d.image_urls) ? d.image_urls : []
        if (currentImages.length >= 10) return d
        const nextImages = [...currentImages, url]
        return { ...d, image_urls: nextImages, image_url: nextImages[0] || '' }
      }),
    }))
    setDayUrlInputs((prev) => ({ ...prev, [dayNumber]: '' }))
    setNotice(
      adminLang === 'ru'
        ? 'Фото добавлено по URL. Чтобы сохранить изменения, нажмите «Сохранить детали».'
        : adminLang === 'tr'
        ? 'Fotoğraf URL ile eklendi. Değişiklikleri kalıcı yapmak için “Detayları kaydet” düğmesine basın.'
        : 'Сүрөт URL аркылуу кошулду. Өзгөртүүлөрдү сактоо үчүн «Деталдарды сактоо» баскычын басыңыз.'
    )
  }

  async function deleteDayImage(dayNumber, imageKey) {
    const confirmed = window.confirm(
      adminLang === 'ru'
        ? 'Вы действительно хотите удалить эту фотографию?'
        : 'Бул сүрөттү чын эле өчүргүңүз келеби?'
    )
    if (!confirmed) return

    if (/^https?:\/\//i.test(imageKey)) {
      setDetails((previous) => ({
        ...previous,
        days: previous.days.map((day) => {
          if (Number(day.day_number) !== Number(dayNumber)) return day
          const images = (Array.isArray(day.image_urls) ? day.image_urls : []).filter((k) => k !== imageKey)
          return { ...day, image_urls: images, image_url: images[0] || '' }
        }),
      }))
      setNotice(
        adminLang === 'ru'
          ? 'Фото удалено из списка. Чтобы сохранить изменения, нажмите «Сохранить детали».'
          : adminLang === 'tr'
          ? 'Fotoğraf listeden kaldırıldı. Değişiklikleri kalıcı yapmak için “Detayları kaydet” düğmesine basın.'
          : 'Сүрөт тизмеден өчүрүлдү. Өзгөртүүлөрдү сактоо үчүн «Деталдарды сактоо» баскычын басыңыз.'
      )
      return
    }

    setDeletingImage(`${dayNumber}:${imageKey}`)
    setError('')
    setNotice('')
    try {
      // Use the server's current order to avoid deleting the wrong image if the UI order changed.
      const days = await refreshTourDetails()
      const serverDay = days.find((day) => Number(day.day_number) === Number(dayNumber))
      const serverImages = Array.isArray(serverDay?.image_urls) ? serverDay.image_urls : []
      const serverIndex = serverImages.indexOf(imageKey)
      if (serverIndex < 0) throw new Error('Сүрөт сервердеги тизмеден табылган жок. Баракты жаңылап көрүңүз.')
      const response = await fetch(`${API_URL}/media/tours/${tourId}/days/${dayNumber}/images/${serverIndex}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      const data = await response.json().catch(() => ({}))
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error(data.detail || 'Сүрөт өчүрүлгөн жок.')
      await refreshTourDetails()
      setNotice(adminLang === 'ru' ? 'Фотография удалена.' : 'Сүрөт өчүрүлдү.')
    } catch (err) {
      setError(err.message || 'Сүрөттү өчүрүү ишке ашкан жок.')
    } finally {
      setDeletingImage(null)
    }
  }

  function moveDayImage(dayNumber, index, direction) {
    setDetails((previous) => ({
      ...previous,
      days: previous.days.map((day) => {
        if (Number(day.day_number) !== Number(dayNumber)) return day
        const images = [...(Array.isArray(day.image_urls) ? day.image_urls : [])]
        const target = index + direction
        if (target < 0 || target >= images.length) return day
        ;[images[index], images[target]] = [images[target], images[index]]
        return { ...day, image_urls: images, image_url: images[0] || '' }
      }),
    }))
    setNotice(
      adminLang === 'ru'
        ? 'Порядок фото изменен. Чтобы сохранить изменения, нажмите «Сохранить детали».'
        : adminLang === 'tr'
        ? 'Fotoğraf sıralaması değişti. Kalıcı olması için “Detayları kaydet” düğmesine bas.'
        : 'Сүрөттөрдүн ирети өзгөрдү. Сактоо үчүн «Деталдарды сактоо» баскычын басыңыз.'
    )
  }

  async function handleSave(event) {

    event.preventDefault()

    if (!tourId) {

      setError(
        adminLang === 'ru'
          ? 'Сначала выберите тур.'
          : adminLang === 'tr'
          ? 'Önce bir tur seç.'
          : 'Адегенде турду тандаңыз.'
      )

      return

    }

    const dayNumbers = details.days.map((day) => Number(day.day_number))

    if (

      dayNumbers.some((number) => !Number.isInteger(number) || number < 1) ||

      new Set(dayNumbers).size !== dayNumbers.length

    ) {

      setError('Her program günü için farklı ve 1 veya daha büyük bir gün numarası gir.')

      return

    }

    for (const day of details.days) {

      if (!day.title?.trim() || !day.description?.trim()) {

        setError('Her program gününde başlık ve açıklama bulunmalı.')

        return

      }

    }

    for (const location of details.locations) {

      if (!location.name?.trim()) {

        setError('Her konum için bir yer adı gir.')

        return

      }

    }

    for (const service of details.extra_services) {

      if (!service.title?.trim() || !Number.isFinite(Number(service.price)) || Number(service.price) < 0) {

        setError('Ekstra hizmetlerin adını ve sıfırdan küçük olmayan fiyatını kontrol et.')

        return

      }

    }

    setSaving(true)

    setError('')

    setNotice('')

    const payload = {

      ...details,

      hero_image: (details.hero_image || '').trim() || null,

      overview_image: (details.overview_image || '').trim() || null,

      days: details.days.map((day) => {
        const pendingUrl = (dayUrlInputs[day.day_number] || '').trim()
        const baseImages = Array.isArray(day.image_urls) ? day.image_urls.filter(Boolean) : []
        const mergedImages =
          pendingUrl && /^https?:\/\//i.test(pendingUrl) && !baseImages.includes(pendingUrl) && baseImages.length < 10
            ? [...baseImages, pendingUrl]
            : baseImages
        return {
          ...day,
          day_number: Number(day.day_number),
          image_urls: mergedImages,
          image_url: mergedImages[0] || (day.image_url || '').trim() || null,
        }
      }),

      locations: details.locations.map((location, index) => ({
        ...location,
        image_url: (location.image_url || '').trim() || null,
        sort_order: Number(location.sort_order ?? index),
        latitude: location.latitude !== '' && location.latitude !== null && !isNaN(Number(location.latitude)) ? Number(location.latitude) : null,
        longitude: location.longitude !== '' && location.longitude !== null && !isNaN(Number(location.longitude)) ? Number(location.longitude) : null,
      })),

      inclusions: details.inclusions.map((item) => String(item).trim()).filter(Boolean),

      exclusions: details.exclusions.map((item) => String(item).trim()).filter(Boolean),

      extra_services: details.extra_services.map((service) => ({

        ...service,

        emoji: service.emoji || '✨',

        price: Number(service.price),

        currency: service.currency || 'USD',

        is_active: Boolean(service.is_active),

      })),

    }

    try {

      const response = await fetch(`${API_URL}/tours/${tourId}/details`, {

        method: 'PUT',

        credentials: 'include',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify(payload),

      })

      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {

        navigate('/admin/login', { replace: true })

        return

      }

      if (!response.ok) {

        throw new Error(

          typeof data.detail === 'string'

            ? data.detail

            : 'Tur detayları kaydedilemedi. Alanları kontrol et.',

        )

      }

      setDetails({

        ...emptyDetails(),

        ...data,

        days: (data.days ?? []).map((day) => ({
          ...day,
          image_urls: Array.isArray(day.image_urls) ? day.image_urls : [],
        })),

        locations: (data.locations ?? []).map((loc, idx) => ({
          ...loc,
          sort_order: Number(loc.sort_order ?? idx),
          is_saved: true,
        })),

        inclusions: data.inclusions ?? [],

        exclusions: data.exclusions ?? [],

        extra_services: data.extra_services ?? [],

      })

      setSavedDayNumbers((data.days ?? []).map((day) => Number(day.day_number)))
      setDayUrlInputs({})

      // Auto-upload any pending selectedFiles that user picked
      const pendingDays = Object.entries(selectedFiles).filter(
        ([, files]) => Array.isArray(files) && files.length > 0
      )
      if (pendingDays.length > 0) {
        for (const [pDayNum, pFiles] of pendingDays) {
          try {
            const formData = new FormData()
            pFiles.forEach(({ file }) => formData.append('files', file))
            const uploadRes = await fetch(`${API_URL}/media/tours/${tourId}/days/${pDayNum}/images`, {
              method: 'POST',
              credentials: 'include',
              body: formData,
            })
            if (uploadRes.ok) {
              pFiles.forEach((item) => URL.revokeObjectURL(item.preview))
              setSelectedFiles((prev) => {
                const next = { ...prev }
                delete next[pDayNum]
                return next
              })
            }
          } catch (uploadErr) {
            console.warn(`Could not upload pending images for day ${pDayNum}:`, uploadErr)
          }
        }
        await refreshTourDetails()
      }

      // Auto-translate any untranslated texts and save 4-language dictionary
      const textList = collectCurrentTourTexts(currentTour, payload)
      const missingTexts = textList.filter((txt) => {
        const entry = detailsI18nMap[txt]
        return !entry || !['en', 'ru', 'ky', 'tr'].every((k) => (entry[k] || '').trim())
      })

      let batchResult = {}
      let translationError = null
      if (missingTexts.length > 0) {
        try {
          batchResult = await autoTranslateBatch(missingTexts, activeLangTab, API_URL)
        } catch (err) {
          translationError = err.message || 'Авто-которуу сервери жеткиликсиз'
        }
      }

      const toSaveMap = {}
      let incompleteCount = 0
      for (const txt of textList) {
        const existing = detailsI18nMap[txt] || {}
        const fetched = batchResult[txt] || {}
        const entry = {
          en: existing.en?.trim() || fetched.en?.trim() || (activeLangTab === 'en' ? txt : ''),
          ru: existing.ru?.trim() || fetched.ru?.trim() || (activeLangTab === 'ru' ? txt : ''),
          ky: existing.ky?.trim() || fetched.ky?.trim() || (activeLangTab === 'ky' ? txt : ''),
          tr: existing.tr?.trim() || fetched.tr?.trim() || (activeLangTab === 'tr' ? txt : ''),
        }
        toSaveMap[txt] = entry
        for (const lang of ['en', 'ru', 'ky', 'tr']) {
          if (!entry[lang]) incompleteCount++
        }
      }
      await saveCustomTranslationsMap(API_URL, toSaveMap)
      setDetailsI18nMap((prev) => ({ ...prev, ...toSaveMap }))

      if (translationError) {
        setError(`Турдун деталдары сакталды, бирок авто-которууда ката болду: ${translationError}. Жетпеген котормолорду кол менен текшерип толтуруңуз.`)
        setNotice('')
      } else if (incompleteCount > 0) {
        setError(`Турдун деталдары сакталды, бирок ${incompleteCount} тил талаасы бош калды. Тил табдарынан текшерип толтуруңуз.`)
        setNotice('')
      } else {
        setNotice('Турдун деталдары жана 4 тилдеги (KG, RU, EN, TR) котормолору ийгиликтүү сакталды!')
      }

    } catch (err) {

      setError(
        err.message ||
          (adminLang === 'ru'
            ? 'Не удалось сохранить.'
            : adminLang === 'tr'
            ? 'Kaydetme işlemi başarısız oldu.'
            : 'Сактоо ишке ашкан жок.')
      )

    } finally {

      setSaving(false)

    }

  }

  return (
    <div className="space-y-6 max-w-5xl w-full min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Link
              to="/admin/tours"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-black transition"
            >
              <ArrowLeft size={14} />
              {t('tours_all', 'Турлар тизмесине')}
            </Link>
            <span className="text-gray-300">·</span>
            <span className="tag-pill-light text-[11px] font-bold">
              {t('details_badge', 'Маршрут & Деталдар')}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('details_title', 'Турдун деталдуу программасы')}
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {t('details_sub', 'Күндөр боюнча маршрутту, сүрөттөрдү, камтылган жана кошумча кызматтарды башкаруу')}
          </p>
        </div>
      </div>

      <div className="space-y-6 min-w-0">

        {error && (

          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            {error}

          </div>

        )}

        {notice && (

          <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">

            {notice}

          </div>

        )}

        <Section title={t('details_select_tour_label', 'Турду тандоо')}>

          <label className="block space-y-2">

            <span className="text-sm font-medium text-gray-700">{t('field_tour', 'Тур')}</span>

            <select

              className={inputClass}

              value={tourId}

              onChange={(event) => setTourId(event.target.value)}

            >

              <option value="">{t('details_select_tour_ph', 'Турду тандаңыз...')}</option>

              {tours.map((tour) => (

                <option key={tour.id} value={tour.id}>

                  {tour.title} — {tour.duration_days} {t('unit_days', 'күн')}

                </option>

              ))}

            </select>

          </label>

          {tourId && (

            <button

              type="button"

              onClick={() => setTourId(String(tourId))}

              className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-black transition"

            >

              <RefreshCw size={13} />

              {t('btn_refresh_data', 'Маалыматтарды жаңылоо')}

            </button>

          )}

        </Section>

        {tourId && (

          <form onSubmit={handleSave} className="space-y-6">

            <fieldset disabled={loading || saving} className="space-y-6 disabled:opacity-70">

              <Section title={t('form_departures_title', 'Тур чыгуу даталары')}>
                <p className="text-xs text-gray-500">{t('form_departures_sub', 'Бул даталарды кардарлар сайтта брондоо учурунда тандай алышат.')}</p>
                {loadingDepartures && <p className="text-xs text-gray-500">{t('form_departures_loading', 'Даталар жүктөлүүдө...')}</p>}
                {!loadingDepartures && departures.map((item, index) => (
                  <div key={item.id ?? `new-${index}`} className="grid gap-3 rounded-2xl border border-gray-200 p-4 md:grid-cols-[1fr_1fr_auto_auto] md:items-end bg-gray-50/40">
                    <Field label={t('form_departures_start', 'Башталуу датасы')} type="date" value={item.start_date || ''} onChange={(value) => updateDeparture(index, 'start_date', value)} />
                    <Field label={t('form_departures_end', 'Аяктоо датасы')} type="date" value={item.end_date || ''} onChange={(value) => updateDeparture(index, 'end_date', value)} />
                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-700"><input type="checkbox" checked={item.is_active !== false} onChange={(event) => updateDeparture(index, 'is_active', event.target.checked)} /> {t('form_departures_active', 'Активдүү')}</label>
                    <button type="button" onClick={() => setDepartures((previous) => previous.filter((_, i) => i !== index))} className="rounded-full border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition">{t('btn_delete', 'Өчүрүү')}</button>
                  </div>
                ))}
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={addDeparture} className="btn-pill-outline text-xs py-2 px-4"><Plus size={15} /> {t('form_departures_add_btn', 'Дата аралыгын кошуу')}</button>
                  <button type="button" onClick={saveDepartures} disabled={savingDepartures || loadingDepartures} className="btn-pill-dark text-xs py-2 px-4 disabled:opacity-60"><Save size={15} /> {savingDepartures ? t('form_saving', 'Сакталууда...') : t('form_departures_save_btn', 'Даталарды сактоо')}</button>
                </div>
                {!loadingDepartures && departures.length === 0 && <p className="text-xs text-gray-500">{t('form_departures_empty', 'Азырынча дата кошула элек.')}</p>}
              </Section>

              <Section title={t('details_basic_info', 'Негизги маалыматтар')}>

                <div className="grid gap-4 md:grid-cols-2">

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                        <Globe size={14} className="text-amber-600" />
                        <span>{t('form_tour_country', 'Өлкө (Country) *')}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowCountryModal(true)}
                        className="text-xs font-bold text-amber-700 hover:text-amber-900 hover:underline flex items-center gap-1"
                        title={t('details_manage_countries', 'Өлкөлөрдү кошуу же өчүрүү')}
                      >
                        <Plus size={12} />
                        {t('details_manage_countries', 'Өлкө кошуу / өчүрүү')}
                      </button>
                    </div>
                    <select
                      className={inputClass}
                      value={details.country || ''}
                      required
                      onChange={(e) => update('country', e.target.value)}
                    >
                      <option value="">{t('details_select_country_ph', 'Өлкөнү тандаңыз...')}</option>
                      {countries.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <SelectField label={t('form_tour_category', 'Категория')} value={details.category} onChange={(v) => update('category', v)} options={['Private Tour', 'Group Tour', 'Cultural', 'Adventure', 'Nature', 'Historical']} />

                  <Field label={t('details_group_size', 'Топтун өлчөмү')} value={details.group_size} onChange={(v) => update('group_size', v)} placeholder="Мисалы: 4-12 киши" />

                  <SelectField label={t('details_difficulty', 'Татаалдык деңгээли')} value={details.difficulty} onChange={(v) => update('difficulty', v)} options={['Easy', 'Medium', 'Hard']} />

                  <SelectField label={t('details_season', 'Сезон')} value={details.season} onChange={(v) => update('season', v)} options={['Year-round', 'Warm season', 'Winter season', 'Spring', 'Summer', 'Autumn']} />

                  <div className="space-y-3 rounded-2xl border border-gray-200 p-4 bg-gray-50/40">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                        <Upload size={14} className="text-gray-500" />
                        {t('details_hero_image', 'Башкы чоң сүрөт (Hero Banner)')}
                      </span>
                      {details.hero_image && (
                        <button
                          type="button"
                          onClick={() => update('hero_image', '')}
                          className="text-[11px] font-semibold text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          {t('btn_delete', 'Өчүрүү')}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1 p-0.5 bg-gray-200/70 rounded-lg w-fit">
                      <button
                        type="button"
                        onClick={() => setHeroImageTab('file')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                          heroImageTab === 'file'
                            ? 'bg-white text-gray-900 shadow-xs'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Upload size={12} />
                        {adminLang === 'ru' ? 'Загрузить файл' : adminLang === 'tr' ? 'Dosya yükle' : 'Файл жүктөө'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroImageTab('url')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                          heroImageTab === 'url'
                            ? 'bg-white text-gray-900 shadow-xs'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Link2 size={12} />
                        {adminLang === 'ru' ? 'Вставить URL' : adminLang === 'tr' ? 'URL gir' : 'URL шилтеме'}
                      </button>
                    </div>

                    {heroImageTab === 'file' ? (
                      <label className="cursor-pointer group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white p-5 text-center transition-all hover:border-black hover:bg-gray-50/80 shadow-2xs">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingDetailImage !== ''}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) uploadDetailImage('hero', file);
                            event.target.value = '';
                          }}
                          className="hidden"
                        />

                        {details.hero_image ? (
                          <div className="w-full flex flex-col sm:flex-row items-center gap-4">
                            <div className="relative group/img overflow-hidden rounded-xl border border-gray-200 w-full sm:w-44 h-28 flex-shrink-0 bg-gray-100">
                              <img
                                src={imageSource(details.hero_image)}
                                alt="Башкы сүрөт"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                                <Upload size={14} /> Алмаштыруу
                              </div>
                            </div>
                            <div className="text-left flex-1 space-y-1">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <Check size={11} /> Сүрөт жүктөлдү
                              </span>
                              <p className="text-xs font-bold text-gray-800">
                                {uploadingDetailImage === 'hero' ? 'Жүктөлүүдө...' : 'Башка сүрөт коюу үчүн басыңыз'}
                              </p>
                              <p className="text-[11px] text-gray-400">JPG, PNG же WebP · Компьютерден тандоо</p>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
                                <Upload size={11} /> Файл тандоо (Басыңыз)
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="py-2 flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition-all shadow-xs">
                              <Upload size={20} className={uploadingDetailImage === 'hero' ? 'animate-bounce' : ''} />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-gray-900 group-hover:text-black">
                                {uploadingDetailImage === 'hero' ? 'Сүрөт жүктөлүүдө, күтө туруңуз...' : 'Башкы сүрөт жүктөө үчүн бул жерди басыңыз'}
                              </p>
                              <p className="text-[11px] text-gray-400 mt-0.5">
                                Файлды сүйрөп келиңиз же басып тандаңыз (10 MB чейин)
                              </p>
                            </div>
                            <span className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white text-xs font-bold text-gray-700 transition">
                              <Upload size={13} /> 📁 Башкы сүрөт тандоо
                            </span>
                          </div>
                        )}
                      </label>
                    ) : (
                      <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
                        <input
                          type="url"
                          value={details.hero_image || ''}
                          onChange={(e) => update('hero_image', e.target.value)}
                          placeholder="https://... сүрөт URL шилтемесин коюңуз"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-xs outline-none focus:border-black focus:bg-white font-mono text-gray-800 transition"
                        />
                        {details.hero_image ? (
                          <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                            <div className="relative overflow-hidden rounded-xl border border-gray-200 w-full sm:w-44 h-28 flex-shrink-0 bg-gray-100">
                              <img
                                src={imageSource(details.hero_image)}
                                alt="Башкы сүрөт алдын ала көрүнүшү"
                                className="w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                                onLoad={(e) => { e.currentTarget.style.opacity = '1' }}
                              />
                            </div>
                            <div className="text-left flex-1 space-y-1">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <Check size={11} /> URL боюнча сүрөт коюлду
                              </span>
                              <p className="text-xs text-gray-500 font-mono break-all line-clamp-2">
                                {details.hero_image}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400">
                            {adminLang === 'ru' ? 'Вставьте полную ссылку на изображение (https://...)' : 'Интернеттеги сүрөттүн толук шилтемесин (https://...) жогорудагы талаага коюңуз.'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 rounded-2xl border border-gray-200 p-4 bg-gray-50/40">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                        <Upload size={14} className="text-gray-500" />
                        {t('details_overview_image', 'Жалпы көрүнүш сүрөтү (Overview)')}
                      </span>
                      {details.overview_image && (
                        <button
                          type="button"
                          onClick={() => update('overview_image', '')}
                          className="text-[11px] font-semibold text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          {t('btn_delete', 'Өчүрүү')}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1 p-0.5 bg-gray-200/70 rounded-lg w-fit">
                      <button
                        type="button"
                        onClick={() => setOverviewImageTab('file')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                          overviewImageTab === 'file'
                            ? 'bg-white text-gray-900 shadow-xs'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Upload size={12} />
                        {adminLang === 'ru' ? 'Загрузить файл' : adminLang === 'tr' ? 'Dosya yükle' : 'Файл жүктөө'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOverviewImageTab('url')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                          overviewImageTab === 'url'
                            ? 'bg-white text-gray-900 shadow-xs'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Link2 size={12} />
                        {adminLang === 'ru' ? 'Вставить URL' : adminLang === 'tr' ? 'URL gir' : 'URL шилтеме'}
                      </button>
                    </div>

                    {overviewImageTab === 'file' ? (
                      <label className="cursor-pointer group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white p-5 text-center transition-all hover:border-black hover:bg-gray-50/80 shadow-2xs">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingDetailImage !== ''}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) uploadDetailImage('overview', file);
                            event.target.value = '';
                          }}
                          className="hidden"
                        />

                        {details.overview_image ? (
                          <div className="w-full flex flex-col sm:flex-row items-center gap-4">
                            <div className="relative group/img overflow-hidden rounded-xl border border-gray-200 w-full sm:w-44 h-28 flex-shrink-0 bg-gray-100">
                              <img
                                src={imageSource(details.overview_image)}
                                alt="Жалпы сүрөт"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                                <Upload size={14} /> Алмаштыруу
                              </div>
                            </div>
                            <div className="text-left flex-1 space-y-1">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <Check size={11} /> Сүрөт жүктөлдү
                              </span>
                              <p className="text-xs font-bold text-gray-800">
                                {uploadingDetailImage === 'overview' ? 'Жүктөлүүдө...' : 'Башка сүрөт коюу үчүн басыңыз'}
                              </p>
                              <p className="text-[11px] text-gray-400">JPG, PNG же WebP · Компьютерден тандоо</p>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
                                <Upload size={11} /> Файл тандоо (Басыңыз)
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="py-2 flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition-all shadow-xs">
                              <Upload size={20} className={uploadingDetailImage === 'overview' ? 'animate-bounce' : ''} />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-gray-900 group-hover:text-black">
                                {uploadingDetailImage === 'overview' ? 'Сүрөт жүктөлүүдө, күтө туруңуз...' : 'Жалпы көрүнүш сүрөтүн жүктөө үчүн бул жерди басыңыз'}
                              </p>
                              <p className="text-[11px] text-gray-400 mt-0.5">
                                Файлды сүйрөп келиңиз же басып тандаңыз (10 MB чейин)
                              </p>
                            </div>
                            <span className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white text-xs font-bold text-gray-700 transition">
                              <Upload size={13} /> 📁 Сүрөт тандоо
                            </span>
                          </div>
                        )}
                      </label>
                    ) : (
                      <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
                        <input
                          type="url"
                          value={details.overview_image || ''}
                          onChange={(e) => update('overview_image', e.target.value)}
                          placeholder="https://... сүрөт URL шилтемесин коюңуз"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-xs outline-none focus:border-black focus:bg-white font-mono text-gray-800 transition"
                        />
                        {details.overview_image ? (
                          <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                            <div className="relative overflow-hidden rounded-xl border border-gray-200 w-full sm:w-44 h-28 flex-shrink-0 bg-gray-100">
                              <img
                                src={imageSource(details.overview_image)}
                                alt="Жалпы сүрөт алдын ала көрүнүшү"
                                className="w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                                onLoad={(e) => { e.currentTarget.style.opacity = '1' }}
                              />
                            </div>
                            <div className="text-left flex-1 space-y-1">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <Check size={11} /> URL боюнча сүрөт коюлду
                              </span>
                              <p className="text-xs text-gray-500 font-mono break-all line-clamp-2">
                                {details.overview_image}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400">
                            {adminLang === 'ru' ? 'Вставьте полную ссылку на изображение (https://...)' : 'Интернеттеги сүрөттүн толук шилтемесин (https://...) жогорудагы талаага коюңуз.'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                </div>

                <TextField

                  label={t('details_overview_description', 'Жалпы сыпаттама')}

                  value={details.overview_description}

                  onChange={(v) => update('overview_description', v)}

                />

              </Section>

              <Section title={t('details_daily_programme', 'Күндөлүк программа')}>

                {details.days.map((day, index) => (

                  <div key={index} className="space-y-3 rounded-2xl border border-gray-200 p-5 bg-white shadow-sm">

                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">

                      <h4 className="font-bold text-gray-900 text-sm">{t('details_day_prefix', 'Программанын')} {index + 1}-{t('details_day_suffix', 'күнү')}</h4>

                      <button type="button" onClick={() => removeItem('days', index)} className="p-1 rounded-lg text-red-500 hover:bg-red-50">

                        <Trash2 size={16} />

                      </button>

                    </div>

                    <div className="grid gap-3 md:grid-cols-2">

                      <Field label={t('details_day_number', 'Күндүн номери')} type="number" value={day.day_number} onChange={(v) => updateItem('days', index, 'day_number', v)} />

                      <Field label={t('details_day_title', 'Күндүн темасы / Аталышы')} value={day.title} onChange={(v) => updateItem('days', index, 'title', v)} placeholder="Мисалы: Бишкек — Ысык-Көлгө жол" />

                    </div>

                    <TextField label={t('details_day_desc', 'Күндүн толук сыпаттамасы')} value={day.description} onChange={(v) => updateItem('days', index, 'description', v)} placeholder="Бул күнү эмнелер болот, маршрут боюнча маалымат..." />

                    <div className="grid gap-3 md:grid-cols-2">
                      <Field label={t('details_day_hotel', 'Жайгашуу (Конок үй, Юрта)')} value={day.accommodation} onChange={(v) => updateItem('days', index, 'accommodation', v)} placeholder="Мисалы: Юрта лагери" />
                      <Field label={t('details_day_altitude', 'Бийиктик (м)')} value={day.altitude} onChange={(v) => updateItem('days', index, 'altitude', v)} placeholder="Мисалы: 3016 м" />
                      <Field label={t('details_day_walking', 'Жөө басуу аралыгы (км)')} value={day.walking_distance} onChange={(v) => updateItem('days', index, 'walking_distance', v)} placeholder="Мисалы: 5-7 км" />
                      <Field label={t('details_day_vehicle', 'Унаа менен жол (км)')} value={day.transport_distance} onChange={(v) => updateItem('days', index, 'transport_distance', v)} placeholder="Мисалы: 250 км" />
                    </div>

                    <div className="space-y-3 rounded-2xl bg-gray-50/70 p-4 border border-gray-100">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h5 className="font-bold text-gray-800 text-xs">{t('details_day_photos', 'Күндүн сүрөттөрү')}</h5>
                          <p className="text-[11px] text-gray-400">JPG, PNG же WebP · 10 сүрөткө чейин · {Array.isArray(day.image_urls) ? day.image_urls.length : 0}/10</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 p-0.5 bg-gray-200/70 rounded-lg w-fit">
                        <button
                          type="button"
                          onClick={() => setDayImageTabs((prev) => ({ ...prev, [day.day_number]: 'file' }))}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                            (dayImageTabs[day.day_number] || 'file') === 'file'
                              ? 'bg-white text-gray-900 shadow-xs'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <Upload size={12} />
                          {adminLang === 'ru' ? 'Загрузить файлы' : adminLang === 'tr' ? 'Dosya yükle' : 'Файл жүктөө'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDayImageTabs((prev) => ({ ...prev, [day.day_number]: 'url' }))}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                            dayImageTabs[day.day_number] === 'url'
                              ? 'bg-white text-gray-900 shadow-xs'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <Link2 size={12} />
                          {adminLang === 'ru' ? 'Добавить по URL' : adminLang === 'tr' ? 'URL ile ekle' : 'URL шилтеме'}
                        </button>
                      </div>

                      {(dayImageTabs[day.day_number] || 'file') === 'file' ? (
                        <label className="cursor-pointer group flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl border-2 border-dashed border-gray-300 bg-white hover:border-black hover:bg-gray-50/80 transition shadow-2xs">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition">
                              <Upload size={18} />
                            </div>
                            <div className="text-left">
                              <p className="text-xs font-bold text-gray-900 group-hover:text-black">
                                {adminLang === 'ru'
                                  ? 'Нажмите сюда, чтобы добавить фото для этого дня'
                                  : adminLang === 'tr'
                                  ? 'Bu güne fotoğraf eklemek için buraya tıklayın'
                                  : 'Бул күнгө сүрөт кошуу үчүн бул жерди басыңыз'}
                              </p>
                              <p className="text-[11px] text-gray-400">
                                {adminLang === 'ru'
                                  ? 'Можно выбрать сразу несколько фото (с компьютера)'
                                  : adminLang === 'tr'
                                  ? 'Aynı anda birden fazla fotoğraf seçebilirsiniz (Bilgisayardan)'
                                  : 'Бир эле учурда бир нече сүрөт тандасаңыз болот (Компьютерден тандоо)'}
                              </p>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white text-xs font-bold text-gray-800 transition">
                            <Upload size={13} /> {adminLang === 'ru' ? '📁 Выбрать фото' : adminLang === 'tr' ? '📁 Fotoğraf seç' : '📁 Сүрөттөрдү тандоо'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            className="hidden"
                            disabled={uploadingDay !== null || (day.image_urls?.length || 0) >= 10}
                            onChange={(event) => {
                              handleFileSelection(day.day_number, event.target.files)
                              event.target.value = ''
                            }}
                          />
                        </label>
                      ) : (
                        <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-2">
                          <div className="flex flex-col sm:flex-row items-center gap-2">
                            <input
                              type="url"
                              placeholder={adminLang === 'ru' ? 'Вставьте URL изображения (https://...)' : 'Сүрөттүн интернеттеги шилтемесин (URL) коюңуз...'}
                              value={dayUrlInputs[day.day_number] || ''}
                              onChange={(e) => setDayUrlInputs((prev) => ({ ...prev, [day.day_number]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  handleAddDayImageUrl(day.day_number)
                                }
                              }}
                              disabled={(day.image_urls?.length || 0) >= 10}
                              className="flex-1 w-full px-3 py-2 bg-gray-50/70 border border-gray-200 rounded-xl text-xs font-mono outline-none focus:border-black focus:bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddDayImageUrl(day.day_number)}
                              disabled={!dayUrlInputs[day.day_number]?.trim() || (day.image_urls?.length || 0) >= 10}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white font-bold rounded-xl text-xs transition disabled:opacity-40"
                            >
                              <Plus size={14} /> {adminLang === 'ru' ? 'Добавить' : adminLang === 'tr' ? 'Ekle' : 'Кошуу'}
                            </button>
                          </div>
                          <p className="text-[11px] text-gray-400">
                            {(day.image_urls?.length || 0) >= 10
                              ? (adminLang === 'ru' ? 'Максимум 10 фото уже добавлено.' : 'Максималдуу 10 сүрөт кошулду.')
                              : (adminLang === 'ru' ? 'Вставьте URL изображения и нажмите «Добавить». Затем сохраните детали тура.' : 'URL шилтемесин коюп «Кошуу» баскычын басыңыз. Сактоо үчүн «Деталдарды сактоо» баскычын басыңыз.')}
                          </p>
                        </div>
                      )}

                      {(day.image_urls || []).length > 0 && (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                          {day.image_urls.map((imageKey, imageIndex) => (
                            <div key={`${imageKey}-${imageIndex}`} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                              <img src={imageSource(imageKey)} alt={`Күн ${day.day_number} сүрөт ${imageIndex + 1}`} className="h-28 w-full object-cover" loading="lazy" />
                              <div className="flex items-center justify-between gap-1 p-2">
                                <span className="text-[11px] text-gray-500 font-medium">Сүрөт {imageIndex + 1}</span>
                                <div className="flex items-center gap-1">
                                  <button type="button" title="Солго жылдыруу" disabled={imageIndex === 0 || deletingImage !== null || uploadingDay !== null} onClick={() => moveDayImage(day.day_number, imageIndex, -1)} className="rounded p-1 hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={14} /></button>
                                  <button type="button" title="Оңго жылдыруу" disabled={imageIndex === day.image_urls.length - 1 || deletingImage !== null || uploadingDay !== null} onClick={() => moveDayImage(day.day_number, imageIndex, 1)} className="rounded p-1 hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={14} /></button>
                                  <button type="button" title="Өчүрүү" disabled={deletingImage !== null || uploadingDay !== null} onClick={() => deleteDayImage(day.day_number, imageKey)} className="rounded p-1 text-red-500 hover:bg-red-50 disabled:opacity-30"><X size={14} /></button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {(selectedFiles[day.day_number] || []).length > 0 && (
                        <div className="space-y-2 rounded-xl bg-blue-50/50 p-3 border border-blue-200">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                              <span>
                                {adminLang === 'ru'
                                  ? 'Предпросмотр перед загрузкой'
                                  : adminLang === 'tr'
                                  ? 'Yükleme önizlemesi'
                                  : 'Жүктөө алдын ала көрүнүшү'}
                              </span>
                              {uploadingDay === Number(day.day_number) && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                                  <Upload size={10} className="animate-bounce" /> {adminLang === 'ru' ? 'Загрузка на сервер...' : adminLang === 'tr' ? 'Sunucuya yükleniyor...' : 'Серверге жүктөлүүдө...'}
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                            {selectedFiles[day.day_number].map(({ file, preview }, previewIndex) => (
                              <div key={`${file.name}-${file.lastModified}-${previewIndex}`} className="overflow-hidden rounded-xl border border-blue-200 bg-white">
                                <img src={preview} alt={file.name} className="h-28 w-full object-cover" />
                                <p className="truncate p-2 text-[11px] text-gray-600" title={file.name}>{file.name}</p>
                              </div>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={uploadingDay !== null}
                              onClick={() => uploadDayImages(day.day_number)}
                              className="btn-pill-dark text-xs py-2 px-4 disabled:opacity-50"
                            >
                              <Upload size={14} className={uploadingDay === Number(day.day_number) ? 'animate-bounce' : ''} />
                              {uploadingDay === Number(day.day_number)
                                ? (adminLang === 'ru' ? 'Загрузка...' : adminLang === 'tr' ? 'Yükleniyor...' : 'Жүктөлүүдө...')
                                : (adminLang === 'ru' ? 'Загрузить фото сейчас' : adminLang === 'tr' ? 'Fotoğrafları şimdi yükle' : 'Сүрөттөрдү азыр жүктөө')}
                            </button>
                            <button
                              type="button"
                              disabled={uploadingDay !== null}
                              onClick={() => {
                                ;(selectedFiles[day.day_number] || []).forEach((item) => URL.revokeObjectURL(item.preview))
                                setSelectedFiles((previous) => ({ ...previous, [day.day_number]: [] }))
                              }}
                              className="btn-pill-outline text-xs py-2 px-3.5"
                            >
                              {adminLang === 'ru' ? 'Очистить' : adminLang === 'tr' ? 'Temizle' : 'Тазалоо'}
                            </button>
                          </div>
                          {!savedDayNumbers.includes(Number(day.day_number)) && (
                            <p className="text-xs text-amber-700">
                              {adminLang === 'ru'
                                ? '💡 Этот день еще не сохранен. Фотографии загрузятся автоматически при нажатии «Сохранить детали» ниже.'
                                : adminLang === 'tr'
                                ? '💡 Bu gün henüz kaydedilmedi. Aşağıdaki «Detayları Kaydet» butonuna bastığınızda fotoğraflar otomatik olarak sunucuya yüklenecektir.'
                                : '💡 Бул күн жаңы. Төмөнкү «Деталдарды сактоо» баскычын басканда бул сүрөттөр автоматтык түрдө серверге жүктөлүп сакталат.'}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                  </div>

                ))}

                <button

                  type="button"

                  onClick={() => addItem('days', {

                    day_number: details.days.length + 1,

                    title: '',

                    description: '',

                    image_url: '',

                    image_urls: [],

                    activities: '',

                    altitude: '',

                    walking_distance: '',

                    transport_distance: '',

                    accommodation: '',

                  })}

                  className="btn-pill-outline text-xs py-2 px-4"

                >

                  <Plus size={15} /> {t('details_add_day', 'Күн кошуу')}

                </button>

              </Section>

              <Section title={t('details_map_locations', 'Маршруттагы локациялар жана Карта (A ➔ B навигациясы)')}>
                <AdminRouteMapBuilder
                  locations={details.locations}
                  onChange={(newLocations) => {
                    setDetails((prev) => ({
                      ...prev,
                      locations: typeof newLocations === 'function' ? newLocations(prev.locations) : newLocations,
                    }))
                  }}
                  uploadDetailImage={uploadDetailImage}
                  uploadingDetailImage={uploadingDetailImage}
                  imageSource={imageSource}
                  inputClass={inputClass}
                />
              </Section>

              {[

                ['inclusions', t('details_inclusions_title', 'Баасына камтылган кызматтар'), 'Мисалы: Бардык трансфер жана тажрыйбалуу айдоочу'],

                ['exclusions', t('details_exclusions_title', 'Баасына камтылбаган кызматтар'), 'Мисалы: Жеке чыгымдар, алкоголдук ичимдиктер'],

              ].map(([listName, title, placeholder]) => (

                <Section key={listName} title={title}>

                  {details[listName].map((item, index) => (

                    <div key={index} className="flex gap-2">

                      <input

                        className={inputClass}

                        value={item}

                        placeholder={placeholder}

                        onChange={(event) => {

                          const next = [...details[listName]]

                          next[index] = event.target.value

                          update(listName, next)

                        }}

                      />

                      <button type="button" onClick={() => removeItem(listName, index)} className="p-2 rounded-xl text-red-500 hover:bg-red-50">

                        <Trash2 size={16} />

                      </button>

                    </div>

                  ))}

                  <button type="button" onClick={() => addItem(listName, '')} className="btn-pill-outline text-xs py-2 px-4">

                    <Plus size={15} /> {t('btn_add_item', 'Пункт кошуу')}

                  </button>

                </Section>

              ))}

              <Section title={t('details_extra_services', 'Кошумча кызматтар (Extra Services)')}>

                {details.extra_services.map((service, index) => (

                  <div key={index} className="space-y-3 rounded-2xl border border-gray-200 p-5 bg-white shadow-sm">

                    <div className="flex justify-end">

                      <button type="button" onClick={() => removeItem('extra_services', index)} className="p-1 rounded-lg text-red-500 hover:bg-red-50">

                        <Trash2 size={16} />

                      </button>

                    </div>

                    <div className="grid gap-3 md:grid-cols-2">

                      <Field label={t('label_emoji', 'Эмодзи')} value={service.emoji ?? '✨'} placeholder="Мисалы: 🚁, 🐎" onChange={(v) => updateItem('extra_services', index, 'emoji', v)} />

                      <Field label={t('label_service_title', 'Кызматтын аталышы')} value={service.title} onChange={(v) => updateItem('extra_services', index, 'title', v)} placeholder="Мисалы: Атчан жүрүү" />

                      <Field label={t('label_service_price', 'Баасы')} type="number" value={service.price} onChange={(v) => updateItem('extra_services', index, 'price', v)} />

                      <label className="block space-y-1.5">

                        <span className="text-xs font-bold uppercase tracking-wider text-gray-700">{t('form_tour_currency', 'Валюта')}</span>

                        <select className={inputClass} value={service.currency || 'USD'} onChange={(e) => updateItem('extra_services', index, 'currency', e.target.value)}>

                          <option value="USD">USD</option>

                          <option value="KGS">KGS</option>

                        </select>

                      </label>

                      <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">

                        <input type="checkbox" checked={Boolean(service.is_active)} onChange={(e) => updateItem('extra_services', index, 'is_active', e.target.checked)} />

                        {t('label_service_active', 'Кызмат активдүү')}

                      </label>

                    </div>

                    <TextField label={t('label_service_desc', 'Сыпаттамасы')} value={service.description} onChange={(v) => updateItem('extra_services', index, 'description', v)} placeholder="Кызмат тууралуу кыскача..." />

                  </div>

                ))}

                <button type="button" onClick={() => addItem('extra_services', { emoji: '✨', title: '', description: '', price: '0', currency: 'USD', is_active: true })} className="btn-pill-outline text-xs py-2 px-4">

                  <Plus size={15} /> {t('btn_add_service', 'Кошумча кызмат кошуу')}

                </button>

              </Section>

              {/* 4-Language Auto-Translate + Manual Review Section */}
              <Section title={t('details_i18n_box_title', '🌐 4 тилдеги котормосу (KG · RU · EN · TR) — Авто-котормо + Кол менен текшерүү')}>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-indigo-950 flex items-center gap-2">
                        <Globe size={16} className="text-indigo-600" />
                        {t('details_i18n_auto_title', 'Бардык деталдарды 4 тилге автоматтык которуу жана текшерүү')}
                      </p>
                      <p className="text-xs text-indigo-700/80 mt-0.5">
                        {t('details_i18n_auto_desc', 'Жогорудагы талааларды 1 эле тилде толтуруп, «✨ 4 тилге авто-которуу» баскычын басыңыз. Туризм сөздүгү (Ысык-Көл, Соң-Көл, Сары-Челек ж.б.) катасыз которот, ал эми сиз ар бир тилди текшерип оңдой аласыз.')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAutoTranslateAllDetails}
                      disabled={translatingDetails}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
                    >
                      <Sparkles size={14} />
                      {translatingDetails ? t('form_i18n_translating', 'Которулууда...') : t('form_i18n_auto_btn', '✨ 4 тилге авто-которуу')}
                    </button>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-indigo-200/60">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex gap-1.5">
                        {LANG_TABS.map((tab) => (
                          <button
                            key={tab.code}
                            type="button"
                            onClick={() => setActiveLangTab(tab.code)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                              activeLangTab === tab.code
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowTranslationsReview((prev) => !prev)}
                        className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
                      >
                        {showTranslationsReview
                          ? t('details_hide_translations_btn', 'Котормолор тизмесин жашыруу ▲')
                          : `${t('details_show_translations_btn', 'Котормолорду көрүү жана оңдоо')} (${relevantTourTexts.length} ${t('label_texts_count', 'текст')}) ▼`}
                      </button>
                    </div>

                    {showTranslationsReview && (
                      <div className="max-h-96 overflow-y-auto space-y-2.5 pr-1">
                        {relevantTourTexts.length === 0 ? (
                          <div className="rounded-lg bg-white/80 p-3 text-xs text-indigo-900 border border-indigo-100">
                            {t('details_i18n_empty_hint', 'Бул тур үчүн азырынча тексттер жазыла элек. Жогорудагы сыпаттама, күндөр же локацияларды толтуруңуз.')}
                          </div>
                        ) : (
                          relevantTourTexts.map((origText) => {
                            const langMap = detailsI18nMap[origText] || {}
                            const isLong = origText.length > 80 || origText.includes('\n')
                            return (
                              <div key={origText} className="rounded-lg bg-white p-3 border border-slate-200 shadow-2xs space-y-1.5">
                                <div className="text-[11px] font-medium text-slate-400">
                                  {t('label_original', 'Түпнуска:')} <span className="text-slate-700 font-semibold">{origText}</span>
                                </div>
                                {isLong ? (
                                  <textarea
                                    rows={3}
                                    className="admin-input text-xs py-1.5 resize-y"
                                    value={langMap?.[activeLangTab] || ''}
                                    onChange={(e) => {
                                      const val = e.target.value
                                      setDetailsI18nMap((prev) => ({
                                        ...prev,
                                        [origText]: {
                                          ...(prev[origText] || {}),
                                          [activeLangTab]: val,
                                        },
                                      }))
                                    }}
                                    placeholder={`${activeLangTab.toUpperCase()} ${t('label_translation', 'котормосу...')}`}
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    className="admin-input text-xs py-1.5"
                                    value={langMap?.[activeLangTab] || ''}
                                    onChange={(e) => {
                                      const val = e.target.value
                                      setDetailsI18nMap((prev) => ({
                                        ...prev,
                                        [origText]: {
                                          ...(prev[origText] || {}),
                                          [activeLangTab]: val,
                                        },
                                      }))
                                    }}
                                    placeholder={`${activeLangTab.toUpperCase()} ${t('label_translation', 'котормосу...')}`}
                                  />
                                )}
                              </div>
                            )
                          })
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Section>

              <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={saving || loading}
                  className="btn-pill-dark text-xs disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving ? t('form_saving', 'Сакталууда...') : t('details_save_all_btn', 'Деталдарды сактоо')}
                </button>

                {loading && <span className="self-center text-xs text-slate-500 font-medium">{t('loading', 'Жүктөлүүдө...')}</span>}
              </div>
            </fieldset>
          </form>
        )}
        {/* Country Management Modal */}
        {showCountryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-200">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h4 className="text-base font-bold font-heading text-gray-900 flex items-center gap-2">
                  <Globe size={18} className="text-amber-600" />
                  {t('details_countries_modal_title', 'Өлкөлөрдү башкаруу')}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowCountryModal(false)}
                  className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-gray-500">
                {t('details_countries_modal_sub', 'Турлар үчүн өлкөлөрдүн тизмеси. Бул жерден жаңы өлкө кошуп же каалабаган өлкөнү өчүрө аласыз:')}
              </p>

              {/* List of current countries with delete buttons */}
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {countries.map((c) => (
                  <div
                    key={c}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-800"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      {c}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCountry(c)}
                      className="text-gray-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition"
                      title={`«${c}» өлкөсүн тизмеден өчүрүү`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add new country form */}
              <div className="pt-3 border-t border-gray-100 flex gap-2">
                <input
                  type="text"
                  value={newCountryInput}
                  onChange={(e) => setNewCountryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      e.stopPropagation()
                      handleAddCountry(e)
                    }
                  }}
                  placeholder="Жаңы өлкө (мис: Tajikistan)"
                  className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-xs outline-none focus:border-amber-600"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleAddCountry(e)
                  }}
                  className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-black transition flex items-center gap-1 shadow-sm shrink-0 cursor-pointer"
                >
                  <Plus size={14} />
                  {t('btn_add', 'Кошуу')}
                </button>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowCountryModal(false)}
                  className="px-5 py-2 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100 transition"
                >
                  {t('btn_done', 'Даяр')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>

  )

}
