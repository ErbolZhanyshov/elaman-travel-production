import { useState, useEffect } from 'react'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL, PUBLIC_SITE_URL } from '../../config/api'
import {
  Globe,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Upload,
  Check,
  Search,
  ExternalLink,
  MapPin,
  Image as ImageIcon,
  AlertCircle,
  Compass,
  Layers,
  Save,
  Sparkles,
  Tag,
} from 'lucide-react'

const getApiUrl = () => API_BASE_URL

const API_URL = getApiUrl()

const resolveImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url
  }
  return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

const HERO_LANG_TABS = [
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'ky', label: 'Кыргызча', flag: '🇰🇬' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
]

const COUNTRY_LANG_TABS = [
  { code: 'ky', label: 'Кыргызча', flag: '🇰🇬', badge: 'KG' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', badge: 'TR' },
  { code: 'en', label: 'English', flag: '🇬🇧', badge: 'EN' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', badge: 'RU' },
]

const emptyCountryTranslations = () => ({
  ky: { name: '', title: '', description: '', capital_hub: '', best_season: '', landscape: '', top_highlights: '', highlight_tags: [], cta_text: '' },
  tr: { name: '', title: '', description: '', capital_hub: '', best_season: '', landscape: '', top_highlights: '', highlight_tags: [], cta_text: '' },
  en: { name: '', title: '', description: '', capital_hub: '', best_season: '', landscape: '', top_highlights: '', highlight_tags: [], cta_text: '' },
  ru: { name: '', title: '', description: '', capital_hub: '', best_season: '', landscape: '', top_highlights: '', highlight_tags: [], cta_text: '' },
})

async function parseApiError(res, fallback = 'Сактоо ишке ашкан жок') {
  if (res.status === 401) {
    return 'Сессиянын мөөнөтү бүттү (401). Баракчаны жаңылап, админ панелге кайра кириңиз.'
  }
  try {
    const data = await res.json()
    if (data?.detail) {
      return typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
    }
    if (data?.message) return data.message
  } catch (_) {
    try {
      const text = await res.text()
      if (text) return text
    } catch (_) {}
  }
  return `${fallback} (${res.status})`
}

function detectCanonicalCountrySourceLang(fields) {
  const combined = (fields || []).filter(Boolean).join(' ').trim().toLowerCase()
  if (!combined) return 'tr'

  // 1. Cyrillic check: distinguish Kyrgyz vs Russian (default to Kyrgyz 'ky' for Elaman Travel)
  if (/[а-яёөүң]/i.test(combined)) {
    if (
      /[өүң]/i.test(combined) ||
      /(кыргызстан|кыргызстандын|нарындын|бишкек|ысык|нарын|талас|баткен|жалал-абад|чуй|чүй|ош|жана|менен|үчүн|шаары|көлү|көлдөрү|тоолору|капчыгайы|туру|боюнча|кооз|күн|саякат|саякаттоо|өлкө|борбор|кереметтүү|керемет|жаратылышы|тунук|таанышууга|мүмкүнчүлүк|берет|сиздерге|болосуздар|тоолор|жайлоо|мейманкана|конок|боз үй|тамак|жөө|жүрүш|ат|минүү|айыл|район|району|облус|облусу)/i.test(combined) ||
      /(кана|дагы|деги|догу|дөгү|шаары|району|облусу|айылы|көлү|капчыгайы|жайлоосу|ашуусу|чокусу)\b/i.test(combined)
    ) {
      return 'ky'
    }
    // Only detect Russian if explicit Russian words exist without Kyrgyz markers
    if (/\b(и|в|на|с|по|для|о|об|от|до|из|к|не|что|как|это|город|озеро|горы|ущелье|перевал|район|область|гостиница|отель|завтрак|обед|ужин|тур|день|дни|маршрут|программа|включено|не включено)\b/i.test(combined)) {
      return 'ru'
    }
    return 'ky'
  }

  // 2. Turkish specific characters: ğ, ş, ı, ç
  if (/[ğşıç]/i.test(combined)) {
    return 'tr'
  }

  // 3. Clear English check (keywords that do not exist in Turkish)
  if (/\b(the|and|in|of|with|for|to|is|our|tours|explore|best|travel|country|visit|season|landscape)\b/i.test(combined)) {
    return 'en'
  }

  // 4. Canonical country fields in this admin panel default to Turkish ('tr')
  return 'tr'
}

const defaultHeroContent = {
  badge: 'Orta Asya Destinasyonları',
  title: 'Destinasyonlar',
  description: "Bir ülke seçin ve Orta Asya'nın inanılmaz çeşitliliğini keşfedin — yüksek dağ geçitlerinden antik İpek Yolu vahalarına kadar",
  section_badge: 'Öne Çıkan Topraklar',
  section_title: 'Yolculuğunuz Sizi Nereye Götürecek?',
  benefits: [
    {
      id: 'ben-1',
      icon: '🏔️',
      text: '3 Benzersiz Ülke',
      translations: {
        tr: '3 Benzersiz Ülke',
        ky: '3 өзгөчө өлкө',
        en: '3 Unique Countries',
        ru: '3 уникальные страны',
      },
    },
    {
      id: 'ben-2',
      icon: '🧭',
      text: 'Yerel Uzman Rehberler',
      translations: {
        tr: 'Yerel Uzman Rehberler',
        ky: 'Жергиликтүү эксперт гиддер',
        en: 'Local Native Guides',
        ru: 'Местные опытные гиды',
      },
    },
    {
      id: 'ben-3',
      icon: '📋',
      text: 'Vize ve Sınır Desteği',
      translations: {
        tr: 'Vize ve Sınır Desteği',
        ky: 'Виза жана чек ара колдоосу',
        en: 'Visa & Border Support',
        ru: 'Визовая и пограничная поддержка',
      },
    },
    {
      id: 'ben-4',
      icon: '🚙',
      text: 'Sınır Ötesi Seferler',
      translations: {
        tr: 'Sınır Ötesi Seferler',
        ky: 'Өлкөлөр аралык экспедициялар',
        en: 'Cross-Border Expeditions',
        ru: 'Трансграничные экспедиции',
      },
    },
  ],
  translations: {
    tr: {
      badge: 'Orta Asya Destinasyonları',
      title: 'Destinasyonlar',
      description: "Bir ülke seçin ve Orta Asya'nın inanılmaz çeşitliliğini keşfedin — yüksek dağ geçitlerinden antik İpek Yolu vahalarına kadar",
      section_badge: 'Öne Çıkan Topraklar',
      section_title: 'Yolculuğunuz Sizi Nereye Götürecek?',
    },
    ky: {
      badge: 'Борбордук Азиянын багыттары',
      title: 'Багыттар',
      description: 'Өлкөнү тандап, Борбордук Азиянын укмуштуудай ар түрдүүлүгүн ачыңыз — бийик альп ашууларынан байыркы Жибек Жолунун оазис шаарларына чейин',
      section_badge: 'Өзгөчө аймактар',
      section_title: 'Сиздин саякатыңыз кайда алып барат?',
    },
    en: {
      badge: 'Central Asia Destinations',
      title: 'Destinations',
      description: 'Choose a country and discover the incredible diversity of Central Asia — from high alpine passes to ancient Silk Road oasis cities',
      section_badge: 'Signature Lands',
      section_title: 'Where Will Your Journey Take You?',
    },
    ru: {
      badge: 'Направления Центральной Азии',
      title: 'Направления',
      description: 'Выберите страну и откройте невероятное разнообразие Центральной Азии — от альпийских перевалов до древних оазисов Шелкового пути',
      section_badge: 'Уникальные земли',
      section_title: 'Куда приведет ваше путешествие?',
    },
  },
}

const emptyHubForm = {
  title: '',
  description: '',
  icon: '🌊',
  image_url: '',
  sort_order: 0,
  is_active: true,
}

const emptyCountryForm = {
  name: '',
  slug: '',
  flag: '📍',
  flag_badge: '',
  image_url: '',
  title: '',
  description: '',
  capital_hub: '',
  best_season: 'May – October',
  landscape: '',
  top_highlights: '',
  highlight_tags: [],
  cta_text: 'Explore Tours',
  cta_link: 'group-tours.html',
  translations: emptyCountryTranslations(),
  is_active: true,
  sort_order: 0,
}

export default function AdminDestinationsPage() {
  const { t, adminLang } = useAdminLang()
  // Tabs: 'hero' (Sayfa Üst Bilgileri), 'hubs' (En Popüler Seyahat Merkezleri), 'countries' (Destinasyon Kartları)
  const [activeTab, setActiveTab] = useState('hero')

  // Common notification & error state
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  // ─────────────────────────────────────────────────────────────
  // 1. HERO SECTION & 4 ÖZELLİK (SAYFA ÜST BİLGİLERİ)
  // ─────────────────────────────────────────────────────────────
  const [heroLoading, setHeroLoading] = useState(true)
  const [heroSaving, setHeroSaving] = useState(false)
  const [heroTranslating, setHeroTranslating] = useState(false)
  const [heroLangTab, setHeroLangTab] = useState('tr')
  const [heroContent, setHeroContent] = useState(JSON.parse(JSON.stringify(defaultHeroContent)))

  // ─────────────────────────────────────────────────────────────
  // 2. EN POPÜLER SEYAHAT MERKEZLERİ (TRAVEL HUBS)
  // ─────────────────────────────────────────────────────────────
  const [hubsLoading, setHubsLoading] = useState(true)
  const [hubHeaderSaving, setHubHeaderSaving] = useState(false)
  const [hubsHeader, setHubsHeader] = useState({
    badge: 'Regional Highlights',
    title: 'Most Popular Travel Hubs',
    subtitle: 'Key regions where our guided expeditions and private journeys take place',
  })
  const [travelHubs, setTravelHubs] = useState([])

  // Modal for Travel Hub
  const [isHubModalOpen, setIsHubModalOpen] = useState(false)
  const [editingHubId, setEditingHubId] = useState(null)
  const [hubFormData, setHubFormData] = useState(emptyHubForm)
  const [hubSaving, setHubSaving] = useState(false)
  const [hubUploadingImage, setHubUploadingImage] = useState(false)

  // ─────────────────────────────────────────────────────────────
  // 3. DESTİNASYON ÜLKE KARTLARI (COUNTRIES)
  // ─────────────────────────────────────────────────────────────
  const [countriesLoading, setCountriesLoading] = useState(true)
  const [destinations, setDestinations] = useState([])
  const [countrySearchQuery, setCountrySearchQuery] = useState('')
  const [selectedCountryStatus, setSelectedCountryStatus] = useState('all')

  // Modal for Country
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false)
  const [editingCountryId, setEditingCountryId] = useState(null)
  const [countryFormData, setCountryFormData] = useState(emptyCountryForm)
  const [countrySaving, setCountrySaving] = useState(false)
  const [countryUploadingImage, setCountryUploadingImage] = useState(false)
  const [countryLangTab, setCountryLangTab] = useState('ky')
  const [countryTranslating, setCountryTranslating] = useState(false)

  // State for Country Highlight Tags / Chips management
  const [countryNewTagInput, setCountryNewTagInput] = useState('')
  const [editingTagIndex, setEditingTagIndex] = useState(null)
  const [editingTagValue, setEditingTagValue] = useState('')
  const [transNewTagInput, setTransNewTagInput] = useState('')
  const [transEditingTagIndex, setTransEditingTagIndex] = useState(null)
  const [transEditingTagValue, setTransEditingTagValue] = useState('')

  useEffect(() => {
    fetchHeroConfig()
    fetchTravelHubs()
    fetchDestinations()
  }, [])

  // ─────────────────────────────────────────────────────────────
  // API: HERO HEADER & 4 BENEFITS
  // ─────────────────────────────────────────────────────────────
  async function fetchHeroConfig() {
    setHeroLoading(true)
    try {
      const res = await fetch(`${API_URL}/destinations/admin/page-config`, {
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Üst bilgiler yüklenemedi')
      const data = await res.json()
      const content = data.draft || data.active || defaultHeroContent
      setHeroContent(JSON.parse(JSON.stringify(content)))
    } catch (err) {
      console.warn('Hero config load warning:', err)
      setHeroContent(JSON.parse(JSON.stringify(defaultHeroContent)))
    } finally {
      setHeroLoading(false)
    }
  }

  function getHeroField(field) {
    if (heroContent.translations?.[heroLangTab]?.[field] !== undefined) {
      return heroContent.translations[heroLangTab][field]
    }
    return heroContent[field] || ''
  }

  function updateHeroField(field, value) {
    setHeroContent((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      if (!next.translations) next.translations = {}
      if (!next.translations[heroLangTab]) next.translations[heroLangTab] = {}
      next.translations[heroLangTab][field] = value
      if (heroLangTab === 'tr') {
        next[field] = value
      }
      return next
    })
  }

  function getHeroBenefitText(benefit) {
    if (!benefit) return ''
    if (benefit.translations?.[heroLangTab] !== undefined) {
      return benefit.translations[heroLangTab]
    }
    return benefit.text || ''
  }

  function updateHeroBenefit(index, field, value) {
    setHeroContent((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      const list = next.benefits || []
      if (!list[index]) return next

      if (field === 'icon') {
        list[index].icon = value
      } else if (field === 'text') {
        if (!list[index].translations) list[index].translations = {}
        list[index].translations[heroLangTab] = value
        if (heroLangTab === 'tr') {
          list[index].text = value
        }
      }
      next.benefits = list
      return next
    })
  }

  function handleAddHeroBenefit() {
    setHeroContent((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      if (!Array.isArray(next.benefits)) next.benefits = []
      next.benefits.push({
        id: `ben-${Date.now()}`,
        icon: '🏔️',
        text: '',
        translations: { tr: '', ky: '', en: '', ru: '' },
      })
      return next
    })
  }

  function handleRemoveHeroBenefit(index) {
    setHeroContent((prev) => {
      const next = JSON.parse(JSON.stringify(prev))
      next.benefits = (next.benefits || []).filter((_, i) => i !== index)
      return next
    })
  }

  async function handleAutoTranslateHero() {
    setHeroTranslating(true)
    setError('')
    try {
      const currentBadge = getHeroField('badge')
      const currentTitle = getHeroField('title')
      const currentDesc = getHeroField('description')
      const currentSecBadge = getHeroField('section_badge')
      const currentSecTitle = getHeroField('section_title')

      const payload = {
        badge: currentBadge,
        title: currentTitle,
        description: currentDesc,
        section_badge: currentSecBadge,
        section_title: currentSecTitle,
        benefits: (heroContent.benefits || []).map((b) => ({
          id: b.id,
          icon: b.icon || '🏔️',
          text: b.translations?.[heroLangTab] || b.text || '',
          translations: b.translations || {},
        })),
        source_lang: heroLangTab,
      }

      const res = await fetch(`${API_URL}/destinations/admin/page-config/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error('Otomatik çeviri yapılamadı')
      const data = await res.json()

      setHeroContent((prev) => {
        const next = JSON.parse(JSON.stringify(prev))
        next.translations = {
          ...next.translations,
          ...data.translations,
        }
        if (Array.isArray(data.benefits)) {
          next.benefits = data.benefits
        }
        return next
      })

      setNotice('✨ Üst bilgiler ve 4 özellik 4 dile (TR, KY, EN, RU) başarıyla çevrildi! Dilediğiniz sekmeyi açıp kontrol edebilir ve "Kaydet ve Yayınla" butonuna basabilirsiniz.')
      setTimeout(() => setNotice(''), 5000)
    } catch (err) {
      setError(err.message)
    } finally {
      setHeroTranslating(false)
    }
  }

  async function handleSaveHero() {
    setHeroSaving(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/destinations/admin/page-config`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: heroContent,
          publish_now: true,
        }),
      })

      if (!res.ok) throw new Error(await parseApiError(res, 'Дестинацияны сактоо ишке ашкан жок'))
      setNotice('🚀 Destinasyonlar sayfası üst bilgileri ve 4 özellik başarıyla kaydedildi ve canlı sitede yayınlandı!')
      setTimeout(() => setNotice(''), 4000)
    } catch (err) {
      setError(err.message)
    } finally {
      setHeroSaving(false)
    }
  }

  // ─────────────────────────────────────────────────────────────
  // API: TRAVEL HUBS (En Popüler Seyahat Merkezleri)
  // ─────────────────────────────────────────────────────────────
  async function fetchTravelHubs() {
    setHubsLoading(true)
    try {
      const res = await fetch(`${API_URL}/destinations/travel-hubs?include_inactive=true`, {
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Seyahat merkezleri yüklenemedi')
      const data = await res.json()
      if (data.header) {
        setHubsHeader({
          badge: data.header.badge || 'Regional Highlights',
          title: data.header.title || 'Most Popular Travel Hubs',
          subtitle: data.header.subtitle || '',
        })
      }
      setTravelHubs(data.items || [])
    } catch (err) {
      console.warn('Travel hubs load error:', err)
    } finally {
      setHubsLoading(false)
    }
  }

  async function handleSaveHubHeader(e) {
    e.preventDefault()
    setHubHeaderSaving(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/destinations/admin/travel-hubs/header`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hubsHeader),
      })
      if (!res.ok) throw new Error('Bölüm başlığı kaydedilemedi')
      setNotice('Bölüm başlığı ve açıklaması başarıyla kaydedildi!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setHubHeaderSaving(false)
    }
  }

  function handleOpenCreateHub() {
    setEditingHubId(null)
    setHubFormData({ ...emptyHubForm, sort_order: travelHubs.length })
    setIsHubModalOpen(true)
    setError('')
  }

  function handleOpenEditHub(hub) {
    setEditingHubId(hub.id)
    setHubFormData({
      title: hub.title || '',
      description: hub.description || '',
      icon: hub.icon || '🌊',
      image_url: hub.image_url || '',
      sort_order: hub.sort_order ?? 0,
      is_active: hub.is_active !== false,
    })
    setIsHubModalOpen(true)
    setError('')
  }

  async function handleHubImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setError('Fotoğraf boyutu 10 MB\'tan küçük olmalıdır')
      return
    }
    setHubUploadingImage(true)
    setError('')
    try {
      const uploadData = new FormData()
      uploadData.append('file', file)
      const res = await fetch(`${API_URL}/media/destinations/images`, {
        method: 'POST',
        credentials: 'include',
        body: uploadData,
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.detail || 'Fotoğraf yükleme başarısız')
      }
      const data = await res.json()
      const url = data.url || data.image_url
      if (!url) throw new Error('Fotoğraf URL alınamadı')
      const fullUrl = resolveImageUrl(url)
      setHubFormData((prev) => ({ ...prev, image_url: fullUrl }))
      setNotice('Fotoğraf başarıyla yüklendi!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setHubUploadingImage(false)
      if (e.target) e.target.value = ''
    }
  }

  async function handleSaveHub(e) {
    e.preventDefault()
    setHubSaving(true)
    setError('')
    try {
      if (!hubFormData.title.trim()) throw new Error('Başlık zorunludur!')
      if (!hubFormData.description.trim()) throw new Error('Açıklama zorunludur!')

      const payload = {
        title: hubFormData.title.trim(),
        description: hubFormData.description.trim(),
        icon: (hubFormData.icon || '🌊').trim(),
        image_url: (hubFormData.image_url || '').trim(),
        sort_order: Number(hubFormData.sort_order) || 0,
        is_active: Boolean(hubFormData.is_active),
      }

      const url = editingHubId
        ? `${API_URL}/destinations/admin/travel-hubs/${editingHubId}`
        : `${API_URL}/destinations/admin/travel-hubs`
      const method = editingHubId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(await parseApiError(res, 'Дестинацияны сактоо ишке ашкан жок'))
      const saved = await res.json()

      if (editingHubId) {
        setTravelHubs((prev) => prev.map((h) => (h.id === editingHubId ? saved : h)))
        setNotice('Seyahat merkezi başarıyla güncellendi!')
      } else {
        setTravelHubs((prev) => [...prev, saved])
        setNotice('Yeni seyahat merkezi başarıyla eklendi!')
      }

      setIsHubModalOpen(false)
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setHubSaving(false)
    }
  }

  async function handleDeleteHub(id) {
    try {
      const res = await fetch(`${API_URL}/destinations/admin/travel-hubs/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Silme işlemi başarısız')
      setTravelHubs((prev) => prev.filter((h) => h.id !== id))
      setNotice('Seyahat merkezi silindi!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  // ─────────────────────────────────────────────────────────────
  // API: DESTINATION COUNTRY CARDS (ÖLKӨ КАРТОЧКАЛАРЫ)
  // ─────────────────────────────────────────────────────────────
  async function fetchDestinations() {
    setCountriesLoading(true)
    try {
      const res = await fetch(`${API_URL}/destinations/?include_inactive=true`, {
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Destinasyonlar yüklenemedi')
      const data = await res.json()
      const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : []
      setDestinations(items)
    } catch (err) {
      console.warn('Destinations load error:', err)
      setDestinations([])
    } finally {
      setCountriesLoading(false)
    }
  }

  function updateCountryTranslationField(field, value) {
    setCountryFormData((prev) => {
      const trans = { ...(prev.translations || emptyCountryTranslations()) }
      const langObj = { ...(trans[countryLangTab] || {}) }
      langObj[field] = value
      trans[countryLangTab] = langObj
      return {
        ...prev,
        translations: trans,
      }
    })
  }

  async function handleAutoTranslateCountry() {
    // 1. ALWAYS prioritize the canonical inputs the user has currently entered in the form!
    const cleanDesc = (countryFormData.description || '').trim()
    const cleanName = (countryFormData.name || '').trim()
    const cleanTitle = (countryFormData.title || cleanName).trim()
    const cleanCapital = (countryFormData.capital_hub || '').trim()
    const cleanSeason = (countryFormData.best_season || '').trim()
    const cleanLandscape = (countryFormData.landscape || '').trim()
    const cleanHighlights = (countryFormData.top_highlights || '').trim()
    const cleanCtaText = (countryFormData.cta_text || 'Explore Tours').trim()

    const activeTrans = countryFormData.translations?.[countryLangTab] || {}

    const srcName = cleanName || (activeTrans.name || '').trim()
    const srcTitle = cleanTitle || (activeTrans.title || srcName).trim()
    const srcDesc = cleanDesc || (activeTrans.description || '').trim()
    const srcCapital = cleanCapital || (activeTrans.capital_hub || '').trim()
    const srcSeason = cleanSeason || (activeTrans.best_season || '').trim()
    const srcLandscape = cleanLandscape || (activeTrans.landscape || '').trim()
    const srcHighlights = cleanHighlights || (activeTrans.top_highlights || '').trim()
    const srcCta = cleanCtaText || (activeTrans.cta_text || 'Explore Tours').trim()

    const cleanTags = (countryFormData.highlight_tags || []).map((t) => String(t).trim()).filter(Boolean)
    const activeTags = Array.isArray(activeTrans.highlight_tags) ? activeTrans.highlight_tags.map((t) => String(t).trim()).filter(Boolean) : []
    const srcTags = cleanTags.length > 0 ? cleanTags : activeTags

    if (!srcName && !srcDesc) {
      setError('Которуу үчүн адегенде өлкөнүн аталышын же сүрөттөлүшүн жазыңыз.')
      return
    }
    setCountryTranslating(true)
    setError('')
    try {
      const detectedSrcLang = detectCanonicalCountrySourceLang([
        srcDesc,
        srcLandscape,
        srcHighlights,
        srcName,
        srcTitle,
        srcCapital,
      ])

      const res = await fetch(`${API_URL}/destinations/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: srcName,
          title: srcTitle,
          description: srcDesc,
          capital_hub: srcCapital,
          best_season: srcSeason,
          landscape: srcLandscape,
          top_highlights: srcHighlights,
          highlight_tags: srcTags,
          cta_text: srcCta,
          source_lang: detectedSrcLang,
        }),
      })

      if (res.status === 401 || res.status === 403) {
        throw new Error('Админ сессиясы бүтүп калды (401/403). Сураныч, кайра кириңиз.')
      }

      if (!res.ok) {
        let msg = ''
        try {
          const d = await res.json()
          msg = d.detail || d.message || ''
        } catch {}
        throw new Error(msg || `Котормо кызматы жеткиликсиз (HTTP ${res.status})`)
      }

      const data = await res.json()
      if (data && data.translations) {
        setCountryFormData((prev) => {
          const mergedTrans = { ...(prev.translations || emptyCountryTranslations()) }
          for (const lang of ['ky', 'tr', 'en', 'ru']) {
            const incomingLang = data.translations[lang] || {}
            mergedTrans[lang] = {
              ...(mergedTrans[lang] || {}),
              ...incomingLang,
            }
          }

          // Make sure source language in translations keeps the exact source text entered by the user
          const sourceLang = data.source_lang || detectedSrcLang || 'ky'
          if (mergedTrans[sourceLang]) {
            mergedTrans[sourceLang].description = srcDesc
            if (srcName) mergedTrans[sourceLang].name = srcName
            if (srcCapital) mergedTrans[sourceLang].capital_hub = srcCapital
            if (srcLandscape) mergedTrans[sourceLang].landscape = srcLandscape
            if (srcSeason) mergedTrans[sourceLang].best_season = srcSeason
            if (srcHighlights) mergedTrans[sourceLang].top_highlights = srcHighlights
            if (srcTags.length > 0) mergedTrans[sourceLang].highlight_tags = srcTags
          }

          return {
            ...prev,
            // Keep the user's canonical inputs intact! Do NOT overwrite with English!
            description: srcDesc,
            translations: mergedTrans,
          }
        })
        setNotice('✨ Өлкө сүрөттөлүшү жана бардык маалыматтары 4 тилге (KG, RU, EN, TR) ийгиликтүү которулду!')
        setTimeout(() => setNotice(''), 4000)
      }
    } catch (err) {
      setError(err.message || 'Өлкөнү которууда ката кетти.')
    } finally {
      setCountryTranslating(false)
    }
  }

  function handleOpenCreateCountry() {
    setEditingCountryId(null)
    setCountryFormData(JSON.parse(JSON.stringify(emptyCountryForm)))
    setCountryLangTab('ky')
    setCountryNewTagInput('')
    setEditingTagIndex(null)
    setEditingTagValue('')
    setTransNewTagInput('')
    setTransEditingTagIndex(null)
    setTransEditingTagValue('')
    setIsCountryModalOpen(true)
    setError('')
  }

  function handleOpenEditCountry(item) {
    setEditingCountryId(item.id)
    let parsedTranslations = emptyCountryTranslations()
    if (item.translations) {
      try {
        const raw = typeof item.translations === 'string' ? JSON.parse(item.translations) : item.translations
        if (raw && typeof raw === 'object') {
          parsedTranslations = {
            ky: { ...emptyCountryTranslations().ky, ...(raw.ky || {}) },
            tr: { ...emptyCountryTranslations().tr, ...(raw.tr || {}) },
            en: { ...emptyCountryTranslations().en, ...(raw.en || {}) },
            ru: { ...emptyCountryTranslations().ru, ...(raw.ru || {}) },
          }
        }
      } catch {
        // fallback
      }
    }

    // Ensure translations highlight_tags are proper string arrays
    for (const lang of ['ky', 'tr', 'en', 'ru']) {
      const langObj = parsedTranslations[lang]
      if (langObj) {
        if (Array.isArray(langObj.highlight_tags)) {
          langObj.highlight_tags = langObj.highlight_tags.map((t) => String(t).trim()).filter(Boolean)
        } else if (typeof langObj.highlight_tags === 'string' && langObj.highlight_tags.trim()) {
          try {
            const p = JSON.parse(langObj.highlight_tags)
            langObj.highlight_tags = Array.isArray(p) ? p.map((t) => String(t).trim()).filter(Boolean) : [langObj.highlight_tags.trim()]
          } catch {
            langObj.highlight_tags = langObj.highlight_tags.split(',').map((s) => s.trim()).filter(Boolean)
          }
        } else {
          langObj.highlight_tags = []
        }
      }
    }

    let initialTags = []
    if (Array.isArray(item.highlight_tags)) {
      initialTags = item.highlight_tags.map((t) => String(t).trim()).filter(Boolean)
    } else if (typeof item.highlight_tags === 'string' && item.highlight_tags.trim()) {
      try {
        const p = JSON.parse(item.highlight_tags)
        initialTags = Array.isArray(p) ? p.map((t) => String(t).trim()).filter(Boolean) : [item.highlight_tags.trim()]
      } catch {
        initialTags = item.highlight_tags.split(',').map((s) => s.trim()).filter(Boolean)
      }
    }

    // If highlight_tags was empty but top_highlights has comma-separated highlights, fall back safely
    if (initialTags.length === 0 && item.top_highlights && item.top_highlights.includes(',')) {
      initialTags = item.top_highlights.split(',').map((s) => s.trim()).filter(Boolean)
    }

    setCountryFormData({
      name: item.name || '',
      slug: item.slug || '',
      flag: item.flag || '📍',
      flag_badge: item.flag_badge || `${item.flag || '📍'} ${item.name || ''}`,
      image_url: item.image_url || '',
      title: item.title || item.name || '',
      description: item.description || '',
      capital_hub: item.capital_hub || '',
      best_season: item.best_season || '',
      landscape: item.landscape || '',
      top_highlights: item.top_highlights || '',
      highlight_tags: initialTags,
      cta_text: item.cta_text || 'Explore Tours',
      cta_link: item.cta_link || `group-tours.html?country=${item.name || ''}`,
      translations: parsedTranslations,
      is_active: item.is_active !== false,
      sort_order: Number(item.sort_order) || 0,
    })
    setCountryLangTab('ky')
    setCountryNewTagInput('')
    setEditingTagIndex(null)
    setEditingTagValue('')
    setTransNewTagInput('')
    setTransEditingTagIndex(null)
    setTransEditingTagValue('')
    setIsCountryModalOpen(true)
    setError('')
  }

  // ─────────────────────────────────────────────────────────────
  // HIGHLIGHT TAGS / CHIPS MANAGEMENT HANDLERS
  // ─────────────────────────────────────────────────────────────
  function handleAddHighlightTag() {
    const val = countryNewTagInput.trim()
    if (!val) return
    const incoming = val.split(',').map((s) => s.trim()).filter(Boolean)
    setCountryFormData((prev) => {
      const existing = prev.highlight_tags || []
      const existingLower = new Set(existing.map((t) => t.toLowerCase()))
      const toAdd = incoming.filter((t) => !existingLower.has(t.toLowerCase()))
      if (toAdd.length === 0) return prev
      const newTags = [...existing, ...toAdd]
      const newTrans = { ...(prev.translations || emptyCountryTranslations()) }
      // Sync newly added tags to each language translation
      ;['ky', 'tr', 'en', 'ru'].forEach((lang) => {
        if (newTrans[lang]) {
          const langTags = Array.isArray(newTrans[lang].highlight_tags) ? [...newTrans[lang].highlight_tags] : []
          newTrans[lang] = {
            ...newTrans[lang],
            highlight_tags: [...langTags, ...toAdd],
          }
        }
      })
      return {
        ...prev,
        highlight_tags: newTags,
        translations: newTrans,
      }
    })
    setCountryNewTagInput('')
  }

  function handleRemoveHighlightTag(idxToRemove) {
    setCountryFormData((prev) => {
      const newTags = (prev.highlight_tags || []).filter((_, i) => i !== idxToRemove)
      const newTrans = { ...(prev.translations || emptyCountryTranslations()) }
      // Remove corresponding tag from all language translations so deleted tags never linger
      ;['ky', 'tr', 'en', 'ru'].forEach((lang) => {
        if (newTrans[lang] && Array.isArray(newTrans[lang].highlight_tags)) {
          newTrans[lang] = {
            ...newTrans[lang],
            highlight_tags: newTrans[lang].highlight_tags.filter((_, i) => i !== idxToRemove),
          }
        }
      })
      return {
        ...prev,
        highlight_tags: newTags,
        translations: newTrans,
      }
    })
    if (editingTagIndex === idxToRemove) {
      setEditingTagIndex(null)
      setEditingTagValue('')
    }
  }

  function handleStartEditHighlightTag(idx, currentText) {
    setEditingTagIndex(idx)
    setEditingTagValue(currentText)
  }

  function handleSaveEditHighlightTag(idx) {
    const val = editingTagValue.trim()
    if (!val) {
      handleRemoveHighlightTag(idx)
      return
    }
    setCountryFormData((prev) => {
      const updated = [...(prev.highlight_tags || [])]
      updated[idx] = val
      return {
        ...prev,
        highlight_tags: updated,
      }
    })
    setEditingTagIndex(null)
    setEditingTagValue('')
  }

  function handleCancelEditHighlightTag() {
    setEditingTagIndex(null)
    setEditingTagValue('')
  }

  function handleAddTransHighlightTag() {
    const val = transNewTagInput.trim()
    if (!val) return
    const incoming = val.split(',').map((s) => s.trim()).filter(Boolean)
    setCountryFormData((prev) => {
      const trans = { ...(prev.translations || emptyCountryTranslations()) }
      const langObj = { ...(trans[countryLangTab] || {}) }
      const existing = Array.isArray(langObj.highlight_tags) ? langObj.highlight_tags : []
      const existingLower = new Set(existing.map((t) => t.toLowerCase()))
      const toAdd = incoming.filter((t) => !existingLower.has(t.toLowerCase()))
      langObj.highlight_tags = [...existing, ...toAdd]
      trans[countryLangTab] = langObj
      return {
        ...prev,
        translations: trans,
      }
    })
    setTransNewTagInput('')
  }

  function handleRemoveTransHighlightTag(idxToRemove) {
    setCountryFormData((prev) => {
      const trans = { ...(prev.translations || emptyCountryTranslations()) }
      const langObj = { ...(trans[countryLangTab] || {}) }
      const existing = Array.isArray(langObj.highlight_tags) ? langObj.highlight_tags : []
      langObj.highlight_tags = existing.filter((_, i) => i !== idxToRemove)
      trans[countryLangTab] = langObj
      return {
        ...prev,
        translations: trans,
      }
    })
    if (transEditingTagIndex === idxToRemove) {
      setTransEditingTagIndex(null)
      setTransEditingTagValue('')
    }
  }

  function handleStartEditTransHighlightTag(idx, currentText) {
    setTransEditingTagIndex(idx)
    setTransEditingTagValue(currentText)
  }

  function handleSaveEditTransHighlightTag(idx) {
    const val = transEditingTagValue.trim()
    if (!val) {
      handleRemoveTransHighlightTag(idx)
      return
    }
    setCountryFormData((prev) => {
      const trans = { ...(prev.translations || emptyCountryTranslations()) }
      const langObj = { ...(trans[countryLangTab] || {}) }
      const existing = Array.isArray(langObj.highlight_tags) ? [...langObj.highlight_tags] : []
      existing[idx] = val
      langObj.highlight_tags = existing
      trans[countryLangTab] = langObj
      return {
        ...prev,
        translations: trans,
      }
    })
    setTransEditingTagIndex(null)
    setTransEditingTagValue('')
  }

  function handleCancelEditTransHighlightTag() {
    setTransEditingTagIndex(null)
    setTransEditingTagValue('')
  }

  async function handleToggleCountryStatus(item) {
    try {
      const res = await fetch(`${API_URL}/destinations/${item.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !item.is_active }),
      })
      if (!res.ok) throw new Error('Durum değiştirilemedi')
      setDestinations((prev) =>
        prev.map((d) => (d.id === item.id ? { ...d, is_active: !d.is_active } : d))
      )
      setNotice(`«${item.name}» durumu güncellendi!`)
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDeleteCountry(id) {
    try {
      const res = await fetch(`${API_URL}/destinations/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Silme işlemi başarısız')
      setDestinations((prev) => prev.filter((d) => d.id !== id))
      setNotice('Destinasyon silindi!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleCountryImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setError('Fotoğraf boyutu 10 MB\'tan küçük olmalıdır')
      return
    }
    setCountryUploadingImage(true)
    setError('')
    try {
      const uploadData = new FormData()
      uploadData.append('file', file)
      const res = await fetch(`${API_URL}/media/destinations/images`, {
        method: 'POST',
        credentials: 'include',
        body: uploadData,
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.detail || 'Fotoğraf yükleme başarısız')
      }
      const data = await res.json()
      const url = data.url || data.image_url
      if (!url) throw new Error('Fotoğraf URL alınamadı')
      const fullUrl = resolveImageUrl(url)
      setCountryFormData((prev) => ({ ...prev, image_url: fullUrl }))
      setNotice('Fotoğraf başarıyla yüklendi!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setCountryUploadingImage(false)
      if (e.target) e.target.value = ''
    }
  }

  async function handleSaveCountry(e) {
    e.preventDefault()
    setCountrySaving(true)
    setError('')
    try {
      const canonicalName = (countryFormData.name || '').trim()
      if (!canonicalName) throw new Error('Өлкөнүн аталышы милдеттүү!')

      const canonicalDesc = (countryFormData.description || '').trim()
      const cleanTags = (countryFormData.highlight_tags || []).map((t) => String(t).trim()).filter(Boolean)

      // Ensure translations highlight_tags are saved cleanly as string arrays and stay in sync with cleanTags
      const cleanTranslations = {}
      for (const [lang, tData] of Object.entries(countryFormData.translations || {})) {
        if (tData && typeof tData === 'object') {
          const lTags = Array.isArray(tData.highlight_tags)
            ? tData.highlight_tags.map((t) => String(t).trim()).filter(Boolean)
            : []
          cleanTranslations[lang] = {
            ...tData,
            highlight_tags: cleanTags.length === 0 ? [] : (lTags.length === cleanTags.length ? lTags : cleanTags),
          }
        }
      }

      // If user typed a canonical description in Kyrgyz, ensure cleanTranslations.ky has it
      if (canonicalDesc) {
        if (!cleanTranslations.ky) cleanTranslations.ky = {}
        cleanTranslations.ky.description = canonicalDesc
      }

      // Auto-populate translations for missing or empty target languages before saving
      const hasMissingTrans = !cleanTranslations.en?.description || !cleanTranslations.ru?.description || !cleanTranslations.tr?.description
      if (canonicalDesc && hasMissingTrans) {
        try {
          const trRes = await fetch(`${API_URL}/destinations/auto-translate`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: canonicalName,
              description: canonicalDesc,
              capital_hub: countryFormData.capital_hub || '',
              best_season: countryFormData.best_season || '',
              landscape: countryFormData.landscape || '',
              top_highlights: countryFormData.top_highlights || '',
              highlight_tags: cleanTags,
              source_lang: detectCanonicalCountrySourceLang([canonicalDesc, canonicalName]),
            }),
          })
          if (trRes.ok) {
            const trData = await trRes.json()
            if (trData?.translations) {
              for (const lang of ['ky', 'tr', 'en', 'ru']) {
                if (trData.translations[lang]) {
                  cleanTranslations[lang] = {
                    ...(cleanTranslations[lang] || {}),
                    ...trData.translations[lang],
                  }
                }
              }
            }
          }
        } catch (_) {}
      }

      let topHighlightsVal = (countryFormData.top_highlights || '').trim()
      if (!topHighlightsVal && cleanTags.length > 0) {
        topHighlightsVal = cleanTags.slice(0, 2).join(' & ')
      }

      const payload = {
        name: canonicalName,
        slug: countryFormData.slug?.trim() || undefined,
        flag: countryFormData.flag?.trim() || '📍',
        flag_badge: countryFormData.flag_badge?.trim() || `${countryFormData.flag?.trim() || '📍'} ${canonicalName}`,
        image_url: (countryFormData.image_url || '').trim(),
        title: (countryFormData.title || canonicalName).trim(),
        description: (countryFormData.description || '').trim(),
        capital_hub: (countryFormData.capital_hub || '').trim(),
        best_season: (countryFormData.best_season || '').trim(),
        landscape: (countryFormData.landscape || '').trim(),
        top_highlights: topHighlightsVal,
        highlight_tags: cleanTags,
        cta_text: (countryFormData.cta_text || 'Explore Tours').trim(),
        cta_link: (countryFormData.cta_link || `group-tours.html?country=${encodeURIComponent(canonicalName)}`).trim(),
        translations: cleanTranslations,
        is_active: Boolean(countryFormData.is_active),
        sort_order: Number(countryFormData.sort_order) || 0,
      }

      const url = editingCountryId ? `${API_URL}/destinations/${editingCountryId}` : `${API_URL}/destinations/`
      const method = editingCountryId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(await parseApiError(res, 'Дестинацияны сактоо ишке ашкан жок'))
      const saved = await res.json()

      if (editingCountryId) {
        setDestinations((prev) => prev.map((d) => (d.id === editingCountryId ? saved : d)))
        setNotice('Destinasyon başarıyla güncellendi!')
      } else {
        setDestinations((prev) => [...prev, saved])
        setNotice('Yeni destinasyon başarıyla eklendi!')
      }

      setIsCountryModalOpen(false)
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setCountrySaving(false)
    }
  }

  const safeDestinations = Array.isArray(destinations) ? destinations : []
  const filteredCountries = safeDestinations.filter((item) => {
    const query = (countrySearchQuery || '').toLowerCase()
    const matchesSearch =
      (item.name || '').toLowerCase().includes(query) ||
      (item.title || '').toLowerCase().includes(query) ||
      (item.description || '').toLowerCase().includes(query) ||
      (Array.isArray(item.highlight_tags) && item.highlight_tags.some((t) => String(t).toLowerCase().includes(query)))
    const matchesStatus =
      selectedCountryStatus === 'all' ||
      (selectedCountryStatus === 'active' && item.is_active) ||
      (selectedCountryStatus === 'inactive' && !item.is_active)
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* ─────────────────────────────────────────────────────────────
          TOP HEADER
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="p-2 sm:p-2.5 bg-blue-50 text-blue-600 rounded-xl flex-shrink-0">
              <Compass className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                {t('dest_title', 'Destinations (Багыттар)')}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                {t('dest_sub', 'Кыргызстан, Өзбекстан, Казакстан, Түркия хабдарын башкаруу')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => window.open(`${PUBLIC_SITE_URL}/destinations.html`, '_blank')}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 text-slate-500" />
            <span>{t('btn_view_site', 'Сайттан көрүү')}</span>
          </button>

          <button
            onClick={() => {
              fetchHeroConfig()
              fetchTravelHubs()
              fetchDestinations()
            }}
            disabled={heroLoading || hubsLoading || countriesLoading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 ${(heroLoading || hubsLoading || countriesLoading) ? 'animate-spin' : ''}`} />
            <span>{t('btn_refresh', 'Жаңылоо')}</span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          NOTICES & ERRORS
      ───────────────────────────────────────────────────────────── */}
      {notice && (
        <div className="p-3.5 sm:p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm flex items-center gap-2 animate-in fade-in">
          <Check className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-medium">{notice}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 sm:p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs sm:text-sm flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MAIN TABS (3 SEKMELİ YÖNETİM)
      ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row border-b border-slate-200 bg-white rounded-xl p-1.5 shadow-sm gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('hero')}
          className={`flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
            activeTab === 'hero'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-4 h-4 flex-shrink-0" />
          <span>1. {adminLang === 'ru' ? 'Шапка и 4 преимущества (4 языка)' : adminLang === 'tr' ? 'Sayfa Üst Bilgileri & 4 Özellik (4 Dile Çeviri)' : 'Башкы маалымат жана 4 өзгөчөлүк'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('hubs')}
          className={`flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
            activeTab === 'hubs'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4 flex-shrink-0" />
          <span>2. {adminLang === 'ru' ? 'Туристические хабы' : adminLang === 'tr' ? 'Seyahat Merkezleri' : 'Саякат хабдары'} ({travelHubs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('countries')}
          className={`flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
            activeTab === 'countries'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Globe className="w-4 h-4 flex-shrink-0" />
          <span>3. {adminLang === 'ru' ? 'Направления по странам' : adminLang === 'tr' ? 'Ülke Destinasyonları' : 'Өлкө багыттары'} ({safeDestinations.length})</span>
        </button>
      </div>

      {/* ═════════════════════════════════════════════════════════════
          TAB 1: SAYFA ÜST BİLGİLERİ & 4 ÖZELLİK (4 DİLE OTOMATİK ÇEVİRİ)
      ═════════════════════════════════════════════════════════════ */}
      {activeTab === 'hero' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            {/* Action Bar for Hero Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {adminLang === 'ru' ? 'Шапка страницы (Hero Header) & Преимущества' : adminLang === 'tr' ? 'Sayfa Üst Bölümü (Hero Header) & Özellikler' : 'Башкы бөлүм (Hero Header) жана Артыкчылыктар'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {adminLang === 'ru' ? 'Заголовок, описание и 4 преимущества на странице направлений' : adminLang === 'tr' ? 'Destinasyonlar sayfasının en üstündeki başlık, açıklama ve 4 özellik alanı' : 'Багыттар баракчасынын башындагы аталыш, түшүндүрмө жана 4 артыкчылык'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleAutoTranslateHero}
                  disabled={heroTranslating}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition disabled:opacity-50"
                >
                  <Sparkles className={`w-4 h-4 ${heroTranslating ? 'animate-spin' : ''}`} />
                  <span>{heroTranslating ? (adminLang === 'ru' ? 'Переводится...' : adminLang === 'tr' ? 'Çevriliyor...' : 'Которулууда...') : (adminLang === 'ru' ? '✨ Авто-перевод на 4 языка' : adminLang === 'tr' ? '✨ 4 Dile Otomatik Çevir' : '✨ 4 тилге авто-которуу')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveHero}
                  disabled={heroSaving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{heroSaving ? (adminLang === 'ru' ? 'Сохранение...' : adminLang === 'tr' ? 'Kaydediliyor...' : 'Сакталууда...') : (adminLang === 'ru' ? 'Сохранить и опубликовать' : adminLang === 'tr' ? 'Kaydet ve Canlıda Yayınla' : 'Сактоо жана жарыялоо')}</span>
                </button>
              </div>
            </div>

            {/* Language Switcher Tabs */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">{adminLang === 'ru' ? 'Язык редактирования:' : adminLang === 'tr' ? 'Düzenlenen Dil:' : 'Түзөтүлүүчү тил:'}</span>
                <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {HERO_LANG_TABS.map((tab) => (
                    <button
                      key={tab.code}
                      type="button"
                      onClick={() => setHeroLangTab(tab.code)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                        heroLangTab === tab.code
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{tab.flag}</span>
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <span className="text-xs text-slate-500">
                Metinleri yazıp "4 Dile Otomatik Çevir" butonuna bastığınızda diğer 3 dil otomatik doldurulur.
              </span>
            </div>

            {/* Form Inputs for Active Language */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Üst Etiket (Badge) [{heroLangTab.toUpperCase()}]
                  </label>
                  <input
                    type="text"
                    value={getHeroField('badge')}
                    onChange={(e) => updateHeroField('badge', e.target.value)}
                    placeholder="Orta Asya Destinasyonları"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ana Başlık (Title) [{heroLangTab.toUpperCase()}] *
                  </label>
                  <input
                    type="text"
                    required
                    value={getHeroField('title')}
                    onChange={(e) => updateHeroField('title', e.target.value)}
                    placeholder="Destinasyonlar"
                    className="w-full px-3.5 py-2 text-sm font-bold border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Açıklama Metni (Description) [{heroLangTab.toUpperCase()}] *
                </label>
                <textarea
                  rows={2}
                  required
                  value={getHeroField('description')}
                  onChange={(e) => updateHeroField('description', e.target.value)}
                  placeholder="Bir ülke seçin ve Orta Asya'nın inanılmaz çeşitliliğini keşfedin — yüksek dağ geçitlerinden antik İpek Yolu vahalarına kadar"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* 4 Benefits Row */}
            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-blue-600" />
                    <span>Özellik / Fayda Etiketleri (4 Adet İkon ve Metin)</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Başlığın altındaki güven ve özellik kutuları (örn: 🏔️ 3 Benzersiz Ülke, 🧭 Yerel Uzman Rehberler...)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddHeroBenefit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Yeni Ekle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(heroContent.benefits || []).map((b, idx) => (
                  <div
                    key={b.id || idx}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 hover:border-slate-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">#{idx + 1}. Özellik</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveHeroBenefit(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                        title="Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={b.icon || '🏔️'}
                        onChange={(e) => updateHeroBenefit(idx, 'icon', e.target.value)}
                        placeholder="🏔️"
                        className="w-12 text-center text-lg py-1.5 border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        title="İkon (emoji)"
                      />
                      <input
                        type="text"
                        value={getHeroBenefitText(b)}
                        onChange={(e) => updateHeroBenefit(idx, 'text', e.target.value)}
                        placeholder="Özellik metni..."
                        className="flex-1 px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Dil: <strong className="text-slate-600 uppercase">{heroLangTab}</strong></span>
                      {b.translations && Object.keys(b.translations).length > 1 && (
                        <span className="text-emerald-600 font-medium">4 Dilli ✓</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════
          TAB 2: EN POPÜLER SEYAHAT MERKEZLERİ (MOST POPULAR TRAVEL HUBS)
      ═════════════════════════════════════════════════════════════ */}
      {activeTab === 'hubs' && (
        <div className="space-y-6">
          {/* Section Header Settings Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {adminLang === 'ru' ? 'Заголовок и описание раздела' : adminLang === 'tr' ? 'Bölümün Başlık ve Açıklaması' : 'Бөлүмдүн аталышы жана түшүндүрмөсү'}
                </h3>
                <p className="text-xs text-slate-500">
                  {adminLang === 'ru' ? 'Бейдж, заголовок и описание для блока "Популярные туристические центры"' : adminLang === 'tr' ? '"En Popüler Seyahat Merkezleri" bölümünün üst etiketi, ana başlığı ve açıklaması' : '«Популярдуу саякат борборлору» бөлүмүнүн энбелгиси, аталышы жана түшүндүрмөсү'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleSaveHubHeader}
                disabled={hubHeaderSaving}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{hubHeaderSaving ? (adminLang === 'ru' ? 'Сохранение...' : adminLang === 'tr' ? 'Kaydediliyor...' : 'Сакталууда...') : (adminLang === 'ru' ? 'Сохранить заголовок' : adminLang === 'tr' ? 'Başlığı Kaydet' : 'Аталышты сактоо')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {adminLang === 'ru' ? 'Бейдж (Badge)' : adminLang === 'tr' ? 'Üst Etiket (Badge)' : 'Энбелги (Badge)'}
                </label>
                <input
                  type="text"
                  value={hubsHeader.badge}
                  onChange={(e) => setHubsHeader((p) => ({ ...p, badge: e.target.value }))}
                  placeholder="Regional Highlights"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {adminLang === 'ru' ? 'Основной заголовок (Title) *' : adminLang === 'tr' ? 'Ana Başlık (Title) *' : 'Негизги аталышы (Title) *'}
                </label>
                <input
                  type="text"
                  required
                  value={hubsHeader.title}
                  onChange={(e) => setHubsHeader((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Most Popular Travel Hubs"
                  className="w-full px-3.5 py-2 text-sm font-bold border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {adminLang === 'ru' ? 'Подзаголовок / Описание (Subtitle)' : adminLang === 'tr' ? 'Açıklama Metni (Subtitle)' : 'Түшүндүрмөсү (Subtitle)'}
                </label>
                <input
                  type="text"
                  value={hubsHeader.subtitle}
                  onChange={(e) => setHubsHeader((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="Key regions where our guided expeditions take place"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Hub Cards Action Bar */}
          <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {adminLang === 'ru' ? 'Карточки туристических центров' : adminLang === 'tr' ? 'Seyahat Merkezi Kartları' : 'Саякат хабдарынын карталары'}
              </h3>
              <p className="text-xs text-slate-500">
                {adminLang === 'ru' ? 'Центры на сайте (Иссык-Куль, Сон-Куль, Алматы, Шелковый путь и др.)' : adminLang === 'tr' ? 'Sitede gösterilen merkezler (Issyk-Kul, Son-Kul, Almaty, Silk Road vb.)' : 'Сайттагы хабдар (Ысык-Көл, Соң-Көл, Алматы, Жибек Жолу ж.б.)'}
              </p>
            </div>

            <button
              onClick={handleOpenCreateHub}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>{adminLang === 'ru' ? '+ Добавить центр' : adminLang === 'tr' ? '+ Yeni Merkez Ekle' : '+ Жаңы хаб кошуу'}</span>
            </button>
          </div>

          {/* Hub Cards Grid */}
          {hubsLoading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">Yükleniyor...</p>
            </div>
          ) : travelHubs.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <Compass className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-700">Henüz seyahat merkezi eklenmemiş</p>
              <p className="text-sm text-slate-400 mt-1">Yeni merkez eklemek için yukarıdaki butonu kullanın.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {travelHubs.map((hub) => (
                <div
                  key={hub.id}
                  className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition hover:shadow-md ${
                    hub.is_active ? 'border-slate-200' : 'border-amber-200 bg-amber-50/20'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden text-2xl">
                        {hub.image_url ? (
                          <img
                            src={resolveImageUrl(hub.image_url)}
                            alt={hub.title}
                            className="w-full h-full object-cover"
                            onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                          />
                        ) : (
                          <span>{hub.icon || '🌊'}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            hub.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {hub.is_active ? 'Aktif' : 'Gizli'}
                        </span>
                        <span className="text-[11px] text-slate-400 font-bold">#{hub.sort_order ?? 0}</span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-slate-900">{hub.title}</h4>
                      <p className="text-xs text-slate-600 line-clamp-3 mt-1.5 leading-relaxed">{hub.description}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEditHub(hub)}
                      className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Düzenle"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteHub(hub.id)}
                      className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════
          TAB 3: DESTİNASYON ÜLKE KARTLARI (COUNTRIES)
      ═════════════════════════════════════════════════════════════ */}
      {activeTab === 'countries' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ülke ara..."
                  value={countrySearchQuery}
                  onChange={(e) => setCountrySearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <select
                value={selectedCountryStatus}
                onChange={(e) => setSelectedCountryStatus(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Tümü ({destinations.length})</option>
                <option value="active">Yayında ({destinations.filter((d) => d.is_active).length})</option>
                <option value="inactive">Gizli ({destinations.filter((d) => !d.is_active).length})</option>
              </select>
            </div>

            <button
              onClick={handleOpenCreateCountry}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>{adminLang === 'ru' ? '+ Добавить направление' : adminLang === 'tr' ? '+ Yeni Destinasyon Ekle' : '+ Жаңы багыт кошуу'}</span>
            </button>
          </div>

          {countriesLoading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">{adminLang === 'ru' ? 'Загрузка направлений...' : adminLang === 'tr' ? 'Destinasyonlar yükleniyor...' : 'Багыттар жүктөлүүдө...'}</p>
            </div>
          ) : filteredCountries.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <Globe className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-700">{adminLang === 'ru' ? 'Направления не найдены' : adminLang === 'tr' ? 'Destinasyon bulunamadı' : 'Багыттар табылган жок'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCountries.map((dest) => (
                <div
                  key={dest.id}
                  className={`bg-white rounded-2xl border overflow-hidden shadow-sm flex flex-col transition hover:shadow-md ${
                    dest.is_active ? 'border-slate-200' : 'border-amber-200 bg-amber-50/20'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                    <img
                      src={dest.image_url ? resolveImageUrl(dest.image_url) : 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80'}
                      alt={dest.title || dest.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80'
                      }}
                    />
                    <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-white/20">
                      <span>{dest.flag || '📍'}</span>
                      <span>{dest.name}</span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm ${
                          dest.is_active ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-amber-950'
                        }`}
                      >
                        {dest.is_active ? 'Yayında' : 'Gizli'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{dest.title || dest.name}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">{dest.description || 'Açıklama yok'}</p>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Başkent / Merkez:</span>
                        <strong className="text-slate-800">{dest.capital_hub || '—'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">En İyi Sezon:</span>
                        <strong className="text-slate-800">{dest.best_season || '—'}</strong>
                      </div>
                      {Array.isArray(dest.highlight_tags) && dest.highlight_tags.length > 0 && (
                        <div className="pt-1.5 border-t border-slate-200/70">
                          <span className="text-[10px] font-semibold text-slate-500 block mb-1">
                            Öne Çıkan Yerler ({dest.highlight_tags.length}):
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {dest.highlight_tags.slice(0, 4).map((t, idx) => (
                              <span
                                key={idx}
                                className="inline-block px-2 py-0.5 text-[10px] font-medium bg-white text-slate-700 rounded-full border border-slate-200 shadow-2xs"
                              >
                                {t}
                              </span>
                            ))}
                            {dest.highlight_tags.length > 4 && (
                              <span className="inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                                +{dest.highlight_tags.length - 4}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 mt-auto flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleCountryStatus(dest)}
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition ${
                          dest.is_active
                            ? 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
                            : 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {dest.is_active ? 'Gizle' : 'Yayınla'}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditCountry(dest)}
                          className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Düzenle"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCountry(dest.id)}
                          className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════
          MODAL: TRAVEL HUB (Seyahat Merkezi Ekle / Düzenle)
      ═════════════════════════════════════════════════════════════ */}
      {isHubModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full my-auto max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Sticky Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white shrink-0">
              <h3 className="text-base font-bold text-slate-900">
                {editingHubId ? 'Саякат борборун түзөтүү' : 'Жаңы саякат борборун кошуу'}
              </h3>
              <button
                type="button"
                onClick={() => setIsHubModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <form id="hubForm" onSubmit={handleSaveHub} className="flex-1 overflow-y-auto overscroll-contain px-6 py-4 space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Иконка (Emoji)</label>
                  <input
                    type="text"
                    value={hubFormData.icon}
                    onChange={(e) => setHubFormData((p) => ({ ...p, icon: e.target.value }))}
                    placeholder="🌊"
                    className="w-full px-2.5 py-2 text-center text-lg border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Аталышы (Title) *</label>
                  <input
                    type="text"
                    required
                    value={hubFormData.title}
                    onChange={(e) => setHubFormData((p) => ({ ...p, title: e.target.value }))}
                    placeholder="мис: Ысык-Көл же Соң-Көл"
                    className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Сүрөттөлүшү (Description) *</label>
                <textarea
                  required
                  rows={3}
                  value={hubFormData.description}
                  onChange={(e) => setHubFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Бул саякат борбору тууралуу кыскача..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none"
                />
              </div>

              {/* Photo Upload for Hub */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Сүрөт (Иконканын ордуна сүрөт колдонсоңуз болот)</label>
                <div className="flex items-center gap-3">
                  {hubFormData.image_url ? (
                    <img
                      src={resolveImageUrl(hubFormData.image_url)}
                      alt="Hub"
                      className="w-12 h-12 rounded-xl object-cover border"
                      onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                      onLoad={(e) => { e.currentTarget.style.opacity = '1' }}
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}

                  <label className="cursor-pointer px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition border flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Сүрөт жүктөө</span>
                    <input type="file" accept="image/*" onChange={handleHubImageUpload} className="hidden" />
                  </label>

                  {hubFormData.image_url && (
                    <button
                      type="button"
                      onClick={() => setHubFormData((p) => ({ ...p, image_url: '' }))}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Өчүрүү
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={hubFormData.image_url}
                  onChange={(e) => setHubFormData((p) => ({ ...p, image_url: e.target.value }))}
                  placeholder="же сүрөттүн интернеттеги шилтемеси (URL)..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                {hubUploadingImage && <p className="text-xs text-blue-600 animate-pulse">Сүрөт жүктөлүүдө...</p>}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Сайттагы ирети</label>
                  <input
                    type="number"
                    value={hubFormData.sort_order}
                    onChange={(e) => setHubFormData((p) => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hubFormData.is_active}
                      onChange={(e) => setHubFormData((p) => ({ ...p, is_active: e.target.checked }))}
                      className="w-4 h-4 text-emerald-600 rounded"
                    />
                    <span className="text-xs font-bold text-slate-800">
                      {hubFormData.is_active ? '🟢 Сайтта активдүү' : '🟡 Жашыруун'}
                    </span>
                  </label>
                </div>
              </div>
            </form>

            {/* Sticky Footer */}
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-slate-100 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setIsHubModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200/70 rounded-lg transition"
              >
                Жокко чыгаруу
              </button>
              <button
                type="submit"
                form="hubForm"
                disabled={hubSaving}
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition"
              >
                {hubSaving ? 'Сакталууда...' : 'Сактоо'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════
          MODAL: COUNTRY CARD (Destinasyon Kartı Ekle / Düzenle)
      ═════════════════════════════════════════════════════════════ */}
      {isCountryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full my-auto max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Sticky Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white shrink-0">
              <h3 className="text-base font-bold text-slate-900">
                {editingCountryId ? 'Багытты түзөтүү' : 'Жаңы багыт кошуу'}
              </h3>
              <button
                type="button"
                onClick={() => setIsCountryModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-xs shrink-0">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Scrollable Body */}
            <form id="countryForm" onSubmit={handleSaveCountry} className="flex-1 overflow-y-auto overscroll-contain px-6 py-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Желек (Emoji)</label>
                  <input
                    type="text"
                    value={countryFormData.flag}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, flag: e.target.value }))}
                    placeholder="🇰🇬"
                    className="w-full px-2.5 py-2 text-center text-lg border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Өлкөнүн аталышы *</label>
                  <input
                    type="text"
                    required
                    value={countryFormData.name}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, name: e.target.value }))}
                    placeholder="мис: Кыргызстан же Казакстан"
                    className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Photo Upload for Country */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Башкы сүрөт (Обложка)</label>
                <div className="flex items-center gap-3">
                  {countryFormData.image_url ? (
                    <img
                      src={resolveImageUrl(countryFormData.image_url)}
                      alt="Cover"
                      className="w-16 h-12 rounded-xl object-cover border"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop&q=80'
                      }}
                    />
                  ) : (
                    <div className="w-16 h-12 rounded-xl bg-slate-100 border flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}

                  <label
                    htmlFor="country-image-upload"
                    className={`cursor-pointer px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition border flex items-center gap-1.5 ${
                      countryUploadingImage ? 'opacity-60 cursor-not-allowed' : ''
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{countryUploadingImage ? 'Жүктөлүүдө...' : 'Сүрөт жүктөө (R2)'}</span>
                    <input
                      id="country-image-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      onChange={handleCountryImageUpload}
                      disabled={countryUploadingImage}
                      className="hidden"
                    />
                  </label>

                  {countryFormData.image_url && (
                    <button
                      type="button"
                      onClick={() => setCountryFormData((p) => ({ ...p, image_url: '' }))}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Өчүрүү
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={countryFormData.image_url}
                  onChange={(e) => setCountryFormData((p) => ({ ...p, image_url: e.target.value }))}
                  placeholder="же сүрөттүн интернеттеги шилтемеси..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                {countryUploadingImage && <p className="text-xs text-blue-600 animate-pulse">Сүрөт жүктөлүүдө...</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-800">
                    Сүрөттөлүшү (Description)
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoTranslateCountry}
                    disabled={countryTranslating || !(countryFormData.description || countryFormData.name)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50 shadow-2xs cursor-pointer"
                    title="Сүрөттөлүштү жана маалыматтарды 4 тилге (KG, RU, EN, TR) заматта авто-которуу"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${countryTranslating ? 'animate-spin' : ''}`} />
                    <span>{countryTranslating ? 'Которулууда...' : '✨ 4 тилге авто-которуу'}</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={countryFormData.description}
                  onChange={(e) => {
                    const val = e.target.value
                    setCountryFormData((p) => {
                      const nextTrans = { ...(p.translations || emptyCountryTranslations()) }
                      if (nextTrans.ky) {
                        nextTrans.ky = { ...nextTrans.ky, description: val }
                      }
                      return { ...p, description: val, translations: nextTrans }
                    })
                  }}
                  placeholder="Өлкө жөнүндө кыскача маалымат (Кыргызча же башка тилде)..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-emerald-600"
                />

                {/* 4-Language Translation Preview and Quick Inline Editor */}
                <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                      <span>🌐</span>
                      <span>4 тилдеги котормосу:</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {COUNTRY_LANG_TABS.map((tab) => {
                        const tDesc = (countryFormData.translations?.[tab.code]?.description || '').trim()
                        const isCurrent = countryLangTab === tab.code
                        return (
                          <button
                            key={tab.code}
                            type="button"
                            onClick={() => setCountryLangTab(tab.code)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                              isCurrent
                                ? 'bg-slate-900 text-white shadow-2xs'
                                : tDesc
                                ? 'bg-emerald-100/80 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                                : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-400'
                            }`}
                            title={tDesc ? `${tab.label}: ${tDesc.slice(0, 70)}...` : `${tab.label}: толтурула элек`}
                          >
                            <span>{tab.flag}</span>
                            <span>{tab.badge}</span>
                            {tDesc ? <span className="text-emerald-600 font-bold">✓</span> : <span className="text-slate-400">···</span>}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Active Translation Tab Editor (if not ky) */}
                  {countryLangTab !== 'ky' ? (
                    <div className="space-y-1 pt-1.5 border-t border-slate-200/80">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-emerald-950 flex items-center gap-1">
                          <span>{COUNTRY_LANG_TABS.find((t) => t.code === countryLangTab)?.flag}</span>
                          <span>{COUNTRY_LANG_TABS.find((t) => t.code === countryLangTab)?.label} тилиндеги сүрөттөлүшү:</span>
                        </span>
                        <span className="text-[10px] text-slate-500">Сайтта {countryLangTab.toUpperCase()} тандалганда чыгат</span>
                      </div>
                      <textarea
                        rows={2}
                        value={countryFormData.translations?.[countryLangTab]?.description || ''}
                        onChange={(e) => updateCountryTranslationField('description', e.target.value)}
                        placeholder={`Авто-которулат же ${countryLangTab.toUpperCase()} тилинде киргизиңиз...`}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-emerald-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 italic">
                      Жогорудагы «✨ 4 тилге авто-которуу» баскычын бассаңыз, бул кыргызча текст дароо Орусча, Англисче жана Түркчөгө которулат.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Борбору / Хаб</label>
                  <input
                    type="text"
                    value={countryFormData.capital_hub}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, capital_hub: e.target.value }))}
                    placeholder="Бишкек (FRU) же Алматы"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ылайыктуу мезгил</label>
                  <input
                    type="text"
                    value={countryFormData.best_season}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, best_season: e.target.value }))}
                    placeholder="Май – Октябрь"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Жаратылышы / Ландшафт</label>
                  <input
                    type="text"
                    value={countryFormData.landscape}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, landscape: e.target.value }))}
                    placeholder="Тоолор жана Көлдөр"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Негизги жерлер (кыскача)</label>
                  <input
                    type="text"
                    value={countryFormData.top_highlights}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, top_highlights: e.target.value }))}
                    placeholder="мис: Ысык-Көл & Соң-Көл"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* ── HIGHLIGHT TAGS / CHIPS MANAGEMENT (COUNTRY-SPECIFIC TOURIST HIGHLIGHTS) ── */}
              <div className="space-y-2 border border-slate-200 rounded-xl p-3.5 bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-blue-600" />
                    <span>Көрүнүктүү туристтик жерлер (Highlight Tags / Chips)</span>
                    <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                      {countryFormData.highlight_tags?.length || 0}
                    </span>
                  </label>
                  <span className="text-[11px] text-slate-500">Сайтта тег катары көрүнөт</span>
                </div>

                {/* Tags List */}
                <div className="flex flex-wrap gap-2 min-h-[42px] p-2.5 bg-white border border-slate-200 rounded-lg items-center">
                  {(!countryFormData.highlight_tags || countryFormData.highlight_tags.length === 0) ? (
                    <span className="text-xs text-slate-400 italic">
                      Көрүнүктүү жерлер кошула элек (мис: Ысык-Көл, Ала-Арча, Соң-Көл...)
                    </span>
                  ) : (
                    countryFormData.highlight_tags.map((tag, idx) => {
                      const isEditing = editingTagIndex === idx
                      if (isEditing) {
                        return (
                          <div key={idx} className="flex items-center gap-1 bg-blue-50 border border-blue-300 rounded-full px-2 py-1 shadow-sm">
                            <input
                              type="text"
                              autoFocus
                              value={editingTagValue}
                              onChange={(e) => setEditingTagValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  handleSaveEditHighlightTag(idx)
                                } else if (e.key === 'Escape') {
                                  e.preventDefault()
                                  handleCancelEditHighlightTag()
                                }
                              }}
                              className="text-xs px-2 py-0.5 border border-blue-400 rounded-full outline-none bg-white text-slate-800 w-36"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEditHighlightTag(idx)}
                              className="p-1 text-emerald-600 hover:text-emerald-800 rounded-full hover:bg-emerald-100 transition"
                              title="Сактоо"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEditHighlightTag}
                              className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition"
                              title="Жокко чыгаруу"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )
                      }

                      return (
                        <div
                          key={idx}
                          className="group inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200/90 text-slate-800 border border-slate-200 rounded-full text-xs font-semibold transition shadow-xs"
                        >
                          <span>{tag}</span>
                          <button
                            type="button"
                            onClick={() => handleStartEditHighlightTag(idx, tag)}
                            className="p-0.5 text-slate-400 hover:text-blue-600 rounded-full hover:bg-white/80 transition"
                            title="Оңдоо"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveHighlightTag(idx)}
                            className="p-0.5 text-slate-400 hover:text-rose-600 rounded-full hover:bg-white/80 transition"
                            title="Өчүрүү"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )
                    })
                  )}
                </div>

                {/* Add new tag row */}
                <div className="flex gap-2 pt-1">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={countryNewTagInput}
                      onChange={(e) => setCountryNewTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddHighlightTag()
                        }
                      }}
                      placeholder="Жаңы жердин аты (мис: Ала-Арча же үтүр менен: Чарын, Каинды)..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddHighlightTag}
                    disabled={!countryNewTagInput.trim()}
                    className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm flex items-center gap-1.5 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Кошуу</span>
                  </button>
                </div>
              </div>

              {/* ── 4-LANGUAGE TRANSLATION CONTROLS & AUTO-TRANSLATE ── */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/70 pb-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COUNTRY_LANG_TABS.map((tab) => {
                      const isFilled = Boolean(
                        (countryFormData.translations?.[tab.code]?.name || '').trim() ||
                        (countryFormData.translations?.[tab.code]?.description || '').trim()
                      )
                      const isActive = countryLangTab === tab.code
                      return (
                        <button
                          key={tab.code}
                          type="button"
                          onClick={() => {
                            setCountryLangTab(tab.code)
                            setTransEditingTagIndex(null)
                            setTransEditingTagValue('')
                          }}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                            isActive
                              ? 'bg-slate-900 text-white shadow-sm'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          <span>{tab.flag}</span>
                          <span>{tab.label}</span>
                          {isFilled && <span className="text-[10px] text-emerald-600 font-bold">✓</span>}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoTranslateCountry}
                    disabled={countryTranslating}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50 shadow-sm"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${countryTranslating ? 'animate-spin' : ''}`} />
                    <span>{countryTranslating ? 'Которулууда...' : '✨ 4 тилге авто-которуу'}</span>
                  </button>
                </div>

                <div className="space-y-3 bg-white p-3.5 rounded-lg border border-emerald-100">
                  <p className="text-[11px] text-slate-500">
                    Тандалган тил: <strong>{COUNTRY_LANG_TABS.find((t) => t.code === countryLangTab)?.label} ({countryLangTab.toUpperCase()})</strong>. Бул жердеги өзгөртүүлөр кошумча тилдик котормо катары сакталат жана негизги талааларга таасир этпейт.
                  </p>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Өлкөнүн аталышы ({countryLangTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={countryFormData.translations?.[countryLangTab]?.name || ''}
                      onChange={(e) => updateCountryTranslationField('name', e.target.value)}
                      placeholder={`Авто-которулат же ${countryLangTab.toUpperCase()} тилинде жазыңыз...`}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Сүрөттөлүшү / Description ({countryLangTab.toUpperCase()})
                    </label>
                    <textarea
                      rows={2}
                      value={countryFormData.translations?.[countryLangTab]?.description || ''}
                      onChange={(e) => updateCountryTranslationField('description', e.target.value)}
                      placeholder={`Авто-которулат же ${countryLangTab.toUpperCase()} тилинде жазыңыз...`}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Борбор / Merkez ({countryLangTab.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={countryFormData.translations?.[countryLangTab]?.capital_hub || ''}
                        onChange={(e) => updateCountryTranslationField('capital_hub', e.target.value)}
                        placeholder={`Мисалы: Bişkek`}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Ылайыктуу мезгил / Sezon ({countryLangTab.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={countryFormData.translations?.[countryLangTab]?.best_season || ''}
                        onChange={(e) => updateCountryTranslationField('best_season', e.target.value)}
                        placeholder={`Мисалы: May – October`}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Жаратылышы / Coğrafya ({countryLangTab.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={countryFormData.translations?.[countryLangTab]?.landscape || ''}
                        onChange={(e) => updateCountryTranslationField('landscape', e.target.value)}
                        placeholder={`Мисалы: Dağlar ve Göller`}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Негизги жерлер / Highlights ({countryLangTab.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={countryFormData.translations?.[countryLangTab]?.top_highlights || ''}
                        onChange={(e) => updateCountryTranslationField('top_highlights', e.target.value)}
                        placeholder={`Мисалы: Kapadokya & İstanbul`}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>

                  {/* Translated Highlight Tags */}
                  <div className="space-y-2 border border-emerald-200 rounded-xl p-3 bg-emerald-50/50">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Кызыктуу жерлер / Highlight Tags ({countryLangTab.toUpperCase()})</span>
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                          {countryFormData.translations?.[countryLangTab]?.highlight_tags?.length || 0}
                        </span>
                      </label>
                      <span className="text-[11px] text-slate-500">
                        «4 тилге авто-которуу» баскычы аркылуу автоматтык которулат же өзүңүз жазыңыз
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 min-h-[40px] p-2.5 bg-white border border-emerald-200 rounded-lg items-center">
                      {(!countryFormData.translations?.[countryLangTab]?.highlight_tags ||
                        countryFormData.translations[countryLangTab].highlight_tags.length === 0) ? (
                        <span className="text-xs text-slate-400 italic">
                          Бул тил үчүн тегдер азырынча жок. «4 тилге авто-которуу» баскычын басыңыз же төмөндөн кол менен кошуңуз.
                        </span>
                      ) : (
                        countryFormData.translations[countryLangTab].highlight_tags.map((tag, idx) => {
                          const isEditing = transEditingTagIndex === idx
                          if (isEditing) {
                            return (
                              <div key={idx} className="flex items-center gap-1 bg-emerald-50 border border-emerald-300 rounded-full px-2 py-1 shadow-sm">
                                <input
                                  type="text"
                                  autoFocus
                                  value={transEditingTagValue}
                                  onChange={(e) => setTransEditingTagValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault()
                                      handleSaveEditTransHighlightTag(idx)
                                    } else if (e.key === 'Escape') {
                                      e.preventDefault()
                                      handleCancelEditTransHighlightTag()
                                    }
                                  }}
                                  className="text-xs px-2 py-0.5 border border-emerald-400 rounded-full outline-none bg-white text-slate-800 w-36"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditTransHighlightTag(idx)}
                                  className="p-1 text-emerald-600 hover:text-emerald-800 rounded-full hover:bg-emerald-100 transition"
                                  title="Сактоо"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={handleCancelEditTransHighlightTag}
                                  className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition"
                                  title="Жокко чыгаруу"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )
                          }

                          return (
                            <div
                              key={idx}
                              className="group inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 hover:bg-emerald-100/90 text-slate-800 border border-emerald-200 rounded-full text-xs font-semibold transition shadow-xs"
                            >
                              <span>{tag}</span>
                              <button
                                type="button"
                                onClick={() => handleStartEditTransHighlightTag(idx, tag)}
                                className="p-0.5 text-slate-400 hover:text-emerald-700 rounded-full hover:bg-white/80 transition"
                                title="Өзгөртүү"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveTransHighlightTag(idx)}
                                className="p-0.5 text-slate-400 hover:text-rose-600 rounded-full hover:bg-white/80 transition"
                                title="Өчүрүү"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          )
                        })
                      )}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={transNewTagInput}
                          onChange={(e) => setTransNewTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleAddTransHighlightTag()
                            }
                          }}
                          placeholder={`${countryLangTab.toUpperCase()} тилиндеги кызыктуу жерди жазыңыз...`}
                          className="w-full px-3 py-2 text-xs border border-emerald-200 rounded-lg outline-none focus:border-emerald-600 bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddTransHighlightTag}
                        disabled={!transNewTagInput.trim()}
                        className="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm flex items-center gap-1.5 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Кошуу</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </form>

            {/* Sticky Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={countryFormData.is_active}
                  onChange={(e) => setCountryFormData((p) => ({ ...p, is_active: e.target.checked }))}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span className="text-xs font-bold text-slate-800">
                  {countryFormData.is_active ? '🟢 Сайтта көрүнөт (Активдүү)' : '🟡 Жашыруун'}
                </span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCountryModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200/70 rounded-lg transition"
                >
                  Жокко чыгаруу
                </button>
                <button
                  type="submit"
                  form="countryForm"
                  disabled={countrySaving}
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition"
                >
                  {countrySaving ? 'Сакталууда...' : 'Сактоо'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
