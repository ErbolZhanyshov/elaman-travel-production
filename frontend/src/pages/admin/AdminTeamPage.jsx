import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL } from '../../config/api'
import { ArrowLeft, Plus, Pencil, Trash2, RefreshCw, Users, X, Award, Globe, Check, Sparkles, SlidersHorizontal, Upload, Camera, CheckCircle, Link2 } from 'lucide-react'

const API_URL = API_BASE_URL

const AVAILABLE_LANGUAGES = [
  { code: 'KG', label: 'Кыргызча', flag: '🇰🇬' },
  { code: 'RU', label: 'Русский', flag: '🇷🇺' },
  { code: 'EN', label: 'English', flag: '🇬🇧' },
  { code: 'TR', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'DE', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'FR', label: 'Français', flag: '🇫🇷' },
  { code: 'ZH', label: '中文 (CN)', flag: '🇨🇳' },
  { code: 'AR', label: 'العربية (AR)', flag: '🇸🇦' },
  { code: 'ES', label: 'Español', flag: '🇪🇸' },
  { code: 'IT', label: 'Italiano', flag: '🇮🇹' },
  { code: 'KZ', label: 'Қазақша', flag: '🇰🇿' },
  { code: 'UZ', label: "O'zbek", flag: '🇺🇿' },
]

const EXP_PRESETS = [
  { label: '1 жыл', years: 1, fmt: 'kg' },
  { label: '3+ жыл', years: 3, fmt: 'kg_exp' },
  { label: '5+ жыл', years: 5, fmt: 'kg_exp' },
  { label: '7+ жыл', years: 7, fmt: 'kg_exp' },
  { label: '10+ жыл', years: 10, fmt: 'kg_exp' },
  { label: '10 years', years: 10, fmt: 'years' },
  { label: '10 лет', years: 10, fmt: 'let_simple' },
  { label: '10+ Years experience', years: 10, fmt: 'years_exp' },
  { label: '15+ жыл', years: 15, fmt: 'kg_exp' },
]

