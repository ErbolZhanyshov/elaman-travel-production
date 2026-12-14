import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL, PUBLIC_SITE_URL } from '../../config/api'
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Globe,
  Upload,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Compass,
  Search,
  Sparkles,
  ArrowUpDown,
  ExternalLink,
} from 'lucide-react'

const getApiUrl = () => API_BASE_URL

const API_URL = getApiUrl()

const LANG_TABS = [
  { code: 'ky', label: 'Кыргызча', flag: '🇰🇬', badge: 'KY (Түпнуска)' },
  { code: 'en', label: 'English', flag: '🇬🇧', badge: 'EN' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', badge: 'RU' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', badge: 'TR' },
]

const TYPE_OPTIONS = [
  { value: 'lakes', label: '🌊 Lakes & Water (Көлдөр жана суулар)' },
  { value: 'mountains', label: '🏔️ Mountains & Canyons (Тоолор жана каньондор)' },
  { value: 'history', label: '🕌 Silk Road Heritage (Жибек Жолу тарыхый мурасы)' },
]

const COUNTRY_OPTIONS = [
  'Kyrgyzstan',
  'Kazakhstan',
  'Uzbekistan',
  'Tajikistan',
  'Turkmenistan',
]

const initialTranslations = {
  ky: { title: '', category: '', location: '', elevation: '', distance: '', best_season: '', short_desc: '', full_desc: '', highlights: [] },
  en: { title: '', category: '', location: '', elevation: '', distance: '', best_season: '', short_desc: '', full_desc: '', highlights: [] },
  ru: { title: '', category: '', location: '', elevation: '', distance: '', best_season: '', short_desc: '', full_desc: '', highlights: [] },
  tr: { title: '', category: '', location: '', elevation: '', distance: '', best_season: '', short_desc: '', full_desc: '', highlights: [] },
}

const emptyForm = {
  title: '',
  slug: '',
  country: 'Kyrgyzstan',
  country_badge: '📍 Kyrgyzstan',
  category: 'Alpine Lake',
  type: 'lakes',
  location: '',
  elevation: '',
  distance: '',
  best_season: '',
  tour_badge: '04 Tour Plans',
  short_desc: '',
  full_desc: '',
  highlights: [''],
  images: [],
  tour_link: 'group-tours.html',
  whatsapp_text: '',
  translations: JSON.parse(JSON.stringify(initialTranslations)),
  is_active: true,
  sort_order: 0,
}

