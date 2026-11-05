import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL, PUBLIC_SITE_URL } from '../../config/api'
import {
  Sparkles,
  RefreshCw,
  Search,
  Phone,
  Mail,
  Calendar,
  Users,
  Compass,
  MapPin,
  Clock,
  Heart,
  MessageCircle,
  FileSpreadsheet,
  Trash2,
  Save,
  StickyNote,
  Sliders,
  Plus,
  Languages,
  Check,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  HelpCircle,
  Layers,
  Settings2,
  ChevronRight,
  Info,
  Layout,
  ExternalLink,
} from 'lucide-react'
import { exportInquiriesToExcel } from '../../utils/excelExport'

const API_URL = API_BASE_URL

const DREAM_STATUSES = [
  {
    key: 'new',
    label: 'Жаңы (карала элек)',
    shortLabel: 'Жаңы',
    emoji: '🟡',
    color: 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100',
    activeColor: 'bg-amber-500 text-white border-amber-600 shadow-sm',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    key: 'contacted',
    label: 'Байланышылды (сүйлөшүү жүрүп жатат)',
    shortLabel: 'Байланышылды',
    emoji: '🔵',
    color: 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100',
    activeColor: 'bg-sky-600 text-white border-sky-700 shadow-sm',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  {
    key: 'confirmed',
    label: 'Программа даярдалды / Ырасталды',
    shortLabel: 'Даярдалды',
    emoji: '🟢',
    color: 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100',
    activeColor: 'bg-emerald-600 text-white border-emerald-700 shadow-sm',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    key: 'closed',
    label: 'Жокко чыгарылды / Жабылды',
    shortLabel: 'Жабылды',
    emoji: '🔴',
    color: 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200',
    activeColor: 'bg-slate-700 text-white border-slate-800 shadow-sm',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
]

const LANGS = [
  { key: 'ky', label: 'Кыргызча (Негизги)', flag: '🇰🇬', badge: 'KY' },
  { key: 'tr', label: 'Türkçe', flag: '🇹🇷', badge: 'TR' },
  { key: 'en', label: 'English', flag: '🇬🇧', badge: 'EN' },
  { key: 'ru', label: 'Русский', flag: '🇷🇺', badge: 'RU' },
]

function getStatusMeta(statusKey) {
  return DREAM_STATUSES.find((s) => s.key === statusKey) || DREAM_STATUSES[0]
}

function parseDreamTourDetails(rawMessage) {
  if (!rawMessage) return {}
  const lines = rawMessage.split('\n')
  const parsed = {}
  lines.forEach((line) => {
    const trimmed = line.trim()
    const match = trimmed.match(/^([^:]+):\s*(.+)$/)
    if (match) {
      const key = match[1].toLowerCase().replace(/[^a-z0-9]/g, '_')
      parsed[key] = match[2].trim()
    }
  })
  return parsed
}

export default function AdminDreamTourPage() {
  const navigate = useNavigate()
  const { t, adminLang } = useAdminLang()

  // Tab switch: 'inquiries' | 'builder'
  const [activeTab, setActiveTab] = useState('inquiries')

  // Inquiries CRM State
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [adminNotesDraft, setAdminNotesDraft] = useState({})
  const [savingNoteId, setSavingNoteId] = useState(null)

  // Builder CMS State
  const [selectedLang, setSelectedLang] = useState('ky')
  const [selectedStepNum, setSelectedStepNum] = useState(1)
  const [builderConfig, setBuilderConfig] = useState(null)
  const [builderLoading, setBuilderLoading] = useState(false)
  const [builderSaving, setBuilderSaving] = useState(false)
  const [builderTranslating, setBuilderTranslating] = useState(false)
  const [builderNotice, setBuilderNotice] = useState('')
  const [builderError, setBuilderError] = useState('')

  // 1. Load CRM Inquiries
  const loadInquiries = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/private-inquiries/`, {
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.detail || 'Сурамдар жүктөлбөдү.')

      const all = Array.isArray(data) ? data : []
      const dreamTours = all.filter(
        (item) =>
          item.source_page === 'dream-tour.html' ||
          (item.message && item.message.toLowerCase().includes('dream tour'))
      )
      setInquiries(dreamTours)

      const notesMap = {}
      dreamTours.forEach((item) => {
        notesMap[item.id] = item.admin_notes || ''
      })
      setAdminNotesDraft(notesMap)
    } catch (err) {
      setError(err.message || 'Бекенд байланышы орнотулбады.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  // 2. Load Builder Configuration
  const loadBuilderConfig = useCallback(async () => {
    setBuilderLoading(true)
    setBuilderError('')
    try {
      const response = await fetch(`${API_URL}/settings/admin/dream-tour`, {
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.detail || 'Конструктор жөндөөлөрү жүктөлбөдү.')
      setBuilderConfig(data)
    } catch (err) {
      setBuilderError(err.message || 'Конструктор жөндөөлөрүн жүктөөдө ката чыкты.')
    } finally {
      setBuilderLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadInquiries()
  }, [loadInquiries])

  useEffect(() => {
    if (activeTab === 'builder' && !builderConfig) {
      loadBuilderConfig()
    }
  }, [activeTab, builderConfig, loadBuilderConfig])

  // Status and Notes handlers for CRM
  async function updateStatus(id, status) {
    setUpdatingId(id)
    setError('')
    setNotice('')
    try {
      const response = await fetch(`${API_URL}/private-inquiries/${id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const data = await response.json().catch(() => ({}))
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error(data.detail || 'Статус жаңыланбады.')

      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: data.status || status } : item))
      )
      setNotice('Статус ийгиликтүү өзгөртүлдү.')
    } catch (err) {
      setError(err.message || 'Статус өзгөртүүдө ката чыкты.')
    } finally {
      setUpdatingId(null)
    }
  }

  async function saveAdminNotes(id) {
    setSavingNoteId(id)
    setError('')
    setNotice('')
    try {
      const note = adminNotesDraft[id] ?? ''
      const response = await fetch(`${API_URL}/private-inquiries/${id}/notes`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: note }),
      })
      const data = await response.json().catch(() => ({}))
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error(data.detail || 'Эскертүү сакталбады.')

      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, admin_notes: note } : item))
      )
      setNotice('Эскертүү сакталды.')
    } catch (err) {
      setError(err.message || 'Эскертүү сактоодо ката чыкты.')
    } finally {
      setSavingNoteId(null)
    }
  }

  async function deleteInquiry(id) {
    if (!window.confirm('Бул сурамды өчүрүүнү каалайсызбы? Бул аракет кайтарылбайт.')) return

    setDeletingId(id)
    setError('')
    setNotice('')
    try {
      const response = await fetch(`${API_URL}/private-inquiries/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || 'Сурам өчүрүлбөдү.')
      }

      setNotice('Сурам өчүрүлдү.')
      await loadInquiries()
    } catch (err) {
      setError(err.message || 'Ката чыкты.')
    } finally {
      setDeletingId(null)
    }
  }

  // Builder Content Update Helpers
  function getLocalizedText(section, field, fallback = '') {
    if (!builderConfig) return fallback
    const t = builderConfig.translations?.[selectedLang]?.[section]
    if (t && t[field] !== undefined && t[field] !== null) return t[field]
    if (builderConfig[section] && builderConfig[section][field] !== undefined) {
      return builderConfig[section][field]
    }
    return fallback
  }

  function setLocalizedText(section, field, val) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      if (!next.translations) next.translations = {}
      if (!next.translations[selectedLang]) next.translations[selectedLang] = {}
      if (!next.translations[selectedLang][section]) next.translations[selectedLang][section] = {}
      next.translations[selectedLang][section][field] = val

      if (selectedLang === 'ky' || selectedLang === 'en') {
        if (!next[section]) next[section] = {}
        next[section][field] = val
      }
      return next
    })
  }

  function getStepLocalizedText(stepNum, field, fallback = '') {
    if (!builderConfig) return fallback
    const sStr = String(stepNum)
    const tStep = builderConfig.translations?.[selectedLang]?.steps?.[sStr]
    if (tStep && tStep[field] !== undefined && tStep[field] !== null) return tStep[field]

    const stepObj = (builderConfig.steps || []).find((s) => s.step_num === stepNum)
    if (stepObj && stepObj[field] !== undefined && stepObj[field] !== null) {
      return stepObj[field]
    }
    return fallback
  }

  function setStepLocalizedText(stepNum, field, val) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const sStr = String(stepNum)

      if (!next.translations) next.translations = {}
      if (!next.translations[selectedLang]) next.translations[selectedLang] = {}
      if (!next.translations[selectedLang].steps) next.translations[selectedLang].steps = {}
      if (!next.translations[selectedLang].steps[sStr]) next.translations[selectedLang].steps[sStr] = {}
      next.translations[selectedLang].steps[sStr][field] = val

      const stepObj = (next.steps || []).find((s) => s.step_num === stepNum)
      if (stepObj) {
        stepObj[field] = val
      }
      return next
    })
  }

  function getOptionLocalizedText(stepNum, optId, field, fallback = '') {
    if (!builderConfig) return fallback
    const sStr = String(stepNum)
    const tOpt = builderConfig.translations?.[selectedLang]?.steps?.[sStr]?.options?.[optId]
    if (tOpt && tOpt[field] !== undefined && tOpt[field] !== null) return tOpt[field]

    const stepObj = (builderConfig.steps || []).find((s) => s.step_num === stepNum)
    const optObj = (stepObj?.options || []).find((o) => o.id === optId)
    if (optObj && optObj[field] !== undefined && optObj[field] !== null) {
      return optObj[field]
    }
    return fallback
  }

  function setOptionLocalizedText(stepNum, optId, field, val) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const sStr = String(stepNum)

      if (!next.translations) next.translations = {}
      if (!next.translations[selectedLang]) next.translations[selectedLang] = {}
      if (!next.translations[selectedLang].steps) next.translations[selectedLang].steps = {}
      if (!next.translations[selectedLang].steps[sStr]) next.translations[selectedLang].steps[sStr] = {}
      if (!next.translations[selectedLang].steps[sStr].options) next.translations[selectedLang].steps[sStr].options = {}
      if (!next.translations[selectedLang].steps[sStr].options[optId]) next.translations[selectedLang].steps[sStr].options[optId] = {}

      next.translations[selectedLang].steps[sStr].options[optId][field] = val

      const stepObj = (next.steps || []).find((s) => s.step_num === stepNum)
      const optObj = (stepObj?.options || []).find((o) => o.id === optId)
      if (optObj) {
        optObj[field] = val
      }
      return next
    })
  }

  function updateOptionProperty(stepNum, optId, prop, val) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const stepObj = (next.steps || []).find((s) => s.step_num === stepNum)
      const optObj = (stepObj?.options || []).find((o) => o.id === optId)
      if (optObj) {
        optObj[prop] = val
      }
      return next
    })
  }

  function addOptionToStep(stepNum) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const stepObj = (next.steps || []).find((s) => s.step_num === stepNum)
      if (!stepObj) return prev
      if (!stepObj.options) stepObj.options = []

      const newId = `opt_${stepNum}_${Date.now().toString(36)}`
      const newOpt = {
        id: newId,
        icon: '📍',
        title: 'Жаңы вариант',
        subtitle: 'Кошумча түшүндүрмөсү',
        value: `Option ${stepObj.options.length + 1}`,
        sort_order: stepObj.options.length + 1,
        is_active: true,
      }
      stepObj.options.push(newOpt)

      // Add to translations for all langs
      LANGS.forEach(({ key }) => {
        if (!next.translations) next.translations = {}
        if (!next.translations[key]) next.translations[key] = {}
        if (!next.translations[key].steps) next.translations[key].steps = {}
        const sStr = String(stepNum)
        if (!next.translations[key].steps[sStr]) next.translations[key].steps[sStr] = {}
        if (!next.translations[key].steps[sStr].options) next.translations[key].steps[sStr].options = {}
        next.translations[key].steps[sStr].options[newId] = {
          title: newOpt.title,
          subtitle: newOpt.subtitle,
        }
      })

      return next
    })
  }

  function deleteOptionFromStep(stepNum, optId) {
    if (!window.confirm('Бул тандоону өчүрүүнү каалайсызбы?')) return
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const stepObj = (next.steps || []).find((s) => s.step_num === stepNum)
      if (!stepObj || !stepObj.options) return prev
      stepObj.options = stepObj.options.filter((o) => o.id !== optId)

      LANGS.forEach(({ key }) => {
        const sStr = String(stepNum)
        if (next.translations?.[key]?.steps?.[sStr]?.options?.[optId]) {
          delete next.translations[key].steps[sStr].options[optId]
        }
      })
      return next
    })
  }

  function moveOption(stepNum, optIndex, direction) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const stepObj = (next.steps || []).find((s) => s.step_num === stepNum)
      if (!stepObj || !stepObj.options) return prev

      const opts = stepObj.options
      const targetIndex = optIndex + direction
      if (targetIndex < 0 || targetIndex >= opts.length) return prev

      const temp = opts[optIndex]
      opts[optIndex] = opts[targetIndex]
      opts[targetIndex] = temp

      opts.forEach((o, idx) => {
        o.sort_order = idx + 1
      })
      return next
    })
  }

  // Why Us Section Helpers
  function getWhyCardLocalizedText(cardId, field, fallback = '') {
    if (!builderConfig) return fallback
    const tCard = builderConfig.translations?.[selectedLang]?.why_us?.cards?.[cardId]
    if (tCard && tCard[field] !== undefined && tCard[field] !== null) return tCard[field]

    const cardObj = (builderConfig.why_us?.cards || []).find((c) => c.id === cardId)
    if (cardObj && cardObj[field] !== undefined && cardObj[field] !== null) {
      return cardObj[field]
    }
    return fallback
  }

  function setWhyCardLocalizedText(cardId, field, val) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))

      if (!next.translations) next.translations = {}
      if (!next.translations[selectedLang]) next.translations[selectedLang] = {}
      if (!next.translations[selectedLang].why_us) next.translations[selectedLang].why_us = {}
      if (!next.translations[selectedLang].why_us.cards) next.translations[selectedLang].why_us.cards = {}
      if (!next.translations[selectedLang].why_us.cards[cardId]) next.translations[selectedLang].why_us.cards[cardId] = {}

      next.translations[selectedLang].why_us.cards[cardId][field] = val

      const cardObj = (next.why_us?.cards || []).find((c) => c.id === cardId)
      if (cardObj) {
        cardObj[field] = val
      }
      return next
    })
  }

  function updateWhyCardProperty(cardId, prop, val) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const cardObj = (next.why_us?.cards || []).find((c) => c.id === cardId)
      if (cardObj) {
        cardObj[prop] = val
      }
      return next
    })
  }

  function addWhyCard() {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      if (!next.why_us) next.why_us = { cards: [] }
      if (!next.why_us.cards) next.why_us.cards = []

      const newId = `why_${Date.now().toString(36)}`
      const newCard = {
        id: newId,
        icon: '✨',
        title: 'Жаңы артыкчылык',
        desc: 'Бул жерге кардарларга сунушталган өзгөчө артыкчылыкты жазыңыз.',
        sort_order: next.why_us.cards.length + 1,
        is_active: true,
      }
      next.why_us.cards.push(newCard)

      LANGS.forEach(({ key }) => {
        if (!next.translations) next.translations = {}
        if (!next.translations[key]) next.translations[key] = {}
        if (!next.translations[key].why_us) next.translations[key].why_us = {}
        if (!next.translations[key].why_us.cards) next.translations[key].why_us.cards = {}
        next.translations[key].why_us.cards[newId] = {
          title: newCard.title,
          desc: newCard.desc,
        }
      })
      return next
    })
  }

  function deleteWhyCard(cardId) {
    if (!window.confirm('Бул артыкчылыкты өчүрүүнү каалайсызбы?')) return
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      if (!next.why_us?.cards) return prev
      next.why_us.cards = next.why_us.cards.filter((c) => c.id !== cardId)

      LANGS.forEach(({ key }) => {
        if (next.translations?.[key]?.why_us?.cards?.[cardId]) {
          delete next.translations[key].why_us.cards[cardId]
        }
      })
      return next
    })
  }

  function moveWhyCard(cardIndex, direction) {
    setBuilderConfig((prev) => {
      if (!prev) return prev
      const next = JSON.parse(JSON.stringify(prev))
      const cards = next.why_us?.cards
      if (!cards) return prev

      const targetIndex = cardIndex + direction
      if (targetIndex < 0 || targetIndex >= cards.length) return prev

      const temp = cards[cardIndex]
      cards[cardIndex] = cards[targetIndex]
      cards[targetIndex] = temp

      cards.forEach((c, idx) => {
        c.sort_order = idx + 1
      })
      return next
    })
  }

  // Auto-translate 4 Languages from currently active language (default 'ky')
  async function handleAutoTranslateAll() {
    if (!builderConfig) return
    setBuilderTranslating(true)
    setBuilderError('')
    setBuilderNotice('')

    try {
      const srcLang = selectedLang || 'ky'
      const tSrc = builderConfig.translations?.[srcLang] || {}
      const tHero = tSrc.hero || builderConfig.hero || {}
      const tNav = tSrc.nav || builderConfig.nav || {}
      const tWhy = tSrc.why_us || builderConfig.why_us || {}

      const stepsPayload = (builderConfig.steps || []).map((s) => {
        const sStr = String(s.step_num)
        const tStep = tSrc.steps?.[sStr] || {}
        const tOpts = tStep.options || {}

        const optionsPayload = (s.options || []).map((o) => ({
          id: o.id,
          title: tOpts[o.id]?.title || o.title || '',
          subtitle: tOpts[o.id]?.subtitle || o.subtitle || '',
        }))

        const payload = {
          step_num: s.step_num,
          tag: tStep.tag || s.tag || '',
          title: tStep.title || s.title || '',
          options: optionsPayload,
        }

        if (s.step_num === 8) {
          ;[
            'summary_title',
            'name_label',
            'name_placeholder',
            'phone_label',
            'phone_placeholder',
            'email_label',
            'email_placeholder',
            'country_label',
            'country_placeholder',
            'notes_label',
            'notes_placeholder',
            'whatsapp_btn_text',
            'email_btn_text',
            'success_title',
            'success_desc',
          ].forEach((k) => {
            payload[k] = tStep[k] || s[k] || ''
          })
        }
        return payload
      })

      const whyCardsPayload = (builderConfig.why_us?.cards || []).map((c) => ({
        id: c.id,
        title: tWhy.cards?.[c.id]?.title || c.title || '',
        desc: tWhy.cards?.[c.id]?.desc || c.desc || '',
      }))

      const payload = {
        source_lang: srcLang,
        hero: {
          badge: tHero.badge || '',
          title: tHero.title || '',
          subtitle: tHero.subtitle || '',
        },
        nav: {
          prev_text: tNav.prev_text || 'Previous',
          next_text: tNav.next_text || 'Next Step',
          step_label: tNav.step_label || 'Step',
          of_label: tNav.of_label || 'of',
          completed_label: tNav.completed_label || 'Completed',
        },
        steps: stepsPayload,
        why_us: {
          badge: tWhy.badge || '',
          title: tWhy.title || '',
          subtitle: tWhy.subtitle || '',
          cards: whyCardsPayload,
        },
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 60000)

      const response = await fetch(`${API_URL}/settings/admin/dream-tour/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(payload),
      })
      clearTimeout(timeoutId)

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.detail || 'Авто-которуу аткарылбады.')

      const newTranslations = data.translations || {}
      const updatedConfig = {
        ...builderConfig,
        translations: {
          ...builderConfig.translations,
          ...newTranslations,
        },
      }

      setBuilderConfig(updatedConfig)

      // Auto-persist translated config to backend
      try {
        await fetch(`${API_URL}/settings/admin/dream-tour`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedConfig),
        })
      } catch (saveErr) {
        console.warn('Could not immediately persist dream tour translations:', saveErr)
      }

      setBuilderNotice(
        adminLang === 'ru'
          ? '✨ Все шаги и тексты конструктора успешно переведены на 4 языка (KG, RU, EN, TR) и сохранены!'
          : '✨ Конструктордун бардык кадамдары жана маалыматтары 4 тилге (Кыргызча, Түркчө, Англисче, Орусча) ийгиликтүү которулду жана сакталды!'
      )
    } catch (err) {
      if (err.name === 'AbortError') {
        setBuilderError('Которуу убактысы ашып кетти (таймаут). Кайра басып көрүңүз.')
      } else {
        setBuilderError(err.message || 'Авто-которууда ката чыкты.')
      }
    } finally {
      setBuilderTranslating(false)
    }
  }

  // Reset all builder translations and steps to pristine factory defaults
  async function handleResetDefaults() {
    const confirmMsg =
      adminLang === 'ru'
        ? 'Внимание! Это восстановит заводские оригинальные тексты и профессиональный перевод на все 4 языка (KG, RU, EN, TR). Продолжить?'
        : 'Көңүл буруңуз! Бул баракчанын бардык 4 тилдеги (Кыргызча, Орусча, Түркчө, Англисче) түпнуска заводдук котормолорун калыбына келтирет. Улантасызбы?'
    if (!window.confirm(confirmMsg)) return

    setBuilderLoading(true)
    setBuilderError('')
    setBuilderNotice('')

    try {
      const response = await fetch(`${API_URL}/settings/admin/dream-tour/reset-defaults`, {
        method: 'POST',
        credentials: 'include',
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.detail || 'Калыбына келтирилбей калды.')

      if (data.config) {
        setBuilderConfig(data.config)
      } else {
        await loadBuilderConfig()
      }

      setBuilderNotice(
        adminLang === 'ru'
          ? '✓ Заводские тексты и переводы на все 4 языка (KG, RU, EN, TR) успешно восстановлены!'
          : '✓ Баштапкы 4 тилдеги түпнуска котормолор толук калыбына келтирилди!'
      )
    } catch (err) {
      setBuilderError(err.message || 'Калыбына келтирүүдө ката чыкты.')
    } finally {
      setBuilderLoading(false)
    }
  }

  // Save All Builder Changes
  async function handleSaveBuilder() {
    if (!builderConfig) return
    setBuilderSaving(true)
    setBuilderError('')
    setBuilderNotice('')

    try {
      const response = await fetch(`${API_URL}/settings/admin/dream-tour`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(builderConfig),
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.detail || 'Жөндөөлөр сакталбады.')

      setBuilderNotice('✅ Кыялдагы тур баракчасынын бардык мазмуну жана котормолору ийгиликтүү сакталды!')
    } catch (err) {
      setBuilderError(err.message || 'Сактоо учурунда ката чыкты.')
    } finally {
      setBuilderSaving(false)
    }
  }

  // Filtering for CRM
  const query = searchQuery.trim().toLowerCase()
  const filtered = inquiries.filter((item) => {
    if (filterStatus !== 'all' && item.status !== filterStatus) return false
    if (!query) return true

    const name = `${item.first_name || ''} ${item.last_name || ''}`.toLowerCase()
    const phone = (item.phone || '').toLowerCase()
    const email = (item.email || '').toLowerCase()
    const msg = (item.message || '').toLowerCase()
    const note = (item.admin_notes || '').toLowerCase()

    return (
      name.includes(query) ||
      phone.includes(query) ||
      email.includes(query) ||
      msg.includes(query) ||
      note.includes(query)
    )
  })

  const stats = {
    all: inquiries.length,
    new: inquiries.filter((i) => i.status === 'new').length,
    contacted: inquiries.filter((i) => i.status === 'contacted').length,
    confirmed: inquiries.filter((i) => i.status === 'confirmed').length,
    closed: inquiries.filter((i) => i.status === 'closed' || i.status === 'cancelled').length,
  }

  const selectedStepObj = (builderConfig?.steps || []).find((s) => s.step_num === selectedStepNum) || builderConfig?.steps?.[0]

  return (
    <div className="space-y-6 font-sans-brand min-w-0">
      {/* Top Main Navigation & Tabs */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="tag-pill-light mb-2">
              <Sparkles size={12} className="text-amber-600" />
              {t('dream_badge', 'Dream Tour башкаруу борбору')}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
              {t('dream_title', '✨ Кыялдагы тур (Dream Tour)')}
            </h2>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {t('dream_sub', 'Квиз-конструктордон түшкөн кардарлардын сурамдары жана сайттагы баракчанын толук мазмунун башкаруу')}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
            <a
              href={`${PUBLIC_SITE_URL}/dream-tour.html`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial btn-pill-outline text-xs py-2 px-3.5 flex items-center justify-center gap-1.5 text-gray-700 hover:text-gray-900 whitespace-nowrap"
            >
              <ExternalLink size={13} />
              {t('btn_view_site', 'Сайттан көрүү')}
            </a>

            {activeTab === 'inquiries' ? (
              <>
                <button
                  onClick={() => exportInquiriesToExcel(filtered)}
                  disabled={loading || filtered.length === 0}
                  className="flex-1 sm:flex-initial btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-50 justify-center whitespace-nowrap"
                >
                  <FileSpreadsheet size={13} />
                  Excel (.xlsx)
                </button>
                <button
                  onClick={loadInquiries}
                  disabled={loading}
                  className="flex-1 sm:flex-initial btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-60 justify-center whitespace-nowrap"
                >
                  <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                  {t('btn_refresh', 'Жаңылоо')}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleAutoTranslateAll}
                  disabled={builderTranslating || builderLoading}
                  className="btn-pill-outline bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100 text-xs py-2 px-3.5 sm:px-4 flex items-center gap-1.5 shadow-sm font-semibold whitespace-nowrap"
                >
                  <Sparkles size={13} className={builderTranslating ? 'animate-spin text-amber-600' : 'text-amber-600'} />
                  {builderTranslating ? t('dash_loading', 'Которулууда...') : '✨ 4 Тилге Авто-Которуу'}
                </button>
                <button
                  onClick={handleSaveBuilder}
                  disabled={builderSaving || builderLoading}
                  className="btn-pill-primary text-xs py-2 px-4 sm:px-5 flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                >
                  <Save size={13} className={builderSaving ? 'animate-spin' : ''} />
                  {builderSaving ? t('btn_saving', 'Сакталууда...') : t('btn_save', 'Сактоо')}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              activeTab === 'inquiries'
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Users size={14} />
            {adminLang === 'ru' ? '📥 Входящие заявки' : adminLang === 'tr' ? '📥 Gelen Talepler' : '📥 Түшкөн сурамдар'} ({stats.all})
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              activeTab === 'builder'
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Sliders size={14} />
            ⚙️ Баракчанын мазмуну &amp; Конструктор (CMS)
          </button>
        </div>
      </div>

      {/* Global Alerts for Errors / Notices */}
      {(error || builderError) && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 flex items-center gap-2">
          <AlertCircle size={15} />
          {error || builderError}
        </div>
      )}

      {(notice || builderNotice) && (
        <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <Check size={15} />
          {notice || builderNotice}
        </div>
      )}

      {/* =========================================================
          TAB 1: INQUIRIES CRM (CARDS & LEADS)
          ========================================================= */}
      {activeTab === 'inquiries' && (
        <div className="space-y-6">
          {/* CRM Stats */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <button
              onClick={() => setFilterStatus('all')}
              className={`rounded-2xl border p-4 text-left transition ${
                filterStatus === 'all'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Бардык Dream Tour</p>
              <p className="mt-1.5 text-2xl font-bold font-heading">{stats.all}</p>
            </button>

            <button
              onClick={() => setFilterStatus('new')}
              className={`rounded-2xl border p-4 text-left transition ${
                filterStatus === 'new'
                  ? 'border-amber-600 bg-amber-500 text-white shadow-sm'
                  : 'border-amber-200 bg-amber-50/70 hover:bg-amber-100/70'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-90">🟡 Жаңы</p>
              <p className="mt-1.5 text-2xl font-bold font-heading">{stats.new}</p>
            </button>

            <button
              onClick={() => setFilterStatus('contacted')}
              className={`rounded-2xl border p-4 text-left transition ${
                filterStatus === 'contacted'
                  ? 'border-sky-700 bg-sky-600 text-white shadow-sm'
                  : 'border-sky-200 bg-sky-50/70 hover:bg-sky-100/70'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-90">🔵 Байланышылды</p>
              <p className="mt-1.5 text-2xl font-bold font-heading">{stats.contacted}</p>
            </button>

            <button
              onClick={() => setFilterStatus('confirmed')}
              className={`rounded-2xl border p-4 text-left transition ${
                filterStatus === 'confirmed'
                  ? 'border-emerald-700 bg-emerald-600 text-white shadow-sm'
                  : 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-90">🟢 Ырасталды</p>
              <p className="mt-1.5 text-2xl font-bold font-heading">{stats.confirmed}</p>
            </button>

            <button
              onClick={() => setFilterStatus('closed')}
              className={`rounded-2xl border p-4 text-left transition ${
                filterStatus === 'closed'
                  ? 'border-slate-800 bg-slate-700 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-100/80 hover:bg-slate-200/80'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-90">🔴 Жабылды</p>
              <p className="mt-1.5 text-2xl font-bold font-heading">{stats.closed}</p>
            </button>
          </div>

          {/* Search bar */}
          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex items-center gap-3">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Аты, телефон, email же каалоолору боюнча издөө..."
              className="w-full text-xs outline-none bg-transparent text-gray-800 placeholder-gray-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-xs text-gray-400 hover:text-gray-600">
                Тазалоо
              </button>
            )}
          </div>

          {/* Inquiries List */}
          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
              <RefreshCw size={24} className="animate-spin text-amber-500 mx-auto mb-3" />
              <p className="text-xs text-gray-500 font-medium">Сурамдар жүктөлүүдө...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
              <Sparkles size={32} className="text-gray-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-gray-700">Азырынча сурам табылган жок</h3>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                Кардарлар dream-tour барагынан квиз толтурганда бул жерге түшөт.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => {
                const details = parseDreamTourDetails(item.message)
                const currentStatusMeta = getStatusMeta(item.status)
                const cleanPhone = (item.phone || '').replace(/[^0-9+]/g, '')
                const waLink = cleanPhone ? `https://wa.me/${cleanPhone.replace('+', '')}` : '#'

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition space-y-4"
                  >
                    {/* Card Top Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center font-bold text-amber-900 text-sm">
                          {item.first_name?.[0] || 'D'}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">
                            {item.first_name} {item.last_name || ''}
                          </h4>
                          <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock size={11} />
                            {item.created_at ? new Date(item.created_at).toLocaleString('ky-KG') : 'Жаңы'}
                          </p>
                        </div>
                      </div>

                      {/* Status Badges & Quick Action */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {DREAM_STATUSES.map((st) => (
                          <button
                            key={st.key}
                            onClick={() => updateStatus(item.id, st.key)}
                            disabled={updatingId === item.id}
                            className={`px-3 py-1 rounded-xl text-[11px] font-semibold border transition ${
                              item.status === st.key ? st.activeColor : st.color
                            }`}
                          >
                            {st.emoji} {st.shortLabel}
                          </button>
                        ))}

                        <button
                          onClick={() => deleteInquiry(item.id)}
                          disabled={deletingId === item.id}
                          className="p-1.5 rounded-xl border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 transition ml-2"
                          title="Өчүрүү"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Customer Contacts & WhatsApp CTA */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 bg-gray-50/70 p-4 rounded-2xl border border-gray-100">
                      <div className="flex items-center gap-2 text-xs text-gray-700">
                        <Phone size={13} className="text-gray-400" />
                        <span className="font-semibold">{item.phone || '—'}</span>
                        {cleanPhone && (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200 font-bold hover:bg-emerald-100"
                          >
                            <MessageCircle size={10} />
                            WhatsApp
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-700">
                        <Mail size={13} className="text-gray-400" />
                        <span className="truncate">{item.email || '—'}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-700">
                        <MapPin size={13} className="text-gray-400" />
                        <span>Жашаган өлкөсү: <strong>{details.residence || 'Белгиленген эмес'}</strong></span>
                      </div>
                    </div>

                    {/* Dream Tour Preference Chips */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        Кардар тандаган параметрлер (Квиз жыйынтыгы):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {details.destination && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                            📍 Өлкө: {details.destination}
                          </span>
                        )}
                        {details.format && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold">
                            🌟 Формат: {details.format}
                          </span>
                        )}
                        {details.duration && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold">
                            ⏱️ Мөөнөт: {details.duration}
                          </span>
                        )}
                        {details.season_month && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
                            📅 Мезгил: {details.season_month}
                          </span>
                        )}
                        {details.group_size && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold">
                            👥 Топ: {details.group_size}
                          </span>
                        )}
                        {details.comfort_level && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-semibold">
                            🏨 Ыңгайлуулук: {details.comfort_level}
                          </span>
                        )}
                        {details.activities && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold">
                            🎯 Иш-чаралар: {details.activities}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Special Requests */}
                    {details.special_requests && (
                      <div className="bg-amber-50/50 p-3.5 rounded-2xl border border-amber-100 text-xs text-amber-950">
                        <span className="font-bold">📝 Кошумча каалоолору: </span>
                        {details.special_requests}
                      </div>
                    )}

                    {/* Admin Notes */}
                    <div className="pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-1.5">
                        <StickyNote size={12} className="text-gray-400" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                          Админдин эскертүүсү (Ички маалымат):
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={adminNotesDraft[item.id] ?? ''}
                          onChange={(e) =>
                            setAdminNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          placeholder="Мисалы: 12-июлга чейин программа жөнөтүлдү, WhatsApp'тан жазды..."
                          className="w-full text-xs px-3.5 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400 bg-white"
                        />
                        <button
                          onClick={() => saveAdminNotes(item.id)}
                          disabled={savingNoteId === item.id}
                          className="btn-pill-outline text-xs px-3 py-2 shrink-0 flex items-center gap-1"
                        >
                          <Save size={11} className={savingNoteId === item.id ? 'animate-spin' : ''} />
                          Сактоо
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          TAB 2: BUILDER & PAGE CONTENT CMS
          ========================================================= */}
      {activeTab === 'builder' && (
        <div className="space-y-6">
          {builderLoading ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
              <RefreshCw size={24} className="animate-spin text-amber-500 mx-auto mb-3" />
              <p className="text-xs text-gray-500 font-medium">Конструктор мазмуну жүктөлүүдө...</p>
            </div>
          ) : !builderConfig ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
              <AlertCircle size={28} className="text-red-400 mx-auto mb-3" />
              <p className="text-xs text-red-600 font-medium">Конструктор жөндөөлөрү табылган жок.</p>
              <button onClick={loadBuilderConfig} className="btn-pill-primary text-xs py-2 px-4 mt-3">
                Кайра жүктөө
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Language Toolbar Card */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <Languages size={15} className="text-amber-600" />
                      Тилди тандоо жана Авто-Которуу
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Төмөнкү талааларды 1 тилде толтуруп, «✨ 4 Тилге Авто-Которуу» баскычы менен бардык 4 тилге которуп коюңуз.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Language Selector Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-gray-100 rounded-2xl border border-gray-200">
                      {LANGS.map(({ key, label, flag }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedLang(key)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                            selectedLang === key
                              ? 'bg-white text-gray-900 shadow-sm border border-gray-200'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <span>{flag}</span>
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Action Buttons in Language Header */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetDefaults}
                        disabled={builderTranslating || builderLoading}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-2xs hover:bg-gray-50 hover:text-gray-900 disabled:opacity-60 transition cursor-pointer"
                        title={adminLang === 'ru' ? 'Восстановить заводские 4 языка' : 'Баштапкы 4 тилди калыбына келтирүү'}
                      >
                        <RefreshCw size={13} className={builderLoading ? 'animate-spin text-gray-500' : 'text-gray-500'} />
                        <span>{adminLang === 'ru' ? 'Сброс на 4 языка' : 'Баштапкы 4 тил'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleAutoTranslateAll}
                        disabled={builderTranslating || builderLoading}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-amber-600 hover:to-amber-700 disabled:opacity-60 transition cursor-pointer"
                      >
                        <Sparkles size={14} className={builderTranslating ? 'animate-spin' : ''} />
                        {builderTranslating ? 'Которулууда...' : '✨ 4 Тилге Авто-Которуу'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
                  <div className="flex items-start gap-2.5">
                    <Info size={16} className="text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Кантип иштейт: </span>
                      Учурда сиз <strong>{LANGS.find((l) => l.key === selectedLang)?.label}</strong> тилиндеги маалыматтарды түзөтүп жатасыз. Бардык кадамдарды толтургандан кийин оң жактагы <strong>«✨ 4 Тилге Авто-Которуу»</strong> баскычын басыңыз — бардык маалыматтар калган 3 тилге автоматтык түрдө которулуп, дароо сакталат.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoTranslateAll}
                    disabled={builderTranslating || builderLoading}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-700 disabled:opacity-60 transition shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    <Sparkles size={13} className={builderTranslating ? 'animate-spin' : ''} />
                    {builderTranslating ? 'Которулууда...' : '✨ 4 Тилге Авто-Которуу'}
                  </button>
                </div>
              </div>

              {/* SECTION 1: HERO HEADER */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <Layout size={16} className="text-amber-600" />
                  <h3 className="text-sm font-bold text-gray-900 font-heading">
                    1. Башкы баннер (Hero Header)
                  </h3>
                  <span className="ml-auto text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    {selectedLang.toUpperCase()}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Энбелги (Badge)
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('hero', 'badge')}
                      onChange={(e) => setLocalizedText('hero', 'badge', e.target.value)}
                      placeholder="✨ Custom Itinerary Builder"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Негизги аталышы (Main Title)
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('hero', 'title')}
                      onChange={(e) => setLocalizedText('hero', 'title', e.target.value)}
                      placeholder="Build Your Dream Tour"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 bg-white font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Түшүндүрмөсү (Subtitle / Description)
                  </label>
                  <textarea
                    rows={2}
                    value={getLocalizedText('hero', 'subtitle')}
                    onChange={(e) => setLocalizedText('hero', 'subtitle', e.target.value)}
                    placeholder="Answer 8 simple questions to create your personalized journey..."
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 bg-white"
                  />
                </div>
              </div>

              {/* SECTION 2: NAVIGATION & PROGRESS */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <Sliders size={16} className="text-amber-600" />
                  <h3 className="text-sm font-bold text-gray-900 font-heading">
                    2. Навигация жана Прогресс баскычтары (Navigation &amp; Progress)
                  </h3>
                  <span className="ml-auto text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    {selectedLang.toUpperCase()}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      "Артка" баскычы
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('nav', 'prev_text', 'Previous')}
                      onChange={(e) => setLocalizedText('nav', 'prev_text', e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      "Кийинки кадам" баскычы
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('nav', 'next_text', 'Next Step')}
                      onChange={(e) => setLocalizedText('nav', 'next_text', e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      "Кадам" сөзү
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('nav', 'step_label', 'Step')}
                      onChange={(e) => setLocalizedText('nav', 'step_label', e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      "ичинен" сөзү (of / /)
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('nav', 'of_label', 'of')}
                      onChange={(e) => setLocalizedText('nav', 'of_label', e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      "Аяктады" тексти (Completed)
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('nav', 'completed_label', 'Completed')}
                      onChange={(e) => setLocalizedText('nav', 'completed_label', e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: 8 STEPS & QUESTIONS BUILDER */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Layers size={16} className="text-amber-600" />
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 font-heading">
                        3. Тур куруучунун 8 кадамы жана суроолору (8 Steps Builder)
                      </h3>
                      <p className="text-xs text-gray-500">
                        Ар бир кадамдын суроосун, тандоолорун, иконкаларын жана түшүндүрмөлөрүн түзөтүңүз
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoTranslateAll}
                      disabled={builderTranslating || builderLoading}
                      className="btn-pill-outline bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100 text-xs py-1.5 px-3 flex items-center gap-1.5 shadow-2xs font-semibold"
                      title="Бул жана башка бардык кадамдарды 4 тилге авто-которуу"
                    >
                      <Sparkles size={13} className={builderTranslating ? 'animate-spin text-amber-600' : 'text-amber-600'} />
                      {builderTranslating ? 'Которулууда...' : '✨ 4 Тилге Авто-Которуу'}
                    </button>
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      {selectedLang.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Step Selector Pills (1 to 8) */}
                <div className="flex flex-wrap items-center gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sNum) => {
                    const isCurrent = selectedStepNum === sNum
                    return (
                      <button
                        key={sNum}
                        onClick={() => setSelectedStepNum(sNum)}
                        className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 ${
                          isCurrent
                            ? 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-300'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <span>Кадам {sNum}</span>
                        {sNum === 5 && <span className="text-[10px] opacity-80">(Бир нече)</span>}
                        {sNum === 8 && <span className="text-[10px] opacity-80">(Байланыш)</span>}
                      </button>
                    )
                  })}
                </div>

                {/* Selected Step Editor */}
                {selectedStepObj && (
                  <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-200 space-y-6">
                    {/* Step Tag & Title */}
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Кадам энбелгиси (Question Tag)
                        </label>
                        <input
                          type="text"
                          value={getStepLocalizedText(selectedStepNum, 'tag', selectedStepObj.tag)}
                          onChange={(e) => setStepLocalizedText(selectedStepNum, 'tag', e.target.value)}
                          placeholder="Question 1"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white outline-none focus:border-amber-400 font-semibold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Суроонун аталышы (Question Title)
                        </label>
                        <input
                          type="text"
                          value={getStepLocalizedText(selectedStepNum, 'title', selectedStepObj.title)}
                          onChange={(e) => setStepLocalizedText(selectedStepNum, 'title', e.target.value)}
                          placeholder="Where would you like to travel?"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white outline-none focus:border-amber-400 font-bold"
                        />
                      </div>
                    </div>

                    {/* STEPS 1 to 7: OPTIONS LIST */}
                    {selectedStepNum < 8 && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                            <Sparkles size={13} className="text-amber-600" />
                            Бул кадамдагы тандоолор (Варианттар):
                          </h4>

                          <button
                            onClick={() => addOptionToStep(selectedStepNum)}
                            className="btn-pill-outline text-xs py-1.5 px-3 bg-white text-amber-900 border-amber-300 hover:bg-amber-50 flex items-center gap-1 font-semibold"
                          >
                            <Plus size={13} />
                            Жаңы тандоо кошуу
                          </button>
                        </div>

                        <div className="space-y-3">
                          {(selectedStepObj.options || []).map((opt, optIndex) => (
                            <div
                              key={opt.id}
                              className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-2.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-gray-400">#{optIndex + 1}</span>
                                  <div className="flex items-center gap-1.5">
                                    <label className="text-[11px] font-semibold text-gray-500">Иконка / Эмодзи:</label>
                                    <input
                                      type="text"
                                      value={opt.icon || ''}
                                      onChange={(e) => updateOptionProperty(selectedStepNum, opt.id, 'icon', e.target.value)}
                                      placeholder="🇰🇬"
                                      className="w-14 text-center text-sm px-2 py-1 rounded-lg border border-gray-200 outline-none focus:border-amber-400 bg-gray-50"
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <label className="inline-flex items-center gap-1.5 text-xs text-gray-700 mr-2 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={opt.is_active !== false}
                                      onChange={(e) => updateOptionProperty(selectedStepNum, opt.id, 'is_active', e.target.checked)}
                                      className="rounded text-amber-600 focus:ring-amber-500"
                                    />
                                    <span>Активдүү</span>
                                  </label>

                                  <button
                                    onClick={() => moveOption(selectedStepNum, optIndex, -1)}
                                    disabled={optIndex === 0}
                                    className="p-1 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                                    title="Жогору жылдыруу"
                                  >
                                    <ArrowUp size={12} />
                                  </button>

                                  <button
                                    onClick={() => moveOption(selectedStepNum, optIndex, 1)}
                                    disabled={optIndex === (selectedStepObj.options || []).length - 1}
                                    className="p-1 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                                    title="Төмөн жылдыруу"
                                  >
                                    <ArrowDown size={12} />
                                  </button>

                                  <button
                                    onClick={() => deleteOptionFromStep(selectedStepNum, opt.id)}
                                    className="p-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 ml-1"
                                    title="Өчүрүү"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>

                              <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                    Тандоонун аталышы (Title)
                                  </label>
                                  <input
                                    type="text"
                                    value={getOptionLocalizedText(selectedStepNum, opt.id, 'title', opt.title)}
                                    onChange={(e) => setOptionLocalizedText(selectedStepNum, opt.id, 'title', e.target.value)}
                                    placeholder="Kyrgyzstan"
                                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400 font-semibold"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                    Ички мааниси (Value / Identifier)
                                  </label>
                                  <input
                                    type="text"
                                    value={opt.value || ''}
                                    onChange={(e) => updateOptionProperty(selectedStepNum, opt.id, 'value', e.target.value)}
                                    placeholder="Kyrgyzstan"
                                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:border-amber-400 font-mono text-[11px]"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                  Кошумча түшүндүрмөсү (Subtitle / Description)
                                </label>
                                <input
                                  type="text"
                                  value={getOptionLocalizedText(selectedStepNum, opt.id, 'subtitle', opt.subtitle)}
                                  onChange={(e) => setOptionLocalizedText(selectedStepNum, opt.id, 'subtitle', e.target.value)}
                                  placeholder="Alpine lakes, Tian Shan peaks & yurt stays"
                                  className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* STEP 8: SUMMARY & CONTACT FORM EDITOR */}
                    {selectedStepNum === 8 && (
                      <div className="space-y-6">
                        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                            <Sparkles size={14} className="text-amber-600" />
                            Жыйынтыктоочу карточка жана форма талаалары:
                          </h4>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1">
                                Жыйынтык блогунун аталышы (Summary Title)
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'summary_title', selectedStepObj.summary_title || 'Selected Travel Preferences:')}
                                onChange={(e) => setStepLocalizedText(8, 'summary_title', e.target.value)}
                                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 font-semibold"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1">
                                WhatsApp баскычынын тексти
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'whatsapp_btn_text', selectedStepObj.whatsapp_btn_text || 'Send Itinerary via WhatsApp')}
                                onChange={(e) => setStepLocalizedText(8, 'whatsapp_btn_text', e.target.value)}
                                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 font-semibold"
                              />
                            </div>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1">
                                Электрондук почта аркылуу жөнөтүү баскычы
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'email_btn_text', selectedStepObj.email_btn_text || '✉️ Submit Itinerary Request via Email')}
                                onChange={(e) => setStepLocalizedText(8, 'email_btn_text', e.target.value)}
                                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 font-semibold"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1">
                                Ийгилик аталышы (Success Title)
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'success_title', selectedStepObj.success_title || 'Thank You! Your Request Has Been Received')}
                                onChange={(e) => setStepLocalizedText(8, 'success_title', e.target.value)}
                                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 font-semibold text-emerald-800"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              Ийгилик билдирүүсү (Success Description)
                            </label>
                            <textarea
                              rows={2}
                              value={getStepLocalizedText(8, 'success_desc', selectedStepObj.success_desc || '')}
                              onChange={(e) => setStepLocalizedText(8, 'success_desc', e.target.value)}
                              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 text-emerald-900"
                            />
                          </div>
                        </div>

                        {/* Form Field Labels & Placeholders */}
                        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                            Форма талааларынын аталыштары жана мисалдары (Placeholders):
                          </h4>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Аты-жөнү энбелгиси (Name Label)
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'name_label', 'Your Name *')}
                                onChange={(e) => setStepLocalizedText(8, 'name_label', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Аты-жөнү мисалы (Placeholder)
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'name_placeholder', 'e.g. Alexander Smith')}
                                onChange={(e) => setStepLocalizedText(8, 'name_placeholder', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400 text-gray-400"
                              />
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Телефон/WhatsApp энбелгиси
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'phone_label', 'WhatsApp / Phone *')}
                                onChange={(e) => setStepLocalizedText(8, 'phone_label', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Телефон мисалы (Placeholder)
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'phone_placeholder', '+1 (555) 000-0000')}
                                onChange={(e) => setStepLocalizedText(8, 'phone_placeholder', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400 text-gray-400"
                              />
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Email энбелгиси
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'email_label', 'Email Address *')}
                                onChange={(e) => setStepLocalizedText(8, 'email_label', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Email мисалы (Placeholder)
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'email_placeholder', 'alexander@example.com')}
                                onChange={(e) => setStepLocalizedText(8, 'email_placeholder', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400 text-gray-400"
                              />
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Жашаган өлкөсү энбелгиси
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'country_label', 'Country of Residence')}
                                onChange={(e) => setStepLocalizedText(8, 'country_label', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                                Жашаган өлкөсү мисалы
                              </label>
                              <input
                                type="text"
                                value={getStepLocalizedText(8, 'country_placeholder', 'e.g. United States, Germany')}
                                onChange={(e) => setStepLocalizedText(8, 'country_placeholder', e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400 text-gray-400"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                              Кошумча каалоолор энбелгиси
                            </label>
                            <input
                              type="text"
                              value={getStepLocalizedText(8, 'notes_label', 'Special Requests (Optional)')}
                              onChange={(e) => setStepLocalizedText(8, 'notes_label', e.target.value)}
                              className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* SECTION 4: WHY PLAN WITH US (BENEFITS) */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Heart size={16} className="text-amber-600" />
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 font-heading">
                        4. "Эмне үчүн Elaman Travel менен пландашыңыз керек?" (Why Plan With Us)
                      </h3>
                      <p className="text-xs text-gray-500">
                        Баракчанын төмөн жагындагы компаниянын өзгөчөлүктөрү жана артыкчылык карточкалары
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={addWhyCard}
                    className="btn-pill-outline text-xs py-1.5 px-3 bg-white text-amber-900 border-amber-300 hover:bg-amber-50 flex items-center gap-1 font-semibold"
                  >
                    <Plus size={13} />
                    Жаңы артыкчылык кошуу
                  </button>
                </div>

                {/* Section Titles */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Бөлүм энбелгиси (Badge)
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('why_us', 'badge', 'Our Commitment')}
                      onChange={(e) => setLocalizedText('why_us', 'badge', e.target.value)}
                      placeholder="Our Commitment"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Негизги аталышы (Title)
                    </label>
                    <input
                      type="text"
                      value={getLocalizedText('why_us', 'title', 'Why Plan With Elaman Travel?')}
                      onChange={(e) => setLocalizedText('why_us', 'title', e.target.value)}
                      placeholder="Why Plan With Elaman Travel?"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400 font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Түшүндүрмөсү (Subtitle / Description)
                  </label>
                  <textarea
                    rows={2}
                    value={getLocalizedText('why_us', 'subtitle', '')}
                    onChange={(e) => setLocalizedText('why_us', 'subtitle', e.target.value)}
                    placeholder="We are local Kyrgyz adventurers who design authentic, safe, and truly unforgettable journeys."
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-400"
                  />
                </div>

                {/* Advantage Cards Grid */}
                <div className="grid gap-4 sm:grid-cols-2">
                  {(builderConfig.why_us?.cards || []).map((card, cardIndex) => (
                    <div
                      key={card.id}
                      className="bg-gray-50/70 rounded-2xl p-4 border border-gray-200 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-gray-200 pb-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={card.icon || ''}
                            onChange={(e) => updateWhyCardProperty(card.id, 'icon', e.target.value)}
                            placeholder="✨"
                            className="w-12 text-center text-sm px-2 py-1 rounded-lg border border-gray-200 bg-white outline-none focus:border-amber-400"
                          />
                          <span className="text-xs font-bold text-gray-500">#{cardIndex + 1}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <label className="inline-flex items-center gap-1 text-[11px] text-gray-600 mr-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={card.is_active !== false}
                              onChange={(e) => updateWhyCardProperty(card.id, 'is_active', e.target.checked)}
                              className="rounded text-amber-600 focus:ring-amber-500"
                            />
                            <span>Активдүү</span>
                          </label>

                          <button
                            onClick={() => moveWhyCard(cardIndex, -1)}
                            disabled={cardIndex === 0}
                            className="p-1 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                            title="Жогору жылдыруу"
                          >
                            <ArrowUp size={11} />
                          </button>

                          <button
                            onClick={() => moveWhyCard(cardIndex, 1)}
                            disabled={cardIndex === (builderConfig.why_us?.cards || []).length - 1}
                            className="p-1 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                            title="Төмөн жылдыруу"
                          >
                            <ArrowDown size={11} />
                          </button>

                          <button
                            onClick={() => deleteWhyCard(card.id)}
                            className="p-1 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 ml-1"
                            title="Өчүрүү"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Артыкчылык аталышы (Title)
                        </label>
                        <input
                          type="text"
                          value={getWhyCardLocalizedText(card.id, 'title', card.title)}
                          onChange={(e) => setWhyCardLocalizedText(card.id, 'title', e.target.value)}
                          placeholder="100% Tailored Routes"
                          className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 bg-white outline-none focus:border-amber-400 font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Артыкчылык түшүндүрмөсү (Description)
                        </label>
                        <textarea
                          rows={2}
                          value={getWhyCardLocalizedText(card.id, 'desc', card.desc)}
                          onChange={(e) => setWhyCardLocalizedText(card.id, 'desc', e.target.value)}
                          placeholder="Every detail is shaped around your interests..."
                          className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 bg-white outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Sticky Action Bar */}
              <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-gray-500">
                  Бардык өзгөртүүлөр базада сакталып, сайттын коноктору тилди алмаштырганда дароо тандалган тилде чыгат.
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleAutoTranslateAll}
                    disabled={builderTranslating || builderLoading}
                    className="btn-pill-outline bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100 text-xs py-2 px-4 flex items-center gap-1.5 shadow-sm font-semibold"
                  >
                    <Sparkles size={13} className={builderTranslating ? 'animate-spin text-amber-600' : 'text-amber-600'} />
                    {builderTranslating ? 'Которулууда...' : '✨ 4 Тилге Авто-Которуу'}
                  </button>

                  <button
                    onClick={handleSaveBuilder}
                    disabled={builderSaving || builderLoading}
                    className="btn-pill-primary text-xs py-2.5 px-6 flex items-center gap-1.5 shadow-sm"
                  >
                    <Save size={13} className={builderSaving ? 'animate-spin' : ''} />
                    {builderSaving ? 'Сакталууда...' : 'Өзгөртүүлөрдү сактоо'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
