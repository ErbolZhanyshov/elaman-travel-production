import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL } from '../../config/api'
import {
  Star,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  MessageSquareHeart,
  Globe,
  CheckCircle,
  Sparkles,
} from 'lucide-react'

const API_URL = API_BASE_URL

const LANG_TABS = [
  { code: 'ky', label: 'Кыргызча', flag: '🇰🇬', badge: 'KG' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', badge: 'RU' },
  { code: 'en', label: 'English', flag: '🇬🇧', badge: 'EN' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', badge: 'TR' },
]

const emptyForm = {
  author_name: '',
  country: 'Кыргызстан',
  rating: 5,
  comment: '',
  avatar_url: '',
  tour_name: '',
  is_active: true,
}

const emptyTranslations = {
  ky: { author_name: '', country: 'Кыргызстан', tour_name: '', comment: '' },
  ru: { author_name: '', country: '', tour_name: '', comment: '' },
  en: { author_name: '', country: '', tour_name: '', comment: '' },
  tr: { author_name: '', country: '', tour_name: '', comment: '' },
}

export default function AdminReviewsPage() {
  const { t, adminLang } = useAdminLang()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [translations, setTranslations] = useState(emptyTranslations)
  const [activeLangTab, setActiveLangTab] = useState('ky')
  const navigate = useNavigate()

  const loadReviews = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/reviews/all`, {
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error('Сын-пикирлер жүктөлбөдү.')
      const data = await response.json()
      setReviews(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Бекенд байланышы орнотулбады.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  function openNewForm() {
    setEditingId(null)
    setForm(emptyForm)
    setTranslations(JSON.parse(JSON.stringify(emptyTranslations)))
    setActiveLangTab('ky')
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function openEditForm(review) {
    setEditingId(review.id)
    const rawTrans = review.translations && typeof review.translations === 'object' ? review.translations : {}
    const initialTrans = {
      ky: {
        author_name: rawTrans.ky?.author_name || review.author_name || '',
        country: rawTrans.ky?.country || review.country || 'Кыргызстан',
        tour_name: rawTrans.ky?.tour_name || review.tour_name || '',
        comment: rawTrans.ky?.comment || review.comment || '',
      },
      ru: {
        author_name: rawTrans.ru?.author_name || '',
        country: rawTrans.ru?.country || '',
        tour_name: rawTrans.ru?.tour_name || '',
        comment: rawTrans.ru?.comment || '',
      },
      en: {
        author_name: rawTrans.en?.author_name || '',
        country: rawTrans.en?.country || '',
        tour_name: rawTrans.en?.tour_name || '',
        comment: rawTrans.en?.comment || '',
      },
      tr: {
        author_name: rawTrans.tr?.author_name || '',
        country: rawTrans.tr?.country || '',
        tour_name: rawTrans.tr?.tour_name || '',
        comment: rawTrans.tr?.comment || '',
      },
    }
    setTranslations(initialTrans)
    setForm({
      author_name: review.author_name || '',
      country: review.country || 'Кыргызстан',
      rating: review.rating || 5,
      comment: review.comment || '',
      avatar_url: review.avatar_url || '',
      tour_name: review.tour_name || '',
      is_active: Boolean(review.is_active),
    })
    setActiveLangTab('ky')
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
    // Also sync to root form if editing default/ky tab or empty
    if (activeLangTab === 'ky' || !form[field]) {
      setForm((prev) => ({ ...prev, [field]: value }))
    }
  }

  async function handleAutoTranslate() {
    const cur = translations[activeLangTab] || {}
    const authorName = (cur.author_name || form.author_name || '').trim()
    const country = (cur.country || form.country || '').trim()
    const tourName = (cur.tour_name || form.tour_name || '').trim()
    const comment = (cur.comment || form.comment || '').trim()

    if (!comment) {
      setError(
        adminLang === 'ru'
          ? 'Для перевода сначала введите текст отзыва.'
          : 'Которуу үчүн адегенде сын-пикирдин текстин жазыңыз.'
      )
      return
    }

    setTranslating(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/reviews/auto-translate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author_name: authorName,
          country: country,
          tour_name: tourName,
          comment: comment,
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
            ? '✨ Отзыв успешно переведен на 4 языка (KG, RU, EN, TR)!'
            : '✨ Сын-пикир бардык 4 тилге (KG, RU, EN, TR) авто-которулду!'
        )
      }
    } catch (err) {
      setError(err.message || 'Авто-которуу катасы.')
    } finally {
      setTranslating(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    try {
      const url = editingId
        ? `${API_URL}/reviews/${editingId}`
        : `${API_URL}/reviews/`
      const method = editingId ? 'PUT' : 'POST'

      const effectiveAuthor = translations.ky?.author_name?.trim() || translations[activeLangTab]?.author_name?.trim() || form.author_name.trim()
      const effectiveCountry = translations.ky?.country?.trim() || translations[activeLangTab]?.country?.trim() || form.country.trim()
      const effectiveTour = translations.ky?.tour_name?.trim() || translations[activeLangTab]?.tour_name?.trim() || form.tour_name.trim()
      const effectiveComment = translations.ky?.comment?.trim() || translations[activeLangTab]?.comment?.trim() || form.comment.trim()

      const payload = {
        ...form,
        author_name: effectiveAuthor,
        country: effectiveCountry,
        tour_name: effectiveTour,
        comment: effectiveComment,
        translations: translations,
      }

      const response = await fetch(url, {
        method,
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
        throw new Error(data.detail || 'Сын-пикир сакталбады.')
      }

      setNotice(editingId ? 'Сын-пикир жана котормолор жаңыртылды.' : 'Жаңы сын-пикир 4 тилде ийгиликтүү сакталды.')
      setFormOpen(false)
      await loadReviews()
    } catch (err) {
      setError(err.message || 'Сактоо ишке ашкан жок.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(reviewId) {
    if (!window.confirm('Бул сын-пикирди өчүрүүнү каалайсызбы?')) return
    try {
      const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error('Өчүрүү аткарылбады.')
      setNotice('Сын-пикир өчүрүлдү.')
      await loadReviews()
    } catch (err) {
      setError(err.message || 'Өчүрүү катасы.')
    }
  }

  const inputClass =
    'w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition'

  const curTab = translations[activeLangTab] || {}

  return (
    <div className="space-y-6 font-sans-brand min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm min-w-0">
        <div className="min-w-0">
          <span className="tag-pill-light mb-2">
            <MessageSquareHeart size={12} className="text-gray-700" />
            {t('reviews_badge', 'Кардарлардын сын-пикирлери')}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('reviews_title', 'Сын-пикирлерди башкаруу')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {t('reviews_sub', 'Сайттагы саякатчылардын пикирлерин 4 тилге (KG, RU, EN, TR) которуу жана башкаруу')}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={loadReviews}
            disabled={loading}
            className="flex-1 sm:flex-initial justify-center btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {t('btn_refresh', 'Жаңылоо')}
          </button>

          <button onClick={openNewForm} className="flex-1 sm:flex-initial justify-center btn-pill-dark text-xs py-2.5 px-4 sm:px-5 whitespace-nowrap">
            <Plus size={15} />
            {t('reviews_add_btn', 'Жаңы сын-пикир кошуу')}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {/* Add / Edit Form Modal/Drawer */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="rounded-2xl sm:rounded-3xl border border-gray-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h3 className="text-base font-bold font-heading text-gray-900">
                {editingId ? (adminLang === 'ru' ? 'Редактировать отзыв' : adminLang === 'tr' ? 'Yorumu Düzenle' : 'Сын-пикирди оңдоо') : t('reviews_add_btn', 'Жаңы сын-пикир кошуу')}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {adminLang === 'ru' ? 'Заполните на любом одном языке и нажмите кнопку «✨ 4 Тилге Авто-Которуу»' : 'Каалаган 1 тилде толтуруп, «✨ 4 Тилге Авто-Которуу» баскычын басыңыз'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1 rounded-full text-gray-400 hover:text-black hover:bg-gray-100"
            >
              <X size={18} />
            </button>
          </div>

          {/* 4-Language Selector & Auto-Translate Action */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {LANG_TABS.map((tab) => {
                  const hasContent = Boolean(translations[tab.code]?.comment?.trim())
                  const isSelected = activeLangTab === tab.code
                  return (
                    <button
                      key={tab.code}
                      type="button"
                      onClick={() => setActiveLangTab(tab.code)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-[#111827] text-white shadow-xs'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      <span>{tab.flag}</span>
                      <span>{tab.label}</span>
                      {hasContent && <CheckCircle size={13} className={isSelected ? 'text-emerald-400' : 'text-emerald-600'} />}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={handleAutoTranslate}
                disabled={translating}
                className="btn-pill-dark bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs py-2 px-4 shadow-sm inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <Sparkles size={14} className={translating ? 'animate-spin' : ''} />
                {translating ? 'Которулууда...' : '✨ 4 Тилге Авто-Которуу'}
              </button>
            </div>

            <p className="text-[11px] text-gray-500">
              Тандалган тил: <strong>{LANG_TABS.find((t) => t.code === activeLangTab)?.label} ({activeLangTab.toUpperCase()})</strong>. Текстти каалаган тилде текшерип же оңдой аласыз.
            </p>
          </div>

          {/* Language Specific Inputs */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Кардардын аты-жөнү ({activeLangTab.toUpperCase()}) *
              </span>
              <input
                required
                value={curTab.author_name ?? form.author_name}
                onChange={(e) => handleTranslationFieldChange('author_name', e.target.value)}
                placeholder="Мисалы: John Smith / Джон Смит"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Мамлекети / Шаары ({activeLangTab.toUpperCase()}) *
              </span>
              <input
                required
                value={curTab.country ?? form.country}
                onChange={(e) => handleTranslationFieldChange('country', e.target.value)}
                placeholder="Мисалы: United Kingdom, USA, Бишкек"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">Рейтинг (1 - 5 жылдыз)</span>
              <select
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className={inputClass}
              >
                <option value={5}>★★★★★ (5 жылдыз - Мыкты)</option>
                <option value={4}>★★★★☆ (4 жылдыз - Жакшы)</option>
                <option value={3}>★★★☆☆ (3 жылдыз - Орто)</option>
                <option value={2}>★★☆☆☆ (2 жылдыз)</option>
                <option value={1}>★☆☆☆☆ (1 жылдыз)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Катышкан турдун аталышы ({activeLangTab.toUpperCase()})
              </span>
              <input
                value={curTab.tour_name ?? form.tour_name}
                onChange={(e) => handleTranslationFieldChange('tour_name', e.target.value)}
                placeholder="Мисалы: Issyk-Kul & Song-Kul Nomad Odyssey"
                className={inputClass}
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">Сүрөт шилтемеси (Avatar URL)</span>
              {form.avatar_url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, avatar_url: '' })}
                  className="text-[11px] font-semibold text-red-500 hover:text-red-700"
                >
                  Өчүрүү
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              {form.avatar_url ? (
                <img
                  src={form.avatar_url}
                  alt="Avatar preview"
                  className="w-11 h-11 rounded-full object-cover border border-gray-200 bg-gray-100 shrink-0"
                  onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                  onLoad={(e) => { e.currentTarget.style.opacity = '1' }}
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 text-xs font-bold shrink-0">
                  ?
                </div>
              )}
              <input
                type="url"
                value={form.avatar_url}
                onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className={inputClass}
              />
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Сын-пикирдин тексти ({activeLangTab.toUpperCase()}) *
            </span>
            <textarea
              required
              rows={4}
              value={curTab.comment ?? form.comment}
              onChange={(e) => handleTranslationFieldChange('comment', e.target.value)}
              placeholder="Саякатчынын пикири..."
              className={inputClass}
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="rounded"
            />
            Сайтта жарыялансын (Активдүү)
          </label>

          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="btn-pill-dark text-xs py-2.5 px-6 disabled:opacity-60"
            >
              {saving ? 'Сакталууда...' : editingId ? 'Өзгөртүүнү сактоо' : 'Сын-пикирди кошуу'}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="btn-pill-outline text-xs py-2.5 px-5"
            >
              Жокко чыгаруу
            </button>
          </div>
        </form>
      )}

      {/* Reviews Cards List */}
      <section className="rounded-2xl sm:rounded-3xl border border-gray-200 bg-white p-4 sm:p-8 shadow-sm min-w-0">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
          <h3 className="text-base font-bold font-heading text-gray-900">
            {t('reviews_title', 'Бардык сын-пикирлер')} ({reviews.length})
          </h3>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-gray-400">{t('dash_loading', 'Жүктөлүүдө...')}</p>
        ) : reviews.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <MessageSquareHeart size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="font-bold text-gray-800">
              {adminLang === 'ru' ? 'Пока нет отзывов.' : adminLang === 'tr' ? 'Henüz yorum eklenmedi.' : 'Азырынча сын-пикир кошула элек.'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {adminLang === 'ru' ? 'Вы можете начать, нажав кнопку «Добавить отзыв».' : adminLang === 'tr' ? '«Yeni Yorum Ekle» butonuna basarak başlayabilirsiniz.' : '«Жаңы сын-пикир кошуу» баскычын басып баштасаңыз болот.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            {reviews.map((r) => {
              const tr = r.translations && typeof r.translations === 'object' ? r.translations : {}
              const hasEn = Boolean(tr.en?.comment)
              const hasRu = Boolean(tr.ru?.comment)
              const hasTr = Boolean(tr.tr?.comment)
              const hasKy = Boolean(tr.ky?.comment) || Boolean(r.comment)

              return (
                <div
                  key={r.id}
                  className="rounded-2xl border border-gray-200 p-4 sm:p-5 bg-white shadow-xs hover:border-gray-300 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={r.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                          alt={r.author_name}
                          className="w-11 h-11 rounded-full object-cover border border-gray-100 shrink-0"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-gray-900 text-sm truncate">{r.author_name}</h4>
                          <span className="flex items-center gap-1 text-[11px] text-gray-500 truncate">
                            <Globe size={11} className="shrink-0" /> {r.country}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-amber-400 shrink-0">
                        {Array.from({ length: r.rating || 5 }).map((_, i) => (
                          <Star key={i} size={14} fill="currentColor" />
                        ))}
                      </div>
                    </div>

                    {r.tour_name && (
                      <div className="mb-2">
                        <span className="tag-pill-light text-[10px] break-words">
                          {r.tour_name}
                        </span>
                      </div>
                    )}

                    <p className="text-xs text-gray-600 leading-relaxed italic break-words">
                      "{r.comment}"
                    </p>

                    {/* Language badges */}
                    <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-gray-100">
                      <span className="text-[10px] font-bold text-gray-400">Тилдер:</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${hasKy ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-400'}`}>KG</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${hasRu ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-400'}`}>RU</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${hasEn ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-400'}`}>EN</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${hasTr ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-400'}`}>TR</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        r.is_active ? 'text-emerald-600' : 'text-gray-400'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${r.is_active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                      {r.is_active ? (adminLang === 'ru' ? 'Активен на сайте' : adminLang === 'tr' ? 'Sitede aktif' : 'Сайтта активдүү') : (adminLang === 'ru' ? 'Отключен' : adminLang === 'tr' ? 'Kapalı' : 'Өчүк')}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditForm(r)}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-black hover:bg-gray-100 transition"
                        title={t('btn_edit', 'Оңдоо')}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                        title={t('btn_delete', 'Өчүрүү')}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