export default function AdminAttractionsPage() {
  const navigate = useNavigate()
  const { t, adminLang } = useAdminLang()
  const [attractions, setAttractions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')

  // Modal form state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [activeLangTab, setActiveLangTab] = useState('ky')
  const [newImageUrl, setNewImageUrl] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [availableTours, setAvailableTours] = useState([])

  useEffect(() => {
    fetchAttractions()
    fetchTours()
  }, [])

  async function fetchTours() {
    try {
      const res = await fetch(`${API_URL}/tours/?active_only=true`, { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setAvailableTours(Array.isArray(data) ? data : [])
      }
    } catch (_) {
      // non-blocking
    }
  }

  async function fetchAttractions() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/attractions/?include_inactive=true`)
      if (!res.ok) throw new Error('Көрүнүктүү жерлер жүктөлбөй калды')
      const data = await res.json()
      setAttractions(data.items || [])
    } catch (err) {
      console.error(err)
      setError('Көрүнүктүү жерлерди жүктөөдө ката чыкты: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleOpenCreate() {
    setEditingId(null)
    setFormData(JSON.parse(JSON.stringify(emptyForm)))
    setActiveLangTab('ky')
    setError('')
    setNotice('')
    setIsModalOpen(true)
  }

  function handleOpenEdit(item) {
    setEditingId(item.id)
    const trans = item.translations || {}
    const safeTrans = {
      ky: { ...initialTranslations.ky, ...(trans.ky || {}) },
      en: { ...initialTranslations.en, ...(trans.en || {}) },
      ru: { ...initialTranslations.ru, ...(trans.ru || {}) },
      tr: { ...initialTranslations.tr, ...(trans.tr || {}) },
    }

    // Default KY fields from item if not present
    if (!safeTrans.ky.title) safeTrans.ky.title = item.title || ''
    if (!safeTrans.ky.short_desc) safeTrans.ky.short_desc = item.short_desc || ''
    if (!safeTrans.ky.full_desc) safeTrans.ky.full_desc = item.full_desc || ''
    if (!safeTrans.ky.highlights || !safeTrans.ky.highlights.length) safeTrans.ky.highlights = item.highlights || []

    setFormData({
      title: item.title || '',
      slug: item.slug || '',
      country: item.country || 'Kyrgyzstan',
      country_badge: item.country_badge || `📍 ${item.country || 'Kyrgyzstan'}`,
      category: item.category || 'Alpine Lake',
      type: item.type || 'lakes',
      location: item.location || '',
      elevation: item.elevation || '',
      distance: item.distance || '',
      best_season: item.best_season || '',
      tour_badge: item.tour_badge || '',
      short_desc: item.short_desc || '',
      full_desc: item.full_desc || '',
      highlights: item.highlights && item.highlights.length ? item.highlights : [''],
      images: Array.isArray(item.images) ? item.images : [],
      tour_link: item.tour_link || 'group-tours.html',
      whatsapp_text: item.whatsapp_text || '',
      translations: safeTrans,
      is_active: item.is_active !== false,
      sort_order: Number(item.sort_order) || 0,
    })
    setActiveLangTab('ky')
    setError('')
    setNotice('')
    setIsModalOpen(true)
  }

  async function handleToggleStatus(item) {
    try {
      const res = await fetch(`${API_URL}/attractions/${item.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !item.is_active }),
      })
      if (!res.ok) throw new Error('Статусту өзгөртүү мүмкүн болбоду')
      setAttractions((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, is_active: !a.is_active } : a))
      )
      setNotice(`«${item.title}» статусу өзгөртүлдү!`)
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`${API_URL}/attractions/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Өчүрүү ишке ашкан жок')
      setAttractions((prev) => prev.filter((a) => a.id !== id))
      setDeletingId(null)
      setNotice('Ийгиликтүү өчүрүлдү!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  // Auto translate button - translates from currently active language tab
  async function handleAutoTranslate() {
    const srcLang = activeLangTab || 'ky'
    const curTabTrans = formData.translations?.[srcLang] || {}
    const curTitle = curTabTrans.title || formData.title || ''
    const curCategory = curTabTrans.category || formData.category || ''
    const curLocation = curTabTrans.location || formData.location || ''
    const curElevation = curTabTrans.elevation || formData.elevation || ''
    const curDistance = curTabTrans.distance || formData.distance || ''
    const curBestSeason = curTabTrans.best_season || formData.best_season || ''
    const curShortDesc = curTabTrans.short_desc || formData.short_desc || ''
    const curFullDesc = curTabTrans.full_desc || formData.full_desc || ''
    const curHighlights = curTabTrans.highlights?.length ? curTabTrans.highlights : formData.highlights || []

    if (!curTitle.trim()) {
      const langName = LANG_TABS.find((t) => t.code === srcLang)?.label || srcLang.toUpperCase()
      setError(
        adminLang === 'ru'
          ? `Сначала заполните поле Название (Title) для языка ${langName}!`
          : `Сураныч, адегенде ${langName} тилиндеги аталышын (Title) жазыңыз!`
      )
      return
    }

    setTranslating(true)
    setError('')
    setNotice('')

    try {
      const res = await fetch(`${API_URL}/attractions/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_lang: srcLang,
          title: curTitle.trim(),
          category: curCategory.trim(),
          location: curLocation.trim(),
          elevation: curElevation.trim(),
          distance: curDistance.trim(),
          best_season: curBestSeason.trim(),
          short_desc: curShortDesc.trim(),
          full_desc: curFullDesc.trim(),
          highlights: curHighlights.filter((h) => h && h.trim()),
        }),
      })

      if (res.status === 401) {
        navigate('/admin/login')
        return
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.detail || 'Автоматтык которуу ишке ашкан жок')
      }

      const data = await res.json()
      const t = data.translations || {}

      setFormData((prev) => {
        const updatedTrans = {
          ky: {
            title: t.ky?.title || prev.translations?.ky?.title || (srcLang === 'ky' ? curTitle : prev.title),
            category: t.ky?.category || prev.translations?.ky?.category || prev.category,
            location: t.ky?.location || prev.translations?.ky?.location || prev.location,
            elevation: t.ky?.elevation || prev.translations?.ky?.elevation || prev.elevation,
            distance: t.ky?.distance || prev.translations?.ky?.distance || prev.distance,
            best_season: t.ky?.best_season || prev.translations?.ky?.best_season || prev.best_season,
            short_desc: t.ky?.short_desc || prev.translations?.ky?.short_desc || '',
            full_desc: t.ky?.full_desc || prev.translations?.ky?.full_desc || '',
            highlights: t.ky?.highlights?.length ? t.ky.highlights : prev.translations?.ky?.highlights || prev.highlights.filter(Boolean),
          },
          en: {
            title: t.en?.title || prev.translations?.en?.title || (srcLang === 'en' ? curTitle : prev.title),
            category: t.en?.category || prev.translations?.en?.category || prev.category,
            location: t.en?.location || prev.translations?.en?.location || prev.location,
            elevation: t.en?.elevation || prev.translations?.en?.elevation || prev.elevation,
            distance: t.en?.distance || prev.translations?.en?.distance || prev.distance,
            best_season: t.en?.best_season || prev.translations?.en?.best_season || prev.best_season,
            short_desc: t.en?.short_desc || prev.translations?.en?.short_desc || '',
            full_desc: t.en?.full_desc || prev.translations?.en?.full_desc || '',
            highlights: t.en?.highlights?.length ? t.en.highlights : prev.translations?.en?.highlights || [],
          },
          ru: {
            title: t.ru?.title || prev.translations?.ru?.title || (srcLang === 'ru' ? curTitle : prev.title),
            category: t.ru?.category || prev.translations?.ru?.category || prev.category,
            location: t.ru?.location || prev.translations?.ru?.location || prev.location,
            elevation: t.ru?.elevation || prev.translations?.ru?.elevation || prev.elevation,
            distance: t.ru?.distance || prev.translations?.ru?.distance || prev.distance,
            best_season: t.ru?.best_season || prev.translations?.ru?.best_season || prev.best_season,
            short_desc: t.ru?.short_desc || prev.translations?.ru?.short_desc || '',
            full_desc: t.ru?.full_desc || prev.translations?.ru?.full_desc || '',
            highlights: t.ru?.highlights?.length ? t.ru.highlights : prev.translations?.ru?.highlights || [],
          },
          tr: {
            title: t.tr?.title || prev.translations?.tr?.title || (srcLang === 'tr' ? curTitle : prev.title),
            category: t.tr?.category || prev.translations?.tr?.category || prev.category,
            location: t.tr?.location || prev.translations?.tr?.location || prev.location,
            elevation: t.tr?.elevation || prev.translations?.tr?.elevation || prev.elevation,
            distance: t.tr?.distance || prev.translations?.tr?.distance || prev.distance,
            best_season: t.tr?.best_season || prev.translations?.tr?.best_season || prev.best_season,
            short_desc: t.tr?.short_desc || prev.translations?.tr?.short_desc || '',
            full_desc: t.tr?.full_desc || prev.translations?.tr?.full_desc || '',
            highlights: t.tr?.highlights?.length ? t.tr.highlights : prev.translations?.tr?.highlights || [],
          },
        }

        return {
          ...prev,
          title: updatedTrans.en.title || updatedTrans.ky.title || curTitle,
          category: updatedTrans.ky.category || prev.category,
          short_desc: updatedTrans.ky.short_desc || prev.short_desc,
          full_desc: updatedTrans.ky.full_desc || prev.full_desc,
          translations: updatedTrans,
        }
      })

      setNotice(
        adminLang === 'ru'
          ? '✓ Успешно переведено на 4 языка (KG, RU, EN, TR)! Проверьте вкладки языков ниже.'
          : '✓ Бардык 4 тилге автоматтык түрдө ийгиликтүү которулду! Төмөнкү тил баракчаларынан текшерип чыгыңыз.'
      )
    } catch (err) {
      setError(err.message || 'Автоматтык которууда ката чыкты')
    } finally {
      setTranslating(false)
    }
  }

  // Image Upload handler
  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setError('')
    try {
      const data = new FormData()
      data.append('file', file)

      const res = await fetch(`${API_URL}/media/attractions/images`, {
        method: 'POST',
        credentials: 'include',
        body: data,
      })

      if (res.status === 401) {
        navigate('/admin/login')
        return
      }

      if (!res.ok) {
        const errRes = await res.json().catch(() => ({}))
        throw new Error(errRes.detail || 'Сүрөт жүктөө ишке ашкан жок')
      }

      const resData = await res.json()
      const imgUrl = `${API_URL}${resData.url}`

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, imgUrl],
      }))

      setNotice('✓ Жаңы сүрөт ийгиликтүү жүктөлдү!')
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploadingImage(false)
      e.target.value = ''
    }
  }

  function handleAddImageUrl() {
    const trimmed = newImageUrl.trim()
    if (!trimmed) return
    if (!/^https?:\/\//i.test(trimmed)) {
      setError('Сураныч, http:// же https:// менен башталган туура сүрөт URL шилтемесин жазыңыз.')
      return
    }
    setError('')
    setFormData((prev) => ({
      ...prev,
      images: prev.images.includes(trimmed) ? prev.images : [...prev.images, trimmed],
    }))
    setNewImageUrl('')
  }

  function handleRemoveImage(index) {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  function handleMakePrimaryImage(index) {
    setFormData((prev) => {
      const img = prev.images[index]
      const remaining = prev.images.filter((_, i) => i !== index)
      return {
        ...prev,
        images: [img, ...remaining],
      }
    })
  }

  // Highlights handlers
  function handleAddHighlight() {
    setFormData((prev) => ({
      ...prev,
      highlights: [...prev.highlights, ''],
    }))
  }

  function handleHighlightChange(index, val) {
    setFormData((prev) => {
      const copy = [...prev.highlights]
      copy[index] = val
      return { ...prev, highlights: copy }
    })
  }

  function handleRemoveHighlight(index) {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }))
  }

  // Localized highlight change for secondary tabs
  function handleTransHighlightChange(lang, index, val) {
    setFormData((prev) => {
      const curList = [...(prev.translations?.[lang]?.highlights || [])]
      curList[index] = val
      return {
        ...prev,
        translations: {
          ...prev.translations,
          [lang]: {
            ...prev.translations[lang],
            highlights: curList,
          },
        },
      }
    })
  }

  // Form Submit
  async function handleSubmit(e) {
    e.preventDefault()
    if (!formData.title.trim()) {
      setError('Аталышын (Title) жазыңыз!')
      return
    }

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const pendingImgUrl = newImageUrl.trim()
      const finalImages =
        pendingImgUrl && /^https?:\/\//i.test(pendingImgUrl) && !formData.images.includes(pendingImgUrl)
          ? [...formData.images, pendingImgUrl]
          : formData.images

      const payload = {
        title: formData.title.trim(),
        slug: formData.slug.trim() || undefined,
        country: formData.country.trim(),
        country_badge: formData.country_badge.trim() || `📍 ${formData.country}`,
        category: formData.category.trim(),
        type: formData.type.trim().toLowerCase(),
        location: formData.location.trim(),
        elevation: formData.elevation.trim(),
        distance: formData.distance.trim(),
        best_season: formData.best_season.trim(),
        tour_badge: formData.tour_badge.trim(),
        short_desc: formData.short_desc.trim(),
        full_desc: formData.full_desc.trim(),
        highlights: formData.highlights.filter((h) => h && h.trim()),
        images: finalImages,
        tour_link: formData.tour_link.trim() || 'group-tours.html',
        whatsapp_text: formData.whatsapp_text.trim(),
        translations: formData.translations,
        is_active: Boolean(formData.is_active),
        sort_order: Number(formData.sort_order) || 0,
      }

      const url = editingId ? `${API_URL}/attractions/${editingId}` : `${API_URL}/attractions/`
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.status === 401) {
        navigate('/admin/login')
        return
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.detail || 'Сактоо ишке ашкан жок')
      }

      const savedItem = await res.json()

      if (editingId) {
        setAttractions((prev) => prev.map((a) => (a.id === editingId ? savedItem : a)))
        setNotice('✓ Көрүнүктүү жер ийгиликтүү жаңыртылды!')
      } else {
        setAttractions((prev) => [...prev, savedItem])
        setNotice('✓ Жаңы көрүнүктүү жер ийгиликтүү кошулду жана сакталды!')
      }

      setNewImageUrl('')
      setIsModalOpen(false)
      setTimeout(() => setNotice(''), 4000)
    } catch (err) {
      console.error(err)
      setError('Сактоодо ката чыкты: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  // Filtered attractions
  const filteredAttractions = attractions.filter((item) => {
    if (selectedCountry !== 'all' && item.country.toLowerCase() !== selectedCountry.toLowerCase()) {
      return false
    }
    if (selectedType !== 'all' && item.type.toLowerCase() !== selectedType.toLowerCase()) {
      return false
    }
    if (selectedStatus === 'published' && !item.is_active) return false
    if (selectedStatus === 'draft' && item.is_active) return false

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const titleMatches = (item.title || '').toLowerCase().includes(q)
      const kyTitle = (item.translations?.ky?.title || '').toLowerCase().includes(q)
      const locMatches = (item.location || '').toLowerCase().includes(q)
      const catMatches = (item.category || '').toLowerCase().includes(q)
      return titleMatches || kyTitle || locMatches || catMatches
    }
    return true
  })

  return (
    <div className="space-y-4 sm:space-y-6 w-full min-w-0 pb-16">
      {/* Top Banner / Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-600 mb-1">
            <Compass className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{t('attractions_badge', 'Landmarks & Landscapes CRM')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {t('attractions_title', '🏔️ Көрүнүктүү жерлер (Attractions)')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
            {t('attractions_sub', 'Сайттагы туристтик жерлерди, сүрөт галереяларын жана 4 тилдеги (KY, EN, RU, TR) сүрөттөмөлөрүн башкаруу')}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 flex-shrink-0 w-full md:w-auto">
          <a
            href={`${PUBLIC_SITE_URL}/attractions.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-bold transition shadow-sm whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" />
            <span>{t('btn_view_site', 'Сайттан көрүү')}</span>
          </a>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-amber-500/20 transition transform active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t('btn_add_attraction', 'Жаңы жер кошуу')}</span>
          </button>
        </div>
      </div>

      {/* Notice & Error Banners */}
      {notice && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium text-xs sm:text-sm flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-emerald-600 hover:text-emerald-900 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 font-medium text-xs sm:text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-600 hover:text-red-900 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col xl:flex-row gap-3 sm:gap-4 items-stretch xl:items-center justify-between">
        <div className="relative w-full xl:w-96 flex-shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('search_attractions', 'Аталышы, аймагы же категория боюнча издөө...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full xl:w-auto">
          {/* Country selector */}
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="col-span-1 w-full sm:w-auto px-2.5 sm:px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="all">{t('filter_all_countries', '🌍 Бардык өлкөлөр')}</option>
            <option value="Kyrgyzstan">🇰🇬 Kyrgyzstan</option>
            <option value="Kazakhstan">🇰🇿 Kazakhstan</option>
            <option value="Uzbekistan">🇺🇿 Uzbekistan</option>
          </select>

          {/* Type selector */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="col-span-1 w-full sm:w-auto px-2.5 sm:px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="all">{t('filter_all_categories', '🏷️ Бардык категориялар')}</option>
            <option value="lakes">🌊 Lakes & Water</option>
            <option value="mountains">🏔️ Mountains & Canyons</option>
            <option value="history">🕌 Silk Road Heritage</option>
          </select>

          {/* Status selector */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="col-span-1 w-full sm:w-auto px-2.5 sm:px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="all">{t('filter_all_statuses', 'Бардык статустар')}</option>
            <option value="published">{t('filter_published', '🟢 Жарыялангандар')}</option>
            <option value="draft">{t('filter_draft', '⚪ Черновиктер')}</option>
          </select>

          <button
            type="button"
            onClick={fetchAttractions}
            title={t('btn_refresh', 'Жаңылоо')}
            className="col-span-1 sm:w-auto p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition flex items-center justify-center"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Attractions Grid / List */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-600">{t('loading_attractions', 'Көрүнүктүү жерлер жүктөлүүдө...')}</p>
        </div>
      ) : filteredAttractions.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">{t('not_found_attraction', 'Көрүнүктүү жер табылган жок')}</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {searchQuery ? t('not_found_hint', 'Издөө талаптарына дал келген эч нерсе жок.') : t('not_found_hint', 'Азырынча эч кандай көрүнүктүү жер кошула элек.')}
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-bold hover:bg-amber-600 transition"
          >
            <Plus className="w-4 h-4" />
            <span>{t('btn_add_first_attraction', 'Биринчи жерди кошуу')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredAttractions.map((item) => {
            const firstImg = item.images && item.images.length ? item.images[0] : ''
            const kyTitle = item.translations?.ky?.title || ''

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col group"
              >
                {/* Card Media Preview */}
                <div className="relative h-48 bg-slate-100 overflow-hidden">
                  {firstImg ? (
                    <img
                      src={firstImg}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                      <ImageIcon className="w-8 h-8 mb-1" />
                      <span className="text-xs">{t('no_photo', 'Сүрөт жок')}</span>
                    </div>
                  )}

                  {/* Badges on top */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/95 text-slate-800 shadow-sm backdrop-blur-sm">
                      {item.country_badge || item.country}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-white shadow-sm backdrop-blur-sm">
                      {item.category}
                    </span>
                  </div>

                  {/* Status indicator on top right */}
                  <div className="absolute top-3 right-3 z-10">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item)}
                      title={item.is_active ? t('status_published', 'Жарыяланган') : t('status_draft', 'Черновик')}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold transition flex items-center gap-1 shadow-sm backdrop-blur-sm ${
                        item.is_active
                          ? 'bg-emerald-500/90 text-white hover:bg-emerald-600'
                          : 'bg-slate-700/80 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      {item.is_active ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t('status_published', 'Жарыяланган')}</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{t('status_draft', 'Черновик')}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Photos count pill */}
                  {item.images && item.images.length > 0 && (
                    <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-lg bg-black/60 text-white text-[11px] font-bold backdrop-blur-sm flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" />
                      <span>{item.images.length} {t('photos_count', 'фото')}</span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    {kyTitle && kyTitle !== item.title && (
                      <p className="text-xs font-bold text-amber-600 line-clamp-1 mt-0.5">
                        {kyTitle}
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{item.location || item.elevation || item.country}</span>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 mt-3 leading-relaxed">
                      {item.short_desc || item.full_desc || 'Сүрөттөмө жазыла элек.'}
                    </p>
                  </div>

                  {/* Footer Stats & Actions */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <span>{t('order_label', 'Ирети')}: #{item.sort_order}</span>
                      <span>•</span>
                      <span className="capitalize">{item.type}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="p-2 rounded-xl text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition"
                        title={t('btn_edit', 'Түзөтүү')}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(item.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                        title={t('btn_delete', 'Өчүрүү')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">{t('delete_confirm_title', 'Көрүнүктүү жерди өчүрүүнү каалайсызбы?')}</h3>
            <p className="text-sm text-slate-500 mt-2">
              {t('delete_confirm_desc', 'Бул жазуу сайттан жана маалыматтар базасынан толугу менен өчүрүлөт. Бул аракетти артка кайтарууга болбойт.')}
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                {t('btn_cancel', 'Жокко чыгаруу')}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 text-sm font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl transition shadow-md shadow-red-500/20"
              >
                {t('btn_confirm_delete', 'Ооба, өчүрүү')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-slate-900/75 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full my-auto sm:my-6 shadow-2xl border border-slate-100 flex flex-col max-h-[96vh] sm:max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {editingId ? '✏️ Көрүнүктүү жерди түзөтүү' : '✨ Жаңы көрүнүктүү жер кошуу'}
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  Маалыматтарды алгач Кыргызча киргизип, автоматтык түрдө 4 тилге которсоңуз болот
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200/50 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
              {/* Top Quick Attributes */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Өлкө (Country) *
                  </label>
                  <select
                    value={formData.country}
                    onChange={(e) => {
                      const c = e.target.value
                      setFormData((prev) => ({
                        ...prev,
                        country: c,
                        country_badge: `📍 ${c}`,
                      }))
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Сайттагы чыпка түрү (Filter Category) *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Сайттагы абалы (Статус)
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, is_active: true }))}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition ${
                        formData.is_active
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      🟢 Жарыяланды
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, is_active: false }))}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition ${
                        !formData.is_active
                          ? 'bg-amber-50 border-amber-500 text-amber-700'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      ⚪ Черновик
                    </button>
                  </div>
                </div>
              </div>

              {/* Geographic details row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Аймагы (Location)
                  </label>
                  <input
                    type="text"
                    placeholder="мис. Ысык-Көл облусу"
                    value={formData.location}
                    onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Бийиктиги / Ракам (Elevation)
                  </label>
                  <input
                    type="text"
                    placeholder="мис. 1,607 m"
                    value={formData.elevation}
                    onChange={(e) => setFormData((prev) => ({ ...prev, elevation: e.target.value }))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Эң ыңгайлуу мезгил (Best Season)
                  </label>
                  <input
                    type="text"
                    placeholder="мис. Июнь – Сентябрь"
                    value={formData.best_season}
                    onChange={(e) => setFormData((prev) => ({ ...prev, best_season: e.target.value }))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Аралык (Distance)
                  </label>
                  <input
                    type="text"
                    placeholder="мис. Бишкектен 260 км"
                    value={formData.distance}
                    onChange={(e) => setFormData((prev) => ({ ...prev, distance: e.target.value }))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Photos & Gallery Section */}
              <div className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-amber-600" />
                    <h4 className="text-sm font-bold text-slate-900">
                      Сүрөттөр жана Галерея ({formData.images.length})
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500">Биринчи сүрөт башкы (Hero) катары колдонулат</span>
                </div>

                {/* Upload or Add URL Controls */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <label className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-sm w-full sm:w-auto">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Жүктөлүүдө...' : 'Компьютерден жүктөө (R2)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>

                  <div className="flex items-center gap-2 w-full sm:flex-1">
                    <input
                      type="url"
                      placeholder="Же сүрөттүн интернеттеги шилтемесин (URL) коюңуз..."
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddImageUrl()
                        }
                      }}
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      disabled={!newImageUrl.trim()}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition disabled:opacity-40"
                    >
                      Кошуу
                    </button>
                  </div>
                </div>

                {/* Thumbnail gallery preview */}
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
                    {formData.images.map((img, i) => (
                      <div
                        key={i}
                        className={`group relative h-24 rounded-xl overflow-hidden border-2 transition ${
                          i === 0 ? 'border-amber-500 shadow-md ring-2 ring-amber-500/20' : 'border-slate-200'
                        }`}
                      >
                        <img src={img} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                        {i === 0 && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-amber-500 text-white text-[9px] font-black rounded">
                            HERO
                          </span>
                        )}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5">
                          {i !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleMakePrimaryImage(i)}
                              title="Башкы кылуу"
                              className="p-1 bg-white text-slate-800 rounded-lg hover:bg-amber-500 hover:text-white transition"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(i)}
                            title="Өчүрүү"
                            className="p-1 bg-white text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4 LANGUAGES TRANSLATION CONTROLS */}
              <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-amber-600" />
                      <h4 className="text-sm font-black text-slate-900">
                        4 Тилдеги сүрөттөмөлөр жана маалыматтар
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Кыргызча маалыматтарды киргизип, бир баскыч менен англисче, орусча жана түркчөгө которуңуз
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={translating}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl text-xs font-extrabold shadow-md shadow-amber-600/20 transition disabled:opacity-50 shrink-0"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${translating ? 'animate-spin' : ''}`} />
                    <span>{translating ? 'Которулууда...' : '🌐 4 Тилге автоматтык которуу'}</span>
                  </button>
                </div>

                {/* Language Tabs Selector */}
                <div className="flex border-b border-amber-200/80 gap-2">
                  {LANG_TABS.map((tab) => (
                    <button
                      key={tab.code}
                      type="button"
                      onClick={() => setActiveLangTab(tab.code)}
                      className={`flex items-center gap-2 px-4 py-2 border-b-2 font-bold text-xs transition ${
                        activeLangTab === tab.code
                          ? 'border-amber-600 text-amber-700 bg-white/70 rounded-t-xl'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{tab.flag}</span>
                      <span>{tab.label}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">
                        {tab.code.toUpperCase()}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Tab 1: Кыргызча (KY) - Primary Input */}
                {activeLangTab === 'ky' && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Кыргызча аталышы (Title in Kyrgyz) *
                        </label>
                        <input
                          type="text"
                          placeholder="мис. Ысык-Көл көлү"
                          value={formData.translations?.ky?.title || formData.title}
                          onChange={(e) => {
                            const val = e.target.value
                            setFormData((prev) => ({
                              ...prev,
                              title: val,
                              translations: {
                                ...prev.translations,
                                ky: { ...(prev.translations?.ky || {}), title: val },
                              },
                            }))
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Кыргызча категориясы (Category)
                        </label>
                        <input
                          type="text"
                          placeholder="мис. Бийик тоолуу көл"
                          value={formData.translations?.ky?.category || formData.category}
                          onChange={(e) => {
                            const val = e.target.value
                            setFormData((prev) => ({
                              ...prev,
                              category: val,
                              translations: {
                                ...prev.translations,
                                ky: { ...(prev.translations?.ky || {}), category: val },
                              },
                            }))
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Кыскача сүрөттөмө (Short Description - Карточкада көрүнөт) *
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Көрүнүктүү жер боюнча 1-2 сүйлөм кыскача маалымат..."
                        value={formData.translations?.ky?.short_desc || formData.short_desc}
                        onChange={(e) => {
                          const val = e.target.value
                          setFormData((prev) => ({
                            ...prev,
                            short_desc: val,
                            translations: {
                              ...prev.translations,
                              ky: { ...(prev.translations?.ky || {}), short_desc: val },
                            },
                          }))
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Толук баяндоо (Detailed Story - Модалдык терезеде көрүнөт) *
                      </label>
                      <textarea
                        rows={5}
                        placeholder="Көрүнүктүү жердин тарыхы, географиясы жана кызыктуу фактылары..."
                        value={formData.translations?.ky?.full_desc || formData.full_desc}
                        onChange={(e) => {
                          const val = e.target.value
                          setFormData((prev) => ({
                            ...prev,
                            full_desc: val,
                            translations: {
                              ...prev.translations,
                              ky: { ...(prev.translations?.ky || {}), full_desc: val },
                            },
                          }))
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    {/* Highlights (Кыргызча пункттар) */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold text-slate-700">
                          ✨ Негизги өзгөчөлүктөрү (Key Highlights)
                        </label>
                        <button
                          type="button"
                          onClick={handleAddHighlight}
                          className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Пункт кошуу</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {formData.highlights.map((h, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 font-bold w-5">{idx + 1}.</span>
                            <input
                              type="text"
                              placeholder={`Өзгөчөлүк #${idx + 1}`}
                              value={h}
                              onChange={(e) => handleHighlightChange(idx, e.target.value)}
                              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                            {formData.highlights.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveHighlight(idx)}
                                className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2, 3, 4: EN, RU, TR - Localized Views */}
                {activeLangTab !== 'ky' && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Аталышы ({activeLangTab.toUpperCase()} Title)
                        </label>
                        <input
                          type="text"
                          value={formData.translations?.[activeLangTab]?.title || ''}
                          onChange={(e) => {
                            const val = e.target.value
                            setFormData((prev) => ({
                              ...prev,
                              translations: {
                                ...prev.translations,
                                [activeLangTab]: {
                                  ...prev.translations[activeLangTab],
                                  title: val,
                                },
                              },
                            }))
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Категория ({activeLangTab.toUpperCase()} Category)
                        </label>
                        <input
                          type="text"
                          value={formData.translations?.[activeLangTab]?.category || ''}
                          onChange={(e) => {
                            const val = e.target.value
                            setFormData((prev) => ({
                              ...prev,
                              translations: {
                                ...prev.translations,
                                [activeLangTab]: {
                                  ...prev.translations[activeLangTab],
                                  category: val,
                                },
                              },
                            }))
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Кыскача сүрөттөмө ({activeLangTab.toUpperCase()} Short Desc)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.translations?.[activeLangTab]?.short_desc || ''}
                        onChange={(e) => {
                          const val = e.target.value
                          setFormData((prev) => ({
                            ...prev,
                            translations: {
                              ...prev.translations,
                              [activeLangTab]: {
                                ...prev.translations[activeLangTab],
                                short_desc: val,
                              },
                            },
                          }))
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Толук баяндоо ({activeLangTab.toUpperCase()} Full Desc)
                      </label>
                      <textarea
                        rows={5}
                        value={formData.translations?.[activeLangTab]?.full_desc || ''}
                        onChange={(e) => {
                          const val = e.target.value
                          setFormData((prev) => ({
                            ...prev,
                            translations: {
                              ...prev.translations,
                              [activeLangTab]: {
                                ...prev.translations[activeLangTab],
                                full_desc: val,
                              },
                            },
                          }))
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    {/* Localized Highlights */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        ✨ Өзгөчөлүктөрү ({activeLangTab.toUpperCase()} Highlights)
                      </label>
                      <div className="space-y-2">
                        {(formData.translations?.[activeLangTab]?.highlights || []).map((h, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 font-bold w-5">{idx + 1}.</span>
                            <input
                              type="text"
                              value={h}
                              onChange={(e) => handleTransHighlightChange(activeLangTab, idx, e.target.value)}
                              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Extra settings row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Сайттагы ирети (Sort Order)
                  </label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData((prev) => ({ ...prev, sort_order: Number(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Тур бейджи (Tour Badge)
                  </label>
                  <input
                    type="text"
                    placeholder="мис. 04 Tour Plans же 4 күн"
                    value={formData.tour_badge}
                    onChange={(e) => setFormData((prev) => ({ ...prev, tour_badge: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div className="md:col-span-3 bg-gradient-to-br from-amber-50/70 to-orange-50/50 border border-amber-200/90 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <Compass size={15} className="text-amber-600" />
                      <span>
                        {adminLang === 'ru'
                          ? 'Ссылка на тур (Tour Link) — удобный выбор:'
                          : adminLang === 'tr'
                          ? 'Tur Bağlantısı (Tour Link) — Kolay Seçim:'
                          : 'Тур шилтемеси (Tour Link) — оңой тандоо:'}
                      </span>
                    </label>
                    {formData.tour_link && (
                      <a
                        href={formData.tour_link.startsWith('http') ? formData.tour_link : `${PUBLIC_SITE_URL}/${formData.tour_link.replace(/^\/+/, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:text-amber-900 bg-white/90 border border-amber-300 px-2.5 py-1 rounded-lg transition shadow-2xs"
                      >
                        <ExternalLink size={12} />
                        <span>
                          {adminLang === 'ru'
                            ? 'Открыть ссылку ↗'
                            : adminLang === 'tr'
                            ? 'Bağlantıyı Aç ↗'
                            : 'Шилтемени ачып көрүү ↗'}
                        </span>
                      </a>
                    )}
                  </div>

                  {/* Dropdown for one-click selection */}
                  <div>
                    <select
                      value={
                        ['group-tours.html', 'private-tours.html', 'dream-tour.html', 'destinations.html', '#contact'].includes(formData.tour_link)
                          ? formData.tour_link
                          : availableTours.some((t) => `tour.html?id=${t.id}` === formData.tour_link || `/tour?id=${t.id}` === formData.tour_link)
                          ? formData.tour_link
                          : 'custom'
                      }
                      onChange={(e) => {
                        const val = e.target.value
                        if (val !== 'custom') {
                          const tourMatch = availableTours.find((t) => `tour.html?id=${t.id}` === val)
                          setFormData((prev) => ({
                            ...prev,
                            tour_link: val,
                            tour_badge:
                              prev.tour_badge && prev.tour_badge !== '04 Tour Plans'
                                ? prev.tour_badge
                                : tourMatch?.duration_days
                                ? `${tourMatch.duration_days} күндүк тур`
                                : prev.tour_badge || '01 Tour Plan',
                          }))
                        }
                      }}
                      className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 shadow-2xs focus:ring-2 focus:ring-amber-500 cursor-pointer"
                    >
                      <optgroup
                        label={
                          adminLang === 'ru'
                            ? '🌟 Основные страницы сайта'
                            : adminLang === 'tr'
                            ? '🌟 Temel Site Sayfaları'
                            : '🌟 Сайттын негизги баракчалары'
                        }
                      >
                        <option value="group-tours.html">
                          {adminLang === 'ru'
                            ? '🎯 Все групповые туры (group-tours.html)'
                            : adminLang === 'tr'
                            ? '🎯 Tüm Grup Turları (group-tours.html)'
                            : '🎯 Бардык топтук турлар (group-tours.html)'}
                        </option>
                        <option value="private-tours.html">
                          {adminLang === 'ru'
                            ? '🌟 Индивидуальные туры (private-tours.html)'
                            : adminLang === 'tr'
                            ? '🌟 Özel Turlar (private-tours.html)'
                            : '🌟 Жеке турлар (private-tours.html)'}
                        </option>
                        <option value="dream-tour.html">
                          {adminLang === 'ru'
                            ? '✨ Конструктор тура (dream-tour.html)'
                            : adminLang === 'tr'
                            ? '✨ Tur Oluşturucu (dream-tour.html)'
                            : '✨ Тур конструктору (dream-tour.html)'}
                        </option>
                        <option value="destinations.html">
                          {adminLang === 'ru'
                            ? '🗺️ Все направления (destinations.html)'
                            : adminLang === 'tr'
                            ? '🗺️ Tüm Destinasyonlar (destinations.html)'
                            : '🗺️ Бардык багыттар (destinations.html)'}
                        </option>
                        <option value="#contact">
                          {adminLang === 'ru'
                            ? '📞 Форма обратной связи (#contact)'
                            : adminLang === 'tr'
                            ? '📞 İletişim Formu (#contact)'
                            : '📞 Байланыш формасы (#contact)'}
                        </option>
                      </optgroup>

                      {availableTours.length > 0 && (
                        <optgroup
                          label={
                            adminLang === 'ru'
                              ? '🏔️ Конкретные туры из базы (Привязка в один клик)'
                              : adminLang === 'tr'
                              ? '🏔️ Sistemdeki Turlar (Tek Tıkla Bağla)'
                              : '🏔️ Базадагы конкреттүү турлар (Бир чыкылдатуу менен байлоо)'
                          }
                        >
                          {availableTours.map((tour) => (
                            <option key={tour.id} value={`tour.html?id=${tour.id}`}>
                              🏔️ {tour.title}{' '}
                              {tour.duration_days
                                ? adminLang === 'ru'
                                  ? `(${tour.duration_days} дн.)`
                                  : adminLang === 'tr'
                                  ? `(${tour.duration_days} gün)`
                                  : `(${tour.duration_days} күн)`
                                : ''}{' '}
                              • ID: {tour.id}
                            </option>
                          ))}
                        </optgroup>
                      )}

                      <option value="custom">
                        {adminLang === 'ru'
                          ? '✍️ Ввести другую ссылку вручную...'
                          : adminLang === 'tr'
                          ? '✍️ Başka bir bağlantıyı manuel girin...'
                          : '✍️ Башка шилтемени кол менен киргизүү (Ручной ввод)...'}
                      </option>
                    </select>
                  </div>

                  {/* Manual input for custom or fine-tuning */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] text-slate-600 shrink-0 font-medium">
                      {adminLang === 'ru' ? 'Адрес ссылки:' : adminLang === 'tr' ? 'Bağlantı adresi:' : 'Шилтеме дареги:'}
                    </span>
                    <input
                      type="text"
                      placeholder="мис. tour.html?id=4 же group-tours.html"
                      value={formData.tour_link}
                      onChange={(e) => setFormData((prev) => ({ ...prev, tour_link: e.target.value }))}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-700"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="pt-4 sm:pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-semibold transition text-center"
                >
                  {t('btn_cancel', 'Жокко чыгаруу')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-amber-500/20 transition disabled:opacity-50 text-center"
                >
                  {saving ? t('btn_saving', 'Сакталууда...') : editingId ? t('btn_save', 'Өзгөртүүлөрдү сактоо') : t('btn_save', 'Жаңы жерди сактоо')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