const LANG_TABS = [
  { code: 'ky', label: 'Кыргызча', flag: '🇰🇬', badge: 'KG' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', badge: 'RU' },
  { code: 'en', label: 'English', flag: '🇬🇧', badge: 'EN' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', badge: 'TR' },
]

const emptyForm = {
  name: '',
  role: '',
  bio: '',
  image_url: '',
  experience: '10 years',
  languages: 'KG RU EN TR',
  sort_order: 0,
  is_active: true,
}

const emptyTranslations = {
  ky: { name: '', role: '', bio: '', experience: '' },
  ru: { name: '', role: '', bio: '', experience: '' },
  en: { name: '', role: '', bio: '', experience: '' },
  tr: { name: '', role: '', bio: '', experience: '' },
}

function formatExperienceString(num, fmt) {
  const n = Math.max(1, parseInt(num, 10) || 1)
  switch (fmt) {
    case 'years':
      return `${n} years`
    case 'years_exp':
      return `${n}+ Years experience`
    case 'kg_exp':
      return `${n}+ Жыл тажрыйба`
    case 'kg':
      return `${n} жыл`
    case 'let':
      return `${n} лет опыта`
    case 'let_simple':
      return `${n} лет`
    default:
      return `${n} years`
  }
}

export default function AdminTeamPage() {
  const navigate = useNavigate()
  const { t, adminLang } = useAdminLang()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [translations, setTranslations] = useState(emptyTranslations)
  const [activeLangTab, setActiveLangTab] = useState('ky')
  const [imageTab, setImageTab] = useState('file')

  // Interactive Experience State
  const [expYears, setExpYears] = useState(10)
  const [expFormat, setExpFormat] = useState('years')
  const [showCustomExp, setShowCustomExp] = useState(false)

  // Interactive Languages State
  const [selectedLangs, setSelectedLangs] = useState(['KG', 'RU', 'EN', 'TR'])
  const [langDelimiter, setLangDelimiter] = useState(' ') // ' ' or ' · ' or ', '
  const [showCustomLang, setShowCustomLang] = useState(false)

  const loadMembers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/team-members/admin/all`, {
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error('Команда мүчөлөрү жүктөлбөй калды.')
      const data = await response.json()
      setMembers(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message || 'Сервер менен байланыш түзүлбөдү.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadMembers()
  }, [loadMembers])

  function openNew() {
    setEditingId(null)
    const initialExp = '10 years'
    const initialLangs = 'KG RU EN TR'
    setForm({
      ...emptyForm,
      experience: initialExp,
      languages: initialLangs,
    })
    setTranslations(JSON.parse(JSON.stringify(emptyTranslations)))
    setActiveLangTab('ky')
    setExpYears(10)
    setExpFormat('years')
    setSelectedLangs(['KG', 'RU', 'EN', 'TR'])
    setLangDelimiter(' ')
    setShowCustomExp(false)
    setShowCustomLang(false)
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function openEdit(member) {
    setEditingId(member.id)
    const rawExp = member.experience || ''
    const rawLangs = member.languages || ''

    let rawTrans = {}
    try {
      rawTrans = typeof member.translations === 'string' ? JSON.parse(member.translations || '{}') : (member.translations || {})
    } catch {
      rawTrans = {}
    }
    const initialTrans = {
      ky: {
        name: rawTrans.ky?.name || member.name || '',
        role: rawTrans.ky?.role || member.role || '',
        bio: rawTrans.ky?.bio || member.bio || '',
        experience: rawTrans.ky?.experience || member.experience || '',
      },
      ru: {
        name: rawTrans.ru?.name || '',
        role: rawTrans.ru?.role || '',
        bio: rawTrans.ru?.bio || '',
        experience: rawTrans.ru?.experience || '',
      },
      en: {
        name: rawTrans.en?.name || '',
        role: rawTrans.en?.role || '',
        bio: rawTrans.en?.bio || '',
        experience: rawTrans.en?.experience || '',
      },
      tr: {
        name: rawTrans.tr?.name || '',
        role: rawTrans.tr?.role || '',
        bio: rawTrans.tr?.bio || '',
        experience: rawTrans.tr?.experience || '',
      },
    }
    setTranslations(initialTrans)
    setActiveLangTab('ky')

    // Parse experience number & format
    const matchNum = rawExp.match(/\d+/)
    const yearsNum = matchNum ? parseInt(matchNum[0], 10) : 10
    setExpYears(yearsNum)

    const lower = rawExp.toLowerCase()
    if (lower.includes('years experience')) setExpFormat('years_exp')
    else if (lower.includes('years')) setExpFormat('years')
    else if (lower.includes('жыл тажрыйба')) setExpFormat('kg_exp')
    else if (lower.includes('жыл')) setExpFormat('kg')
    else if (lower.includes('лет опыта')) setExpFormat('let')
    else if (lower.includes('лет')) setExpFormat('let_simple')
    else setExpFormat('years')

    // Parse languages
    const tokens = rawLangs.toUpperCase().split(/[^A-Z]+/).filter(Boolean)
    const validCodes = AVAILABLE_LANGUAGES.map(l => l.code)
    const matched = tokens.filter(t => validCodes.includes(t))
    setSelectedLangs(matched.length ? matched : (tokens.length ? tokens : ['KG', 'RU', 'EN']))

    if (rawLangs.includes('·')) setLangDelimiter(' · ')
    else if (rawLangs.includes(',')) setLangDelimiter(', ')
    else setLangDelimiter(' ')

    setShowCustomExp(false)
    setShowCustomLang(false)

    setForm({
      name: member.name || '',
      role: member.role || '',
      bio: member.bio || '',
      image_url: member.image_url || '',
      experience: rawExp,
      languages: rawLangs,
      sort_order: member.sort_order ?? 0,
      is_active: Boolean(member.is_active),
    })
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function handleTranslationFieldChange(field, value) {
    setTranslations((prev) => ({
      ...prev,
      [activeLangTab]: {
        ...(prev[activeLangTab] || {}),
        [field]: value,
      },
    }))
    if (activeLangTab === 'ky' || !form[field]) {
      setForm((prev) => ({ ...prev, [field]: value }))
    }
  }

  async function handleAutoTranslate() {
    const cur = translations[activeLangTab] || {}
    const nameVal = (cur.name || form.name || '').trim()
    const roleVal = (cur.role || form.role || '').trim()
    const bioVal = (cur.bio || form.bio || '').trim()
    const expVal = (cur.experience || form.experience || '').trim()

    if (!nameVal && !roleVal && !bioVal) {
      setError(
        adminLang === 'ru'
          ? 'Для перевода заполните имя или должность члена команды.'
          : 'Которуу үчүн команда мүчөсүнүн атын же кызматын жазыңыз.'
      )
      return
    }

    setTranslating(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/team-members/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameVal,
          role: roleVal,
          bio: bioVal,
          experience: expVal,
          source_lang: activeLangTab,
        }),
      })

      if (!res.ok) throw new Error('Авто-которуу кызматы жооп берген жок.')
      const data = await res.json()
      if (data?.translations) {
        setTranslations((prev) => ({
          ...prev,
          ...data.translations,
        }))
        setNotice(
          adminLang === 'ru'
            ? '✨ Данные члена команды переведены на 4 языка (KG, RU, EN, TR)!'
            : '✨ Команда мүчөсү бардык 4 тилге (KG, RU, EN, TR) авто-которулду!'
        )
      }
    } catch (err) {
      setError(err.message || 'Авто-которуу катасы.')
    } finally {
      setTranslating(false)
    }
  }

  function change(event) {
    const { name, value, type, checked } = event.target
    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox'
        ? checked
        : name === 'sort_order'
          ? Number(value)
          : value,
    }))
  }

  // Experience handlers
  function handleExpChange(newYears, newFmt) {
    const yrs = newYears !== undefined ? Math.max(1, parseInt(newYears, 10) || 1) : expYears
    const fmt = newFmt !== undefined ? newFmt : expFormat
    setExpYears(yrs)
    setExpFormat(fmt)
    const formatted = formatExperienceString(yrs, fmt)
    setForm((prev) => ({ ...prev, experience: formatted }))
    setTranslations((prev) => ({
      ...prev,
      [activeLangTab]: {
        ...(prev[activeLangTab] || {}),
        experience: formatted,
      },
    }))
  }

  // Language handlers
  function toggleLanguage(code) {
    let next
    if (selectedLangs.includes(code)) {
      next = selectedLangs.filter((c) => c !== code)
    } else {
      next = [...selectedLangs, code]
    }
    setSelectedLangs(next)
    const formatted = next.join(langDelimiter)
    setForm((prev) => ({ ...prev, languages: formatted }))
  }

  function handleDelimiterChange(newDelim) {
    setLangDelimiter(newDelim)
    const formatted = selectedLangs.join(newDelim)
    setForm((prev) => ({ ...prev, languages: formatted }))
  }

  function applyQuickLangs(codes) {
    setSelectedLangs(codes)
    const formatted = codes.join(langDelimiter)
    setForm((prev) => ({ ...prev, languages: formatted }))
  }

  async function uploadImage(event) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setError('')
    setNotice('')

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('JPEG, PNG же WebP форматындагы сүрөттү гана тандай аласыз.')
      input.value = ''
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Сүрөттүн көлөмү 10 MB\'тан ашпашы керек.')
      input.value = ''
      return
    }

    setUploadingImage(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await fetch(`${API_URL}/media/team-members/images`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || 'Сүрөт жүктөө ишке ашкан жок.')
      }

      const data = await response.json()
      if (!data.key) throw new Error('Серверден сүрөт ачкычы кайтарылган жок.')
      setForm((previous) => ({
        ...previous,
        image_url: `${API_URL}/media/images/${data.key}`,
      }))
      setNotice('Сүрөт ийгиликтүү жүктөлдү! Мүчөнү сактоо үчүн төмөнкү "Сактоо" баскычын басыңыз.')
    } catch (e) {
      setError(e.message || 'Сүрөт жүктөө ишке ашкан жок.')
    } finally {
      setUploadingImage(false)
      input.value = ''
    }
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const payload = {
        ...form,
        name: (translations[activeLangTab]?.name || translations.ky?.name || form.name || '').trim(),
        role: (translations[activeLangTab]?.role || translations.ky?.role || form.role || '').trim(),
        bio: (translations[activeLangTab]?.bio || translations.ky?.bio || form.bio || '').trim(),
        experience: (translations[activeLangTab]?.experience || form.experience || '').trim(),
        translations: JSON.stringify(translations),
      }
      const response = await fetch(`${API_URL}/team-members/${editingId ? editingId : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || 'Сактоо ишке ашкан жок.')
      }
      setNotice(editingId ? 'Команда мүчөсү жаңыртылды.' : 'Жаңы команда мүчөсү кошулду.')
      setFormOpen(false)
      loadMembers()
    } catch (e) {
      setError(e.message || 'Сактоо ишке ашкан жок.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(member) {
    if (!window.confirm(`«${member.name}» мүчөсүн өчүрүүнү каалайсызбы?`)) return
    setError('')
    setNotice('')
    try {
      const response = await fetch(`${API_URL}/team-members/${member.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || 'Өчүрүү ишке ашкан жок.')
      }
      setNotice(`«${member.name}» өчүрүлдү.`)
      loadMembers()
    } catch (e) {
      setError(e.message || 'Өчүрүү ишке ашкан жок.')
    }
  }

  const inputClass = 'mt-1.5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 transition'

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm min-w-0">
        <div className="min-w-0">
          <span className="tag-pill-light mb-2">
            <Users size={12} className="text-gray-700" />
            {t('team_badge', 'Команда бөлүмү')}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('team_title', 'Гиддер жана Команда мүчөлөрү')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {t('team_sub', 'Сайттагы команда мүчөлөрүн, гиддердин профилдерин жана тажрыйбасын башкаруу')}
          </p>
        </div>

        <button onClick={openNew} className="btn-pill-dark w-full sm:w-auto justify-center whitespace-nowrap">
          <Plus size={16} /> {t('team_add_btn', 'Команда мүчөсүн кошуу')}
        </button>
      </div>

      <div>
        {error && <p role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">{error}</p>}
        {notice && <p className="mb-4 rounded-2xl border border-green-200 bg-green-50 p-3.5 text-xs font-medium text-green-700">{notice}</p>}

        {formOpen && (
          <form onSubmit={save} className="mb-8 rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-8 shadow-xl">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold font-heading text-slate-900">
                {editingId ? (adminLang === 'ru' ? 'Редактировать члена команды' : adminLang === 'tr' ? 'Ekip Üyesini Düzenle' : 'Команда мүчөсүн оңдоо') : (adminLang === 'ru' ? 'Новый член команды' : adminLang === 'tr' ? 'Yeni Ekip Üyesi' : 'Жаңы команда мүчөсү')}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-full p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100" aria-label="Жабуу"><X size={18} /></button>
            </div>

            {/* Language Tabs & Auto-translate Action */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {LANG_TABS.map((tab) => {
                    const trObj = translations[tab.code] || {}
                    const isComplete = Boolean((trObj.name || form.name) && (trObj.role || form.role))
                    const isActive = activeLangTab === tab.code
                    return (
                      <button
                        key={tab.code}
                        type="button"
                        onClick={() => setActiveLangTab(tab.code)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                          isActive
                            ? 'bg-black text-white border-black shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span>{tab.flag}</span>
                        <span>{tab.label}</span>
                        {isComplete && (
                          <span className={`text-[10px] font-bold ${isActive ? 'text-emerald-300' : 'text-emerald-600'}`}>✓</span>
                        )}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleAutoTranslate}
                  disabled={translating}
                  className="btn-pill-dark text-xs py-2 px-4 shadow-sm inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                  title="Башка тилдерге автоматтык түрүндө которуу"
                >
                  <Sparkles size={13} className={translating ? 'animate-spin' : 'text-amber-300'} />
                  {translating ? (adminLang === 'ru' ? 'Перевод...' : 'Которулууда...') : '✨ 4 Тилге Авто-Которуу'}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                {adminLang === 'ru'
                  ? 'Заполните данные на одном языке и нажмите «✨ 4 Тилге Авто-Которуу» для перевода на все 4 языка.'
                  : 'Маалыматты 1 тилде жазып, «✨ 4 Тилге Авто-Которуу» баскычын басыңыз. Система калган 3 тилге автоматтык түрдө которуп берет.'}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                {adminLang === 'ru' ? 'Имя и фамилия' : 'Аты-жөнү'} ({LANG_TABS.find(t => t.code === activeLangTab)?.badge}) *
                <input
                  required={activeLangTab === 'ky'}
                  name="name"
                  value={translations[activeLangTab]?.name ?? ''}
                  onChange={(e) => handleTranslationFieldChange('name', e.target.value)}
                  className={inputClass}
                  placeholder="Эламан Бектуров"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                {adminLang === 'ru' ? 'Должность / Роль' : 'Кызматы / Кесиби'} ({LANG_TABS.find(t => t.code === activeLangTab)?.badge}) *
                <input
                  required={activeLangTab === 'ky'}
                  name="role"
                  value={translations[activeLangTab]?.role ?? ''}
                  onChange={(e) => handleTranslationFieldChange('role', e.target.value)}
                  className={inputClass}
                  placeholder="Founder & Lead Guide"
                />
              </label>

              {/* Photo Upload Dropzone */}
              <div className="space-y-2 md:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Camera size={14} className="text-slate-500" />
                    Кызматкердин сүрөтү (Avatar)
                  </span>
                  {form.image_url && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                      className="text-[11px] font-semibold text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      Өчүрүү
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-lg w-fit">
                  <button
                    type="button"
                    onClick={() => setImageTab('file')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                      imageTab === 'file'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Upload size={12} />
                    Файл жүктөө
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageTab('url')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                      imageTab === 'url'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Link2 size={12} />
                    URL шилтеме
                  </button>
                </div>

                {imageTab === 'file' ? (
                  <label className="cursor-pointer group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 text-center transition-all hover:border-black hover:bg-slate-50 shadow-2xs">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={uploadImage}
                      disabled={uploadingImage}
                      className="hidden"
                    />

                    {form.image_url ? (
                      <div className="w-full flex flex-col sm:flex-row items-center gap-4">
                        <div className="relative group/img overflow-hidden rounded-2xl border border-slate-200 w-28 h-28 flex-shrink-0 bg-slate-100 shadow-xs">
                          <img
                            src={form.image_url}
                            alt="Тандалган сүрөт"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                            <Upload size={14} /> Алмаштыруу
                          </div>
                        </div>
                        <div className="text-left flex-1 space-y-1">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle size={11} /> Сүрөт жүктөлдү
                          </span>
                          <p className="text-xs font-bold text-slate-800">
                            {uploadingImage ? 'Жаңы сүрөт жүктөлүүдө...' : 'Башка сүрөт коюу үчүн ушул жерди басыңыз'}
                          </p>
                          <p className="text-[11px] text-slate-400">JPEG, PNG же WebP · Компьютерден тандоо</p>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline">
                            <Upload size={11} /> Сүрөт файл тандоо (Басыңыз)
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-2 flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition-all shadow-xs">
                          <Upload size={20} className={uploadingImage ? 'animate-bounce' : ''} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-black">
                            {uploadingImage ? 'Сүрөт жүктөлүүдө, күтө туруңуз...' : 'Кызматкердин сүрөтүн жүктөө үчүн бул жерди басыңыз'}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Файлды сүйрөп келиңиз же басып компьютерден тандаңыз (10 MB чейин)
                          </p>
                        </div>
                        <span className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 group-hover:bg-black group-hover:text-white text-xs font-bold text-slate-700 transition">
                          <Upload size={13} /> 📁 Компьютерден сүрөт тандоо
                        </span>
                      </div>
                    )}
                  </label>
                ) : (
                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                    <input
                      type="url"
                      value={form.image_url || ''}
                      onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                      placeholder="https://... сүрөт URL шилтемесин коюңуз"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-black focus:bg-white font-mono text-slate-800 transition"
                    />
                    {form.image_url ? (
                      <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                        <div className="relative overflow-hidden rounded-2xl border border-slate-200 w-28 h-28 flex-shrink-0 bg-slate-100 shadow-xs">
                          <img
                            src={form.image_url}
                            alt="Аватар алдын ала көрүнүшү"
                            className="w-full h-full object-cover"
                            onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                            onLoad={(e) => { e.currentTarget.style.opacity = '1' }}
                          />
                        </div>
                        <div className="text-left flex-1 space-y-1">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle size={11} /> URL боюнча сүрөт коюлду
                          </span>
                          <p className="text-xs text-slate-500 font-mono break-all line-clamp-2">
                            {form.image_url}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">
                        Интернеттеги сүрөттүн толук шилтемесин (https://...) жогорудагы талаага коюңуз.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* ══════════════════════════════════════════════════════
                  INTERACTIVE EXPERIENCE (ТАЖРЫЙБА ЖЫЛЫ ТАНДОО)
              ══════════════════════════════════════════════════════ */}
              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-3 md:col-span-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-950">
                    <Award size={15} className="text-amber-600" />
                    <span>Тажрыйба бейджи (Experience)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCustomExp(!showCustomExp)}
                    className="text-[11px] font-bold text-amber-700 hover:underline flex items-center gap-1"
                  >
                    <SlidersHorizontal size={11} />
                    {showCustomExp ? 'Тандоого кайтуу' : 'Колго жазуу'}
                  </button>
                </div>

                {!showCustomExp ? (
                  <div className="space-y-3">
                    {/* Stepper + Number input */}
                    <div>
                      <span className="block text-[11px] font-medium text-slate-600 mb-1">
                        Жыл саны (Тажрыйбасы):
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExpChange(Math.max(1, expYears - 1))}
                          className="h-10 w-10 rounded-xl bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-center transition text-base"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="60"
                          value={expYears}
                          onChange={(e) => handleExpChange(e.target.value)}
                          className="h-10 w-20 text-center font-bold text-base rounded-xl border border-slate-300 bg-white text-slate-900 outline-none focus:border-amber-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleExpChange(expYears + 1)}
                          className="h-10 w-10 rounded-xl bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-center transition text-base"
                        >
                          +
                        </button>

                        {/* Format selector */}
                        <select
                          value={expFormat}
                          onChange={(e) => handleExpChange(expYears, e.target.value)}
                          className="h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 outline-none focus:border-amber-600"
                        >
                          <option value="years">10 years</option>
                          <option value="years_exp">10+ Years experience</option>
                          <option value="kg_exp">10+ Жыл тажрыйба</option>
                          <option value="kg">10 жыл</option>
                          <option value="let_simple">10 лет</option>
                          <option value="let">10 лет опыта</option>
                        </select>
                      </div>
                    </div>

                    {/* Quick Presets */}
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500 mb-1.5">
                        Тез тандоо (Пресеттер):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {EXP_PRESETS.map((p) => {
                          const isCur = form.experience === formatExperienceString(p.years, p.fmt)
                          return (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => handleExpChange(p.years, p.fmt)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                                isCur
                                  ? 'bg-amber-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {p.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Текстти колго эркин жазуу:
                    </label>
                    <input
                      name="experience"
                      value={form.experience}
                      onChange={change}
                      className={inputClass}
                      placeholder="10 years же 10+ Жыл тажрыйба"
                    />
                  </div>
                )}

                {/* Live Badge Preview */}
                <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">Сайттагы көрүнүшү:</span>
                  <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold shadow-2xs">
                    🎖️ {form.experience || 'Тандала элек'}
                  </span>
                </div>
              </div>

              {/* ══════════════════════════════════════════════════════
                  INTERACTIVE LANGUAGES (ТИЛДЕРДИ ЧЫКЫЛДАТЫП ТАНДОО)
              ══════════════════════════════════════════════════════ */}
              <div className="rounded-2xl border border-sky-200/80 bg-sky-50/40 p-4 space-y-3 md:col-span-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-950">
                    <Globe size={15} className="text-sky-600" />
                    <span>Билген тилдери (Languages)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCustomLang(!showCustomLang)}
                    className="text-[11px] font-bold text-sky-700 hover:underline flex items-center gap-1"
                  >
                    <SlidersHorizontal size={11} />
                    {showCustomLang ? 'Тандоого кайтуу' : 'Колго жазуу'}
                  </button>
                </div>

                {!showCustomLang ? (
                  <div className="space-y-3">
                    {/* Language Interactive Badges */}
                    <div>
                      <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
                        Төмөнкү тилдерди чыкылдатып тандаңыз:
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                        {AVAILABLE_LANGUAGES.map((lang) => {
                          const active = selectedLangs.includes(lang.code)
                          return (
                            <button
                              key={lang.code}
                              type="button"
                              onClick={() => toggleLanguage(lang.code)}
                              className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-bold transition border ${
                                active
                                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              <span className="flex items-center gap-1">
                                <span>{lang.flag}</span>
                                <span>{lang.code}</span>
                              </span>
                              {active && <Check size={12} className="text-emerald-400 stroke-[3]" />}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Quick combinations & Delimiter */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => applyQuickLangs(['KG', 'RU', 'EN'])}
                          className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                          title="KG RU EN"
                        >
                          KG+RU+EN
                        </button>
                        <button
                          type="button"
                          onClick={() => applyQuickLangs(['KG', 'RU', 'EN', 'TR'])}
                          className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                          title="KG RU EN TR"
                        >
                          +TR
                        </button>
                        <button
                          type="button"
                          onClick={() => applyQuickLangs([])}
                          className="px-2 py-1 rounded-lg bg-white border border-rose-200 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                        >
                          Тазалоо
                        </button>
                      </div>

                      {/* Delimiter */}
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-slate-400">Бөлгүч:</span>
                        <button
                          type="button"
                          onClick={() => handleDelimiterChange(' ')}
                          className={`px-1.5 py-0.5 rounded font-bold ${langDelimiter === ' ' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border'}`}
                          title="Боштук менен бөлүү"
                        >
                          Боштук
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelimiterChange(' · ')}
                          className={`px-1.5 py-0.5 rounded font-bold ${langDelimiter === ' · ' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border'}`}
                          title="Чекит менен бөлүү"
                        >
                          ·
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelimiterChange(', ')}
                          className={`px-1.5 py-0.5 rounded font-bold ${langDelimiter === ', ' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border'}`}
                          title="Үтүр менен бөлүү"
                        >
                          ,
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Тилдерди колго эркин жазуу:
                    </label>
                    <input
                      name="languages"
                      value={form.languages}
                      onChange={change}
                      className={inputClass}
                      placeholder="KG RU EN TR"
                    />
                  </div>
                )}

                {/* Live Languages Preview */}
                <div className="pt-2 border-t border-sky-200/60 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">Сайттагы тизме:</span>
                  <span className="font-bold text-slate-900 bg-white px-3 py-1 rounded-full border border-sky-200 text-[11px]">
                    {form.languages || '(Тил тандала элек)'}
                  </span>
                </div>
              </div>

              {/* Bio & Sorting */}
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 md:col-span-2">
                {adminLang === 'ru' ? 'Краткая биография' : 'Кыскача маалымат (Био)'} ({LANG_TABS.find(t => t.code === activeLangTab)?.badge})
                <textarea
                  name="bio"
                  value={translations[activeLangTab]?.bio ?? ''}
                  onChange={(e) => handleTranslationFieldChange('bio', e.target.value)}
                  rows={3}
                  className={inputClass}
                  placeholder={adminLang === 'ru' ? 'Опыт гида, любимые маршруты...' : 'Гиддин тажрыйбасы жана турлары тууралуу...'}
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Орду (Иреттөө номери)
                <input type="number" name="sort_order" value={form.sort_order} onChange={change} className={inputClass} />
              </label>

              <label className="flex items-center gap-2 self-end pb-3 text-xs font-bold text-slate-700">
                <input type="checkbox" name="is_active" checked={form.is_active} onChange={change} className="h-4 w-4 rounded accent-amber-600" />
                Сайтта көрсөтүлсүн
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 pt-4 border-t border-slate-100">
              <button disabled={saving || uploadingImage} className="btn-pill-dark text-xs disabled:opacity-60">{saving ? t('btn_saving', 'Сакталууда...') : t('btn_save', 'Сактоо')}</button>
              <button type="button" onClick={() => setFormOpen(false)} className="px-6 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition">{t('btn_cancel', 'Жокко чыгаруу')}</button>
            </div>
          </form>
        )}

        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold font-heading text-slate-900">{t('team_title', 'Команда мүчөлөрү')} ({members.length})</h3>
          <button onClick={loadMembers} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"><RefreshCw size={13} /> {t('btn_refresh', 'Жаңылоо')}</button>
        </div>

        {loading ? (
          <p className="rounded-2xl sm:rounded-3xl bg-white p-8 text-center text-sm text-slate-500">{t('dash_loading', 'Жүктөлүүдө...')}</p>
        ) : members.length === 0 ? (
          <div className="rounded-2xl sm:rounded-3xl border border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center">
            <Users className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-bold text-slate-800">
              {adminLang === 'ru' ? 'Пока нет членов команды.' : adminLang === 'tr' ? 'Henüz ekip üyesi eklenmedi.' : 'Азырынча команда мүчөсү кошула элек.'}
            </p>
            <button onClick={openNew} className="mt-3 text-xs font-bold text-amber-700 underline">{t('team_add_btn', 'Биринчи мүчөнү кошуу')}</button>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <article key={member.id} className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                <div>
                  {member.image_url ? (
                    <img src={member.image_url} alt={member.name} className="h-52 w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  ) : (
                    <div className="flex h-36 items-center justify-center bg-slate-100 text-slate-400"><Users size={32} /></div>
                  )}
                  <div className="p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#df8a3c] truncate">{member.role}</p>
                        <h4 className="mt-1 text-base font-bold text-slate-900 truncate">{member.name}</h4>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${member.is_active ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>
                        {member.is_active ? (adminLang === 'ru' ? 'Активен' : adminLang === 'tr' ? 'Aktif' : 'Активдүү') : (adminLang === 'ru' ? 'Скрыт' : adminLang === 'tr' ? 'Gizli' : 'Жашыруун')}
                      </span>
                    </div>
                    {/* Multilingual Badges */}
                    <div className="mt-2.5 flex items-center gap-1">
                      {LANG_TABS.map((lt) => {
                        let mTrans = {}
                        try {
                          mTrans = typeof member.translations === 'string' ? JSON.parse(member.translations || '{}') : (member.translations || {})
                        } catch { mTrans = {} }
                        const hasTr = Boolean(mTrans[lt.code]?.name || (lt.code === 'ky' && member.name))
                        return (
                          <span
                            key={lt.code}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              hasTr
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-400 border border-slate-200'
                            }`}
                            title={`${lt.label}: ${hasTr ? 'Которулган' : 'Которула элек'}`}
                          >
                            {lt.badge}
                          </span>
                        )
                      })}
                    </div>

                    {member.experience && <p className="mt-2.5 text-xs font-semibold text-slate-500">🎖️ {member.experience}</p>}
                    {member.bio && <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">{member.bio}</p>}
                    {member.languages && <p className="mt-3 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">{adminLang === 'ru' ? 'Языки:' : adminLang === 'tr' ? 'Diller:' : 'Тилдер:'} <span className="font-bold text-slate-800">{member.languages}</span></p>}
                  </div>
                </div>
                <div className="p-4 sm:p-6 pt-0">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(member)} className="flex-1 justify-center inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-bold hover:bg-slate-50 transition"><Pencil size={13} /> {t('btn_edit', 'Оңдоо')}</button>
                    <button onClick={() => remove(member)} className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 transition"><Trash2 size={13} /> {t('btn_delete', 'Өчүрүү')}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
