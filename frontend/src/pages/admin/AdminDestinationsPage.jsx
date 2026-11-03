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
  highlight_tags: [''],
  cta_text: 'Explore Tours',
  cta_link: 'group-tours.html',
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

      if (!res.ok) throw new Error('Kaydetme işlemi başarısız')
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
      if (!res.ok) throw new Error('Kaydetme işlemi başarısız')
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

  function handleOpenCreateCountry() {
    setEditingCountryId(null)
    setCountryFormData(JSON.parse(JSON.stringify(emptyCountryForm)))
    setIsCountryModalOpen(true)
    setError('')
  }

  function handleOpenEditCountry(item) {
    setEditingCountryId(item.id)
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
      highlight_tags: item.highlight_tags && item.highlight_tags.length ? item.highlight_tags : [''],
      cta_text: item.cta_text || 'Explore Tours',
      cta_link: item.cta_link || `group-tours.html?country=${item.name || ''}`,
      is_active: item.is_active !== false,
      sort_order: Number(item.sort_order) || 0,
    })
    setIsCountryModalOpen(true)
    setError('')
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
      if (!countryFormData.name.trim()) throw new Error('Ülke adı zorunludur!')

      const payload = {
        name: countryFormData.name.trim(),
        slug: countryFormData.slug.trim() || undefined,
        flag: countryFormData.flag.trim() || '📍',
        flag_badge: countryFormData.flag_badge.trim() || `${countryFormData.flag.trim()} ${countryFormData.name.trim()}`,
        image_url: countryFormData.image_url.trim(),
        title: (countryFormData.title || countryFormData.name).trim(),
        description: (countryFormData.description || '').trim(),
        capital_hub: (countryFormData.capital_hub || '').trim(),
        best_season: (countryFormData.best_season || '').trim(),
        landscape: (countryFormData.landscape || '').trim(),
        top_highlights: (countryFormData.top_highlights || '').trim(),
        highlight_tags: (countryFormData.highlight_tags || []).map((t) => String(t).trim()).filter(Boolean),
        cta_text: (countryFormData.cta_text || 'Explore Tours').trim(),
        cta_link: (countryFormData.cta_link || `group-tours.html?country=${encodeURIComponent(countryFormData.name.trim())}`).trim(),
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
      if (!res.ok) throw new Error('Kaydetme işlemi başarısız')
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
      (item.description || '').toLowerCase().includes(query)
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
                <h3 className="text-base font-bold text-slate-900">Sayfa Üst Bölümü (Hero Header) & Özellikler</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Destinasyonlar sayfasının en üstündeki başlık, açıklama ve 4 özellik alanı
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
                  <span>{heroTranslating ? 'Çevriliyor...' : '✨ 4 Dile Otomatik Çevir (TR, KY, EN, RU)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveHero}
                  disabled={heroSaving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{heroSaving ? 'Kaydediliyor...' : 'Kaydet ve Canlıda Yayınla'}</span>
                </button>
              </div>
            </div>

            {/* Language Switcher Tabs */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Düzenlenen Dil:</span>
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
                <h3 className="text-base font-bold text-slate-900">Bölümün Başlık ve Açıklaması</h3>
                <p className="text-xs text-slate-500">
                  "En Popüler Seyahat Merkezleri" bölümünün üst etiketi, ana başlığı ve açıklaması
                </p>
              </div>

              <button
                type="button"
                onClick={handleSaveHubHeader}
                disabled={hubHeaderSaving}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{hubHeaderSaving ? 'Kaydediliyor...' : 'Başlığı Kaydet'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Üst Etiket (Badge)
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
                  Ana Başlık (Title) *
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
                  Açıklama Metni (Subtitle)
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
              <h3 className="text-base font-bold text-slate-900">Seyahat Merkezi Kartları</h3>
              <p className="text-xs text-slate-500">Sitede gösterilen merkezler (Issyk-Kul, Son-Kul, Almaty, Silk Road vb.)</p>
            </div>

            <button
              onClick={handleOpenCreateHub}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yeni Merkez Ekle</span>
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
                          <img src={hub.image_url} alt={hub.title} className="w-full h-full object-cover" />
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
              <span>+ Yeni Destinasyon Ekle</span>
            </button>
          </div>

          {countriesLoading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500">Destinasyonlar yükleniyor...</p>
            </div>
          ) : filteredCountries.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <Globe className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-700">Destinasyon bulunamadı</p>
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
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingHubId ? 'Seyahat Merkezini Düzenle' : 'Yeni Seyahat Merkezi Ekle'}
              </h3>
              <button onClick={() => setIsHubModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveHub} className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">İkon (Emoji)</label>
                  <input
                    type="text"
                    value={hubFormData.icon}
                    onChange={(e) => setHubFormData((p) => ({ ...p, icon: e.target.value }))}
                    placeholder="🌊"
                    className="w-full px-2.5 py-2 text-center text-lg border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Başlık (Title) *</label>
                  <input
                    type="text"
                    required
                    value={hubFormData.title}
                    onChange={(e) => setHubFormData((p) => ({ ...p, title: e.target.value }))}
                    placeholder="örn: Issyk-Kul Basin veya Son-Kul"
                    className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Açıklama (Description) *</label>
                <textarea
                  required
                  rows={3}
                  value={hubFormData.description}
                  onChange={(e) => setHubFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Bu seyahat merkezi hakkında açıklama..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none"
                />
              </div>

              {/* Photo Upload for Hub */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Fotoğraf (İkon yerine fotoğraf kullanabilirsiniz)</label>
                <div className="flex items-center gap-3">
                  {hubFormData.image_url ? (
                    <img src={hubFormData.image_url} alt="Hub" className="w-12 h-12 rounded-xl object-cover border" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}

                  <label className="cursor-pointer px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition border flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Fotoğraf Yükle</span>
                    <input type="file" accept="image/*" onChange={handleHubImageUpload} className="hidden" />
                  </label>

                  {hubFormData.image_url && (
                    <button
                      type="button"
                      onClick={() => setHubFormData((p) => ({ ...p, image_url: '' }))}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Kaldır
                    </button>
                  )}
                </div>
                {hubUploadingImage && <p className="text-xs text-blue-600 animate-pulse">Fotoğraf yükleniyor...</p>}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sıralama</label>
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
                      {hubFormData.is_active ? '🟢 Aktif' : '🟡 Gizli'}
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsHubModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={hubSaving}
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  {hubSaving ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════
          MODAL: COUNTRY CARD (Destinasyon Kartı Ekle / Düzenle)
      ═════════════════════════════════════════════════════════════ */}
      {isCountryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingCountryId ? 'Destinasyonu Düzenle' : 'Yeni Destinasyon Ekle'}
              </h3>
              <button onClick={() => setIsCountryModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveCountry} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bayrak (Emoji)</label>
                  <input
                    type="text"
                    value={countryFormData.flag}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, flag: e.target.value }))}
                    placeholder="🇹🇷"
                    className="w-full px-2.5 py-2 text-center text-lg border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ülke Adı *</label>
                  <input
                    type="text"
                    required
                    value={countryFormData.name}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, name: e.target.value }))}
                    placeholder="örn: Türkiye veya Kırgızistan"
                    className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Photo Upload for Country */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Kapak Fotoğrafı</label>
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
                    <span>{countryUploadingImage ? 'Yükleniyor...' : 'Fotoğraf Yükle (R2)'}</span>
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
                      Kaldır
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={countryFormData.image_url}
                  onChange={(e) => setCountryFormData((p) => ({ ...p, image_url: e.target.value }))}
                  placeholder="veya görselin doğrudan linki..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                {countryUploadingImage && <p className="text-xs text-blue-600 animate-pulse">Fotoğraf yükleniyor...</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Açıklama (Description)</label>
                <textarea
                  rows={3}
                  value={countryFormData.description}
                  onChange={(e) => setCountryFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Ülke hakkında tanıtım açıklaması..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Başkent / Merkez</label>
                  <input
                    type="text"
                    value={countryFormData.capital_hub}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, capital_hub: e.target.value }))}
                    placeholder="Bişkek (FRU) veya İstanbul"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">En Uygun Sezon</label>
                  <input
                    type="text"
                    value={countryFormData.best_season}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, best_season: e.target.value }))}
                    placeholder="Mayıs – Ekim"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Doğal Yapı / Coğrafya</label>
                  <input
                    type="text"
                    value={countryFormData.landscape}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, landscape: e.target.value }))}
                    placeholder="Dağlar ve Göller"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Öne Çıkanlar (Highlights)</label>
                  <input
                    type="text"
                    value={countryFormData.top_highlights}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, top_highlights: e.target.value }))}
                    placeholder="Kapadokya & İstanbul"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={countryFormData.is_active}
                    onChange={(e) => setCountryFormData((p) => ({ ...p, is_active: e.target.checked }))}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    {countryFormData.is_active ? '🟢 Yayında (Sitede Görünür)' : '🟡 Gizli'}
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCountryModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={countrySaving}
                    className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                  >
                    {countrySaving ? 'Kaydediliyor...' : 'Kaydet'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
