
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL } from '../../config/api'
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Map,
  FileText,
  CalendarDays,
  Compass,
  Download,
  Flame,
  Tag,
  Percent,
  Check,
  Sparkles,
  Globe,
  Loader2,
  MapPin,
  ArrowRight,
} from 'lucide-react'
import { exportToursToExcel } from '../../utils/excelExport'
import {
  LANG_TABS,
  autoTranslateBatch,
  autoTranslateToFourLangs,
  loadCustomTranslationsMap,
  saveCustomTranslationsMap,
} from '../../utils/i18nAutoTranslate'

const API_URL = API_BASE_URL

const emptyForm = {
  title: '',
  slug: '',
  description: '',
  duration_days: '1',
  price: '',
  currency: 'USD',
  category: 'Group Tour',
  country: 'Kyrgyzstan',
  is_active: true,
  is_discounted: false,
  discount_percent: '20',
}

export default function AdminToursPage({ defaultViewMode }) {
  const navigate = useNavigate()
  const { t, adminLang } = useAdminLang()
  const [searchParams] = useSearchParams()

  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [departures, setDepartures] = useState([])
  const [loadingDepartures, setLoadingDepartures] = useState(false)

  // Tabs: 'all' | 'group' | 'private' | 'discounted' | 'normal'
  const initialTab = defaultViewMode || (searchParams.get('tab') === 'discounted' ? 'discounted' : 'all')
  const [viewMode, setViewMode] = useState(initialTab)

  function matchTourViewMode(tour, mode) {
    if (mode === 'discounted') return Boolean(tour.is_discounted)
    if (mode === 'normal') return !tour.is_discounted
    if (mode === 'group') {
      const cat = (tour.category || '').toLowerCase()
      return cat.includes('group') || !cat.includes('private')
    }
    if (mode === 'private') {
      const cat = (tour.category || '').toLowerCase()
      return cat.includes('private')
    }
    return true
  }

  function getViewModeLabel(mode) {
    if (mode === 'discounted') return adminLang === 'ru' ? '🔥 Туры со скидкой' : adminLang === 'tr' ? '🔥 İndirimli Turlar' : '🔥 Скидкадагы турлар'
    if (mode === 'group') return adminLang === 'ru' ? '👥 Групповые туры' : adminLang === 'tr' ? '👥 Grup Turları' : '👥 Group Tours'
    if (mode === 'private') return adminLang === 'ru' ? '👤 Индивидуальные туры' : adminLang === 'tr' ? '👤 Özel Turlar' : '👤 Private Tours'
    if (mode === 'normal') return t('tours_main', 'Негизги турлар')
    return t('tours_all', 'Бардык турлар')
  }

  // Quick Discount Modal state
  const [discountModalTour, setDiscountModalTour] = useState(null)
  const [discountPercentInput, setDiscountPercentInput] = useState(20)
  const [discountActiveInput, setDiscountActiveInput] = useState(true)
  const [discountSaving, setDiscountSaving] = useState(false)

  // Multilingual (EN / RU / KY / TR) Hybrid Auto-Translate + Manual Edit State
  const [activeLangTab, setActiveLangTab] = useState('ky')
  const [translating, setTranslating] = useState(false)
  const [i18nTitle, setI18nTitle] = useState({ en: '', ru: '', ky: '', tr: '' })
  const [i18nDesc, setI18nDesc] = useState({ en: '', ru: '', ky: '', tr: '' })

  useEffect(() => {
    if (defaultViewMode) {
      setViewMode(defaultViewMode)
    } else if (searchParams.get('tab') === 'discounted') {
      setViewMode('discounted')
    }
  }, [defaultViewMode, searchParams])

  const loadTours = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/tours/`, {
        credentials: 'include',
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error('Turlar yüklenemedi.')
      }

      const data = await response.json()
      setTours(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Backend bağlantısı kurulamadı.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    let active = true

    async function checkSession() {
      try {
        const response = await fetch(`${API_URL}/admin/me`, {
          credentials: 'include',
        })

        if (!response.ok) {
          navigate('/admin/login', { replace: true })
          return
        }

        if (active) {
          await loadTours()
        }
      } catch {
        if (active) {
          setError('Backend bağlantısı kurulamadı.')
          setLoading(false)
        }
      }
    }

    checkSession()

    return () => {
      active = false
    }
  }, [navigate, loadTours])

  function openDiscountModal(tour) {
    setDiscountModalTour(tour)
    setDiscountActiveInput(Boolean(tour.is_discounted))
    setDiscountPercentInput(tour.discount_percent > 0 ? tour.discount_percent : 20)
    setError('')
  }

  async function handleSaveDiscount(customActive) {
    if (!discountModalTour) return
    setDiscountSaving(true)
    setError('')
    setNotice('')

    const shouldBeActive = customActive !== undefined ? customActive : discountActiveInput
    const percent = shouldBeActive ? Number(discountPercentInput) : 0

    if (shouldBeActive && (percent < 1 || percent > 90 || !Number.isInteger(percent))) {
      setError('Жеңилдик пайызы 1ден 90го чейинки бүтүн сан болушу керек.')
      setDiscountSaving(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/tours/${discountModalTour.id}/discount`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          is_discounted: shouldBeActive,
          discount_percent: percent,
        }),
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || 'Жеңилдикти сактоо ишке ашкан жок.')
      }

      setNotice(
        shouldBeActive
          ? `'${discountModalTour.title}' туруна %${percent} жеңилдик ийгиликтүү коюлду жана башкы беттеги Discounted Tours бөлүмүнө чыкты!`
          : `'${discountModalTour.title}' турунун жеңилдиги токтотулду.`
      )
      setDiscountModalTour(null)
      await loadTours()
    } catch (err) {
      setError(err.message || 'Жеңилдикти сактоодо ката кетти.')
    } finally {
      setDiscountSaving(false)
    }
  }

  function openNewForm() {
    setEditingId(null)
    setForm({
      ...emptyForm,
      category: viewMode === 'private' ? 'Private Tour' : 'Group Tour',
      is_discounted: false,
    })
    setI18nTitle({ en: '', ru: '', ky: '', tr: '' })
    setI18nDesc({ en: '', ru: '', ky: '', tr: '' })
    setActiveLangTab(adminLang === 'ru' || adminLang === 'tr' ? adminLang : 'ky')
    setDepartures([{ start_date: '', end_date: '', is_active: true }])
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  async function handleAutoTranslateForm() {
    const currentTabTitle = (i18nTitle[activeLangTab] || '').trim()
    const currentTabDesc = (i18nDesc[activeLangTab] || '').trim()
    const rawTitle = currentTabTitle || (form.title || '').trim()
    const rawDesc = currentTabDesc || (form.description || '').trim()

    if (!rawTitle && !rawDesc) {
      setError(
        adminLang === 'ru'
          ? 'Сначала введите название или описание тура на любом языке.'
          : adminLang === 'tr'
          ? 'Lütfen önce herhangi bir dilde tur başlığını veya açıklamasını girin.'
          : 'Адегенде турдун аталышын же сүрөттөлүшүн бир тилде жазыңыз.'
      )
      return
    }

    setTranslating(true)
    setError('')
    try {
      const texts = [rawTitle, rawDesc].filter(Boolean)
      const batchResult = await autoTranslateBatch(texts, activeLangTab, API_URL, true)

      if (rawTitle && batchResult[rawTitle]) {
        const transTitle = batchResult[rawTitle]
        setI18nTitle((prev) => ({ ...prev, ...transTitle }))
        setForm((prev) => ({
          ...prev,
          title: transTitle[activeLangTab] || transTitle.ky || transTitle.ru || rawTitle,
        }))
      }

      if (rawDesc && batchResult[rawDesc]) {
        const transDesc = batchResult[rawDesc]
        setI18nDesc((prev) => ({ ...prev, ...transDesc }))
        setForm((prev) => ({
          ...prev,
          description: transDesc[activeLangTab] || transDesc.ky || transDesc.ru || rawDesc,
        }))
      }

      setNotice(
        adminLang === 'ru'
          ? '✨ Успешно переведено на 4 языка (KG, RU, EN, TR) через Gemini AI! Все вкладки обновлены.'
          : adminLang === 'tr'
          ? '✨ Gemini AI ile 4 dile (KG, RU, EN, TR) başarıyla çevrildi! Tüm sekmeler güncellendi.'
          : '✨ Gemini AI аркылуу 4 тилге (KG, RU, EN, TR) ийгиликтүү авто-которулду! Бардык табдар жаңыртылды.'
      )
    } catch (err) {
      setError(err.message || (adminLang === 'ru' ? 'Ошибка автоперевода.' : 'Авто-которууда ката кетти.'))
    } finally {
      setTranslating(false)
    }
  }

  async function openEditForm(tour) {
    setEditingId(tour.id)
    setForm({
      title: tour.title ?? '',
      slug: tour.slug ?? '',
      description: tour.description ?? '',
      duration_days: String(tour.duration_days ?? 1),
      price: String(tour.price ?? ''),
      currency: tour.currency ?? 'USD',
      category: tour.category || 'Group Tour',
      country: tour.country || 'Kyrgyzstan',
      is_active: Boolean(tour.is_active),
      is_discounted: Boolean(tour.is_discounted),
      discount_percent: String(tour.discount_percent ?? 20),
    })
    setI18nTitle({ en: '', ru: '', ky: '', tr: '' })
    setI18nDesc({ en: '', ru: '', ky: '', tr: '' })
    setActiveLangTab(adminLang === 'ru' || adminLang === 'tr' ? adminLang : 'ky')
    setError('')
    setNotice('')
    setFormOpen(true)
    setLoadingDepartures(true)
    setDepartures([])
    // Load existing custom translations or auto-populate
    loadCustomTranslationsMap(API_URL).then(async (customMap) => {
      const tTitle = (tour.title || '').trim()
      const tDesc = (tour.description || '').trim()
      const existingTitle = customMap[tTitle] || null
      const existingDesc = customMap[tDesc] || null
      const needed = []
      if (tTitle && !existingTitle) needed.push(tTitle)
      if (tDesc && !existingDesc) needed.push(tDesc)
      let fetched = {}
      if (needed.length > 0) {
        try {
          fetched = await autoTranslateBatch(needed, 'ky', API_URL)
        } catch {
          // ignore prefetch errors
        }
      }
      if (tTitle) {
        setI18nTitle(existingTitle || fetched[tTitle] || { en: tTitle, ru: tTitle, ky: tTitle, tr: tTitle })
      }
      if (tDesc) {
        setI18nDesc(existingDesc || fetched[tDesc] || { en: tDesc, ru: tDesc, ky: tDesc, tr: tDesc })
      }
    })
    try {
      const response = await fetch(`${API_URL}/tours/${tour.id}/departures/`, { credentials: 'include' })
      if (response.status === 401) {
        setError('Admin oturumu doğrulanamadı. Lütfen aynı tarayıcıda admin paneline giriş yapıp tekrar deneyin.')
        return
      }
      if (!response.ok) throw new Error('Tur tarihleri yüklenemedi.')
      const data = await response.json()
      setDepartures(Array.isArray(data) && data.length ? data.map((item) => ({ ...item })) : [{ start_date: '', end_date: '', is_active: true }])
    } catch (err) {
      setError(err.message || 'Tur tarihleri yüklenemedi.')
      setDepartures([{ start_date: '', end_date: '', is_active: true }])
    } finally {
      setLoadingDepartures(false)
    }
  }

  function updateDeparture(index, field, value) {
    setDepartures((previous) => previous.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  function addDeparture() {
    setDepartures((previous) => [...previous, { start_date: '', end_date: '', is_active: true }])
  }

  function removeDeparture(index) {
    setDepartures((previous) => previous.filter((_, i) => i !== index))
  }

  function updateField(event) {
    const { name, value, type, checked } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    const resolvedTitle = (form.title || '').trim() || (i18nTitle[activeLangTab] || '').trim() || (i18nTitle.ky || '').trim() || (i18nTitle.ru || '').trim()
    const resolvedDesc = (form.description || '').trim() || (i18nDesc[activeLangTab] || '').trim() || (i18nDesc.ky || '').trim() || (i18nDesc.ru || '').trim()

    const payload = {
      title: resolvedTitle,
      slug: form.slug.trim(),
      description: resolvedDesc,
      duration_days: Number(form.duration_days),
      price: form.price,
      currency: form.currency.trim().toUpperCase(),
      category: form.category || 'Group Tour',
      country: form.country || 'Kyrgyzstan',
      is_active: form.is_active,
      is_discounted: Boolean(form.is_discounted),
      discount_percent: form.is_discounted ? Number(form.discount_percent) : 0,
    }

    if (
      !payload.title ||
      !payload.slug ||
      !payload.description ||
      !Number.isInteger(payload.duration_days) ||
      payload.duration_days < 1 ||
      payload.price === '' ||
      !Number.isFinite(Number(payload.price)) ||
      Number(payload.price) < 0 ||
      !payload.currency ||
      !Number.isInteger(payload.discount_percent) || payload.discount_percent < 0 || payload.discount_percent > 90 ||
      (payload.is_discounted && payload.discount_percent < 1)
    ) {
      setError('Lütfen bütün alanları doğru şekilde doldur.')
      setSaving(false)
      return
    }

    const invalidDeparture = departures.find((item) => (item.start_date || item.end_date) && (!item.start_date || !item.end_date || item.end_date < item.start_date))
    if (invalidDeparture) {
      setError('Her tarih aralığında geçerli başlangıç ve bitiş tarihlerini gir. Bitiş tarihi başlangıçtan önce olamaz.')
      setSaving(false)
      return
    }

    try {
      const url = editingId
        ? `${API_URL}/tours/${editingId}`
        : `${API_URL}/tours/`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error('Bu slug başka bir turda kullanılıyor.')
        }

        throw new Error(
          data.detail || 'Tur kaydedilemedi. Bilgileri kontrol et.',
        )
      }

      const savedTourId = editingId ?? data.id
      const existingDeparturesResponse = await fetch(`${API_URL}/tours/${savedTourId}/departures/`, { credentials: 'include' })
      if (existingDeparturesResponse.status === 401) {
        throw new Error('Tur kaydedildi ancak tarih işlemi için admin oturumu doğrulanamadı. Panelden tekrar giriş yapıp tarihleri kaydedin.')
      }
      if (!existingDeparturesResponse.ok) throw new Error('Tur kaydedildi ancak mevcut tarihler alınamadı.')
      const existingDepartures = await existingDeparturesResponse.json()
      const retainedIds = departures.filter((item) => item.id && item.start_date && item.end_date).map((item) => Number(item.id))
      for (const oldItem of existingDepartures) {
        if (!retainedIds.includes(Number(oldItem.id))) {
          const deleteResponse = await fetch(`${API_URL}/tours/${savedTourId}/departures/${oldItem.id}`, { method: 'DELETE', credentials: 'include' })
          if (!deleteResponse.ok) throw new Error('Tur kaydedildi ancak silinen tarih aralıklarından biri kaldırılamadı.')
        }
      }
      for (const item of departures) {
        if (!item.start_date && !item.end_date) continue
        const datePayload = { start_date: item.start_date, end_date: item.end_date, is_active: item.is_active !== false }
        const dateResponse = await fetch(item.id ? `${API_URL}/tours/${savedTourId}/departures/${item.id}` : `${API_URL}/tours/${savedTourId}/departures/`, {
          method: item.id ? 'PUT' : 'POST', credentials: 'include',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datePayload),
        })
        const dateData = await dateResponse.json().catch(() => ({}))
        if (!dateResponse.ok) throw new Error(dateData.detail || 'Tur tarih aralığı kaydedilemedi.')
      }

      // Save 4-language translations (auto-filling any empty language tab automatically)
      const textsToTranslate = []
      const hasMissingTitle = !['en', 'ru', 'ky', 'tr'].every((k) => (i18nTitle[k] || '').trim())
      const hasMissingDesc = !['en', 'ru', 'ky', 'tr'].every((k) => (i18nDesc[k] || '').trim())
      if (payload.title && hasMissingTitle) textsToTranslate.push(payload.title)
      if (payload.description && hasMissingDesc) textsToTranslate.push(payload.description)

      let batchTr = {}
      let translationError = null
      if (textsToTranslate.length > 0) {
        try {
          batchTr = await autoTranslateBatch(textsToTranslate, activeLangTab, API_URL)
        } catch (err) {
          translationError = err.message || 'Авто-которуу сервери жеткиликсиз'
        }
      }

      const finalTitleI18n = {
        en: (i18nTitle.en || '').trim() || batchTr[payload.title]?.en?.trim() || (activeLangTab === 'en' ? payload.title : ''),
        ru: (i18nTitle.ru || '').trim() || batchTr[payload.title]?.ru?.trim() || (activeLangTab === 'ru' ? payload.title : ''),
        ky: (i18nTitle.ky || '').trim() || batchTr[payload.title]?.ky?.trim() || (activeLangTab === 'ky' ? payload.title : ''),
        tr: (i18nTitle.tr || '').trim() || batchTr[payload.title]?.tr?.trim() || (activeLangTab === 'tr' ? payload.title : ''),
      }
      const finalDescI18n = {
        en: (i18nDesc.en || '').trim() || batchTr[payload.description]?.en?.trim() || (activeLangTab === 'en' ? payload.description : ''),
        ru: (i18nDesc.ru || '').trim() || batchTr[payload.description]?.ru?.trim() || (activeLangTab === 'ru' ? payload.description : ''),
        ky: (i18nDesc.ky || '').trim() || batchTr[payload.description]?.ky?.trim() || (activeLangTab === 'ky' ? payload.description : ''),
        tr: (i18nDesc.tr || '').trim() || batchTr[payload.description]?.tr?.trim() || (activeLangTab === 'tr' ? payload.description : ''),
      }

      await saveCustomTranslationsMap(API_URL, {
        [payload.title]: finalTitleI18n,
        [payload.description]: finalDescI18n,
      })

      const hasEmptyLang = ['en', 'ru', 'ky', 'tr'].some(
        (l) => !finalTitleI18n[l] || (payload.description && !finalDescI18n[l])
      )

      if (translationError) {
        setNotice(`Тур жана даталар сакталды, бирок авто-которуу аткарылган жок (${translationError}). Тил табдарынан текшерип толтуруңуз.`)
      } else if (hasEmptyLang) {
        setNotice('Тур жана даталар сакталды (кээ бир тилдердеги котормолор толук эмес). Тил табдарынан текшерип коюңуз.')
      } else {
        setNotice(
          editingId
            ? 'Тур, чыгуу даталары жана 4 тилдеги (KG, RU, EN, TR) котормолору ийгиликтүү жаңыртылды!'
            : 'Жаңы тур, чыгуу даталары жана 4 тилдеги (KG, RU, EN, TR) котормолору ийгиликтүү сакталды!'
        )
      }
      setFormOpen(false)
      setEditingId(null)
      setForm({ ...emptyForm })
      setDepartures([])
      await loadTours()
    } catch (err) {
      setError(err.message || 'İşlem başarısız oldu.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(tour) {
    const confirmMsg =
      adminLang === 'ru'
        ? `Вы действительно хотите навсегда удалить тур "${tour.title}"? Все даты, маршруты и данные этого тура будут удалены безвозвратно.`
        : adminLang === 'tr'
        ? `"${tour.title}" turunu kalıcı olarak silmek istediğinizden emin misiniz? Tüm tarihler ve detaylar geri alınamaz şekilde silinecektir.`
        : `"${tour.title}" турун биротоло өчүргүңүз келеби? Бул турдун бардык даталары жана деталдары кайтарылгыс болуп өчүрүлөт.`

    const confirmed = window.confirm(confirmMsg)

    if (!confirmed) return

    setDeletingId(tour.id)
    setError('')
    setNotice('')

    try {
      const response = await fetch(`${API_URL}/tours/${tour.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error(
          data.detail ||
            (adminLang === 'ru'
              ? 'Не удалось удалить тур.'
              : adminLang === 'tr'
              ? 'Tur silinemedi.'
              : 'Турду өчүрүү мүмкүн болбоду.'),
        )
      }

      // Remove immediately from UI state so it disappears right away
      setTours((prev) => prev.filter((item) => item.id !== tour.id))
      setNotice(
        adminLang === 'ru'
          ? 'Тур успешно удален навсегда.'
          : adminLang === 'tr'
          ? 'Tur başarıyla kalıcı olarak silindi.'
          : 'Тур ийгиликтүү биротоло өчүрүлдү.',
      )
      await loadTours()
    } catch (err) {
      setError(
        err.message ||
          (adminLang === 'ru'
            ? 'Ошибка при удалении тура.'
            : adminLang === 'tr'
            ? 'Silme işlemi sırasında hata oluştu.'
            : 'Турду өчүрүүдө ката кетти.'),
      )
    } finally {
      setDeletingId(null)
    }
  }

  async function handleToggleStatus(tour) {
    setError('')
    try {
      const response = await fetch(`${API_URL}/tours/${tour.id}/toggle-status`, {
        method: 'PATCH',
        credentials: 'include',
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.detail || 'Статус өзгөртүлгөн жок.')
      }

      setTours((prev) =>
        prev.map((item) =>
          item.id === tour.id ? { ...item, is_active: data.is_active } : item,
        ),
      )

      setNotice(
        data.is_active
          ? (adminLang === 'ru'
              ? `Тур "${tour.title}" активирован и опубликован на сайте.`
              : adminLang === 'tr'
              ? `"${tour.title}" turu aktifleştirildi ve sitede yayında.`
              : `"${tour.title}" туру активдештирилди жана сайтта жарыяланды.`)
          : (adminLang === 'ru'
              ? `Тур "${tour.title}" деактивирован (скрыт с сайта).`
              : adminLang === 'tr'
              ? `"${tour.title}" turu pasife alındı (siteden gizlendi).`
              : `"${tour.title}" туру жигерсиз кылынды (сайттан жашырылды).`),
      )
    } catch (err) {
      setError(err.message || 'Статус өзгөртүүдө ката чыкты.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm">
        <div className="min-w-0">
          <span className="tag-pill-light mb-2">
            <Compass size={12} className="text-gray-700" />
            {t('tours_section', 'Турлар бөлүмү')}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('tours_all', 'Бардык турлар')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {t('tours_sub', 'Сайттагы турларды кошуу, оңдоо, даталарын жана бааларын башкаруу')}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => exportToursToExcel(tours)}
            disabled={loading || tours.length === 0}
            className="flex-1 sm:flex-initial justify-center btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-50 whitespace-nowrap"
            title="Excel (.xlsx)"
          >
            <Download size={13} />
            Excel (.xlsx)
          </button>

          <button
            onClick={openNewForm}
            className="flex-1 sm:flex-initial justify-center btn-pill-dark text-xs py-2 px-3.5 sm:px-4 whitespace-nowrap"
          >
            <Plus size={15} />
            {t('btn_add_tour', 'Жаңы тур кошуу')}
          </button>
        </div>
      </div>

      <div>
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
            <button
              onClick={loadTours}
              className="ml-3 font-semibold underline"
            >
              Tekrar dene
            </button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            {notice}
          </div>
        )}

        {formOpen && (
          <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? t('modal_edit_tour', '✏️ Турду түзөтүү') : t('modal_new_tour', '✨ Жаңы тур түзүү')}
              </h2>

              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label={t('btn_close', 'Жабуу')}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="title" className="mb-2 block text-sm font-medium">
                    {t('form_tour_title', 'Турдун аталышы')}
                  </label>
                  <input
                    id="title"
                    name="title"
                    required
                    maxLength={200}
                    value={form.title}
                    onChange={updateField}
                    placeholder={t('form_tour_title_ph', 'Мисалы: Ысык-Көл жана Сон-Көл туру')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label htmlFor="slug" className="mb-2 block text-sm font-medium">
                    {t('form_slug', 'Slug (URL дареги)')}
                  </label>
                  <input
                    id="slug"
                    name="slug"
                    required
                    maxLength={200}
                    value={form.slug}
                    onChange={updateField}
                    placeholder="ysyk-kol-son-kol"
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* Tour Type (Category) and Country */}
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="category" className="mb-2 block text-sm font-bold text-slate-800">
                    {t('form_tour_category', 'Турдун тиби / Категориясы')}
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-slate-900 font-semibold text-slate-800"
                  >
                    <option value="Group Tour">{t('cat_group_tour', '👥 Group Tour (Топтогу тур — туруктуу чыгуу даталары)')}</option>
                    <option value="Private Tour">{t('cat_private_tour', '👤 Private Tour (Жеке тур — 100% индивидуалдуу)')}</option>
                    <option value="Cultural">{t('cat_cultural', '🏛️ Cultural (Маданий саякат)')}</option>
                    <option value="Adventure">{t('cat_adventure', '🧗 Adventure (Тоо / Укмуштуу окуялуу)')}</option>
                    <option value="Nature">{t('cat_nature', '🌿 Nature (Жаратылыш / Көлдөр)')}</option>
                    <option value="Historical">{t('cat_historical', '🏰 Historical (Тарыхый / Жибек Жолу)')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="country" className="mb-2 block text-sm font-bold text-slate-800">
                    {t('form_tour_country', 'Өлкө / Багыты')}
                  </label>
                  <select
                    id="country"
                    name="country"
                    value={form.country}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-slate-900 font-semibold text-slate-800"
                  >
                    <option value="Kyrgyzstan">{t('country_kyrgyzstan', '🇰🇬 Кыргызстан (Kyrgyzstan)')}</option>
                    <option value="Uzbekistan">{t('country_uzbekistan', '🇺🇿 Өзбекстан (Uzbekistan)')}</option>
                    <option value="Kazakhstan">{t('country_kazakhstan', '🇰🇿 Казакстан (Kazakhstan)')}</option>
                    <option value="Tajikistan">{t('country_tajikistan', '🇹🇯 Тажикстан (Tajikistan)')}</option>
                    <option value="Turkey">{t('country_turkey', '🇹🇷 Түркия (Turkey)')}</option>
                    <option value="Central Asia">{t('country_central_asia', '🌐 Борбордук Азия (Central Asia)')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-medium">
                  {t('form_tour_desc', 'Турдун сүрөттөлүшү (Маалыматы)')}
                </label>
                <textarea
                  id="description"
                  name="description"
                  required
                  rows={4}
                  value={form.description}
                  onChange={updateField}
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-slate-900"
                />
              </div>

              {/* ── HYBRID 4-LANGUAGE AUTO-TRANSLATE + MANUAL REVIEW PANEL ── */}
              <section className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Globe size={17} className="text-emerald-700" />
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                        {t('form_i18n_box_title', '4 тилдеги котормосу (KG · RU · EN · TR)')}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {t('form_i18n_box_desc', 'Жогоруга бир эле тилде жазып, «✨ 4 тилге авто-которуу» баскычын басыңыз. Кааласаңыз ар бир тилдеги текстти табдардан текшерип, кол менен оңдоп сактай аласыз.')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoTranslateForm}
                    disabled={translating}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold shadow-sm transition disabled:opacity-60"
                  >
                    <Sparkles size={14} className={translating ? 'animate-spin' : ''} />
                    {translating ? t('form_i18n_translating', 'Которулууда...') : t('form_i18n_auto_btn', '✨ 4 тилге авто-которуу')}
                  </button>
                </div>

                {/* Language Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-emerald-200/70 pb-3">
                  {LANG_TABS.map((tab) => {
                    const isFilled = Boolean((i18nTitle[tab.code] || '').trim() || (i18nDesc[tab.code] || '').trim())
                    const isActive = activeLangTab === tab.code
                    return (
                      <button
                        key={tab.code}
                        type="button"
                        onClick={() => setActiveLangTab(tab.code)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          isActive
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <span>{tab.flag}</span>
                        <span>{tab.label}</span>
                        {isFilled && (
                          <span className={`ml-0.5 text-[10px] ${isActive ? 'text-emerald-300' : 'text-emerald-600'}`}>
                            ✓
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Active Language Tab Inputs */}
                <div className="grid gap-4 bg-white rounded-xl p-4 border border-emerald-100">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      {t('form_i18n_title_prefix', 'Турдун аталышы —')} {LANG_TABS.find((t) => t.code === activeLangTab)?.flag}{' '}
                      {LANG_TABS.find((t) => t.code === activeLangTab)?.label} ({activeLangTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={i18nTitle[activeLangTab] || ''}
                      onChange={(e) =>
                        setI18nTitle((prev) => ({ ...prev, [activeLangTab]: e.target.value }))
                      }
                      placeholder={t('form_i18n_input_ph_title', `Авто-которулат же ${activeLangTab.toUpperCase()} тилинде өзүңүз жазыңыз...`)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      {t('form_i18n_desc_prefix', 'Турдун сүрөттөлүшү —')} {LANG_TABS.find((t) => t.code === activeLangTab)?.flag}{' '}
                      {LANG_TABS.find((t) => t.code === activeLangTab)?.label} ({activeLangTab.toUpperCase()})
                    </label>
                    <textarea
                      rows={3}
                      value={i18nDesc[activeLangTab] || ''}
                      onChange={(e) =>
                        setI18nDesc((prev) => ({ ...prev, [activeLangTab]: e.target.value }))
                      }
                      placeholder={t('form_i18n_input_ph_desc', `Авто-которулат же ${activeLangTab.toUpperCase()} тилинде өзүңүз жазыңыз...`)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              </section>

              <div className="grid gap-5 md:grid-cols-3">
                <div>
                  <label htmlFor="duration_days" className="mb-2 block text-sm font-medium">
                    {t('form_tour_duration', 'Мөөнөтү (күн)')}
                  </label>
                  <input
                    id="duration_days"
                    name="duration_days"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.duration_days}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label htmlFor="price" className="mb-2 block text-sm font-medium">
                    {t('form_tour_price', 'Баасы')}
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label htmlFor="currency" className="mb-2 block text-sm font-medium">
                    {t('form_tour_currency', 'Валюта')}
                  </label>
                  <select
                    id="currency"
                    name="currency"
                    value={form.currency}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-slate-900"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="KGS">KGS (сом)</option>
                  </select>
                </div>
              </div>

              <section className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">{t('form_departures_title', 'Турдун чыгуу даталары')}</h3>
                    <p className="mt-1 text-sm text-slate-600">{t('form_departures_sub', 'Кардар брондоодо тандай ала турган чыгуу жана аяктоо даталарын кошуңуз.')}</p>
                  </div>
                  <button type="button" onClick={addDeparture} className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100">
                    <Plus size={15} /> {t('form_departures_add_btn', 'Дата кошуу')}
                  </button>
                </div>
                {loadingDepartures && <p className="text-sm text-slate-500">{t('form_departures_loading', 'Даталар жүктөлүүдө...')}</p>}
                {!loadingDepartures && departures.map((item, index) => (
                  <div key={item.id ?? `new-${index}`} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
                    <label className="block space-y-1.5 text-sm font-medium text-slate-700">{t('form_departures_start', 'Башталуу датасы')}
                      <input type="date" required={Boolean(item.start_date || item.end_date)} value={item.start_date || ''} onChange={(event) => updateDeparture(index, 'start_date', event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" />
                    </label>
                    <label className="block space-y-1.5 text-sm font-medium text-slate-700">{t('form_departures_end', 'Аяктоо датасы')}
                      <input type="date" required={Boolean(item.start_date || item.end_date)} min={item.start_date || undefined} value={item.end_date || ''} onChange={(event) => updateDeparture(index, 'end_date', event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" />
                    </label>
                    <label className="flex items-center gap-2 pb-2 text-sm text-slate-600"><input type="checkbox" checked={item.is_active !== false} onChange={(event) => updateDeparture(index, 'is_active', event.target.checked)} /> {t('form_departures_active', 'Активдүү')}</label>
                    <button type="button" onClick={() => removeDeparture(index)} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50">{t('btn_delete', 'Өчүрүү')}</button>
                  </div>
                ))}
                {!loadingDepartures && departures.length === 0 && <p className="text-sm text-slate-500">{t('form_departures_empty', 'Азырынча дата кошула элек.')}</p>}
              </section>

              <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3">
                <label className="flex items-center gap-3 text-sm font-semibold text-slate-800 cursor-pointer">
                  <input name="is_discounted" type="checkbox" checked={form.is_discounted} onChange={updateField} className="h-4 w-4 accent-amber-500" />
                  <span>{t('form_discount_banner', 'Бул турду жеңилдетилген турлар (Discounted Group Tours) бөлүмүндө жарыялоо')}</span>
                </label>
                {form.is_discounted && (
                  <div className="max-w-xs">
                    <label htmlFor="discount_percent" className="mb-2 block text-sm font-medium">{t('form_discount_percent', 'Жеңилдик пайызы (%)')}</label>
                    <input id="discount_percent" name="discount_percent" type="number" min="1" max="90" step="1" required value={form.discount_percent} onChange={updateField} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                    <p className="mt-2 text-sm text-slate-600">{t('form_discounted_price_label', 'Жеңилдетилген баасы:')} {form.price !== '' && Number.isFinite(Number(form.price)) ? (Number(form.price) * (1 - Number(form.discount_percent || 0) / 100)).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—'} {form.currency}</p>
                  </div>
                )}
              </section>

              <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
                <input
                  name="is_active"
                  type="checkbox"
                  checked={form.is_active}
                  onChange={updateField}
                  className="h-4 w-4"
                />
                {t('form_active_publish', 'Тур сайтта активдүү жарыялансын')}
              </label>

              {editingId && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-sm text-indigo-950">
                  <div className="flex items-start sm:items-center gap-2.5">
                    <MapPin className="text-indigo-600 shrink-0 mt-0.5 sm:mt-0" size={20} />
                    <div>
                      <div className="font-bold text-slate-900">
                        {t('form_route_details_hint_title', 'Турдун маршруту жана токтоочу чекиттери')}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {t('form_route_details_hint_desc', 'Токтоочу жайлардын тизмесин (мисалы: «Кыргызстан → Ысык-Көл облусу...») жана күндөрдүн сыпаттамасын оңдоо үчүн «Маршрут жана деталдар» барагын колдонуңуз.')}
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/admin/tours/details?tourId=${editingId}`}
                    className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition shadow-sm"
                  >
                    <span>{t('form_route_details_hint_btn', 'Маршрут & Деталдарга өтүү')}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-pill-dark text-xs disabled:opacity-60"
                >
                  {saving ? t('form_saving', 'Сакталууда...') : editingId ? t('form_save_changes', 'Өзгөртүүлөрдү сактоо') : t('form_add_tour', 'Турду кошуу')}
                </button>

                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-6 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  {t('form_cancel', 'Жокко чыгаруу')}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* View Mode Tabs */}
        <div className="mb-4 flex flex-wrap gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`rounded-full px-4 sm:px-5 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
              viewMode === 'all'
                ? 'bg-[#111827] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{t('tours_all', 'Бардык турлар')}</span>
            <span className="opacity-80">({tours.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('group')}
            className={`rounded-full px-4 sm:px-5 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
              viewMode === 'group'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-indigo-700 hover:border-indigo-400 hover:bg-indigo-50/50'
            }`}
          >
            <span>{adminLang === 'ru' ? '👥 Групповые туры' : adminLang === 'tr' ? '👥 Grup Turları' : '👥 Group Tours'}</span>
            <span className="opacity-80">({tours.filter((t) => matchTourViewMode(t, 'group')).length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('private')}
            className={`rounded-full px-4 sm:px-5 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
              viewMode === 'private'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-teal-700 hover:border-teal-400 hover:bg-teal-50/50'
            }`}
          >
            <span>{adminLang === 'ru' ? '👤 Индивидуальные туры' : adminLang === 'tr' ? '👤 Özel Turlar' : '👤 Private Tours'}</span>
            <span className="opacity-80">({tours.filter((t) => matchTourViewMode(t, 'private')).length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('discounted')}
            className={`rounded-full px-4 sm:px-5 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
              viewMode === 'discounted'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-amber-700 hover:border-amber-400 hover:bg-amber-50/50'
            }`}
          >
            <Flame size={14} className={viewMode === 'discounted' ? 'text-white' : 'text-amber-500'} />
            <span>{adminLang === 'ru' ? 'Туры со скидкой' : adminLang === 'tr' ? 'İndirimli Turlar' : 'Скидкадагы турлар'}</span>
            <span className="opacity-80">({tours.filter((t) => t.is_discounted).length})</span>
          </button>
        </div>

        {/* Special Discount Banner when in Discounted Tab */}
        {viewMode === 'discounted' && (
          <div className="mb-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-sm">
                🔥
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {t('tours_banner_title', 'Discounted Group Tours (Атайын сунуштар)')}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5 max-w-xl">
                  {t('tours_banner_desc', 'Бул бөлүмдөгү бардык турлар башкы беттин (index.html) «Discounted Group Tours» блогунда кызыл/сары жеңилдик бейджиги жана эски/жаңы баасы менен көрсөтүлөт.')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const nonDiscounted = tours.filter((t) => !t.is_discounted)
                if (nonDiscounted.length > 0) {
                  openDiscountModal(nonDiscounted[0])
                } else {
                  openNewForm()
                }
              }}
              className="inline-flex items-center gap-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold py-2.5 px-5 shadow-sm transition"
            >
              <Plus size={14} />
              {t('tours_banner_btn', 'Турду скидкага кошуу')}
            </button>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 sm:px-6 py-4 bg-slate-50/50">
            <div>
              <h3 className="font-bold font-heading text-slate-900 text-sm sm:text-base flex items-center gap-1.5">
                <span>{getViewModeLabel(viewMode)}</span>
                <span className="opacity-80">({tours.filter((t) => matchTourViewMode(t, viewMode)).length})</span>
              </h3>
            </div>

            <button
              onClick={loadTours}
              disabled={loading}
              className="inline-flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-60 transition"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              {t('btn_refresh', 'Жаңылоо')}
            </button>
          </div>

          {loading ? (
            <p className="p-8 text-sm text-slate-500 text-center">{t('tours_loading', 'Турлар жүктөлүүдө...')}</p>
          ) : tours.filter((tour) => matchTourViewMode(tour, viewMode)).length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <Map size={36} className="mx-auto text-slate-300" />
              <p className="mt-3 font-bold text-slate-800">
                {viewMode === 'discounted'
                  ? t('tours_empty_discounted', 'Азырынча скидкадагы тур жок.')
                  : viewMode === 'private'
                  ? t('tours_empty_private', 'Азырынча жеке (Private) тур жок.')
                  : viewMode === 'group'
                  ? t('tours_empty_group', 'Азырынча топтогу (Group) тур жок.')
                  : t('tours_empty', 'Азырынча тур жок.')}
              </p>
              {viewMode === 'discounted' && tours.some((t) => !t.is_discounted) && (
                <button
                  type="button"
                  onClick={() => openDiscountModal(tours.find((t) => !t.is_discounted))}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500 text-white text-xs font-bold py-2 px-4 hover:bg-amber-600 transition"
                >
                  <Plus size={14} /> {t('tours_add_first_discount', 'Биринчи турду скидкага коюу')}
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Mobile / Tablet Card View (Zero horizontal overflow) */}
              <div className="md:hidden divide-y divide-slate-100 p-3 sm:p-4 space-y-3">
                {tours
                  .filter((tour) => matchTourViewMode(tour, viewMode))
                  .map((tour) => (
                    <div key={tour.id} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              (tour.category || '').toLowerCase().includes('private')
                                ? 'bg-teal-50 text-teal-800 border-teal-200'
                                : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            }`}>
                              {(tour.category || '').toLowerCase().includes('private') ? '👤 Private' : '👥 Group'}
                            </span>
                            {tour.sales_rank === 1 && tour.bookings_count > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 border border-amber-300">
                                {t('tag_hit_top1', '🏆 Топ #1 Хит сатуу')}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(tour)}
                              title={
                                tour.is_active
                                  ? (adminLang === 'ru' ? 'Нажмите, чтобы сделать тур неактивным (скрыть с сайта)' : 'Басып өчүрүү (Жигерсиз кылуу)')
                                  : (adminLang === 'ru' ? 'Нажмите, чтобы активировать тур (опубликовать)' : 'Басып активдештирүү (сайтта чыгаруу)')
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer select-none ${
                                tour.is_active
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${tour.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                              {tour.is_active ? t('status_active', 'Активдүү') : (adminLang === 'ru' ? 'Неактивен' : adminLang === 'tr' ? 'Pasif' : 'Жигерсиз')}
                            </button>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm leading-snug break-words">
                            {tour.title}
                          </h4>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                            <span className="font-mono truncate max-w-[140px]">/{tour.slug}</span>
                            {tour.country && <span className="text-slate-500 font-medium">· 📍 {tour.country}</span>}
                            {tour.bookings_count > 0 && (
                              <span className="text-emerald-700 font-semibold">· 📦 {tour.bookings_count}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Duration & Price Grid */}
                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">{t('th_duration', 'Мөөнөтү')}</span>
                          <span className="font-semibold text-slate-700">{tour.duration_days} {t('unit_days', 'күн')}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">{t('th_price', 'Баасы')}</span>
                          {tour.is_discounted ? (
                            <div>
                              <span className="text-[10px] text-slate-400 line-through mr-1">
                                ${Number(tour.price).toLocaleString()}
                              </span>
                              <strong className="text-amber-600 font-extrabold">
                                ${(Number(tour.price) * (1 - Number(tour.discount_percent || 0) / 100)).toLocaleString('en-US', { maximumFractionDigits: 0 })} {tour.currency}
                              </strong>
                              <span className="block text-[10px] font-bold text-emerald-600">
                                {t('label_savings', 'Үнөмдөө')}: ${(Number(tour.price) * (Number(tour.discount_percent || 0) / 100)).toFixed(0)}
                              </span>
                            </div>
                          ) : (
                            <span className="font-bold text-slate-900">${Number(tour.price).toLocaleString()} {tour.currency}</span>
                          )}
                        </div>
                      </div>

                      {/* Quick Actions Row */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-100">
                        <div className="flex items-center gap-1.5">
                          {tour.is_discounted ? (
                            <button
                              type="button"
                              onClick={() => openDiscountModal(tour)}
                              className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300"
                            >
                              🔥 %{tour.discount_percent} OFF ✏️
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openDiscountModal(tour)}
                              className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-600 border border-dashed border-slate-300 hover:border-amber-400"
                            >
                              + {t('th_apply_discount', 'Скидка')}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditForm(tour)}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-amber-50"
                          >
                            <CalendarDays size={12} className="text-[#df8a3c]" />
                            {t('th_dates_btn', 'Даталар')}
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <Link
                            to={`/admin/tours/details?tourId=${tour.id}`}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                            title="Деталдар"
                          >
                            <FileText size={14} />
                          </Link>
                          <button
                            onClick={() => openEditForm(tour)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                            title={t('btn_edit', 'Оңдоо')}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(tour)}
                            disabled={deletingId === tour.id}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                            title={t('btn_delete', 'Өчүрүү')}
                          >
                            {deletingId === tour.id ? (
                              <Loader2 size={14} className="animate-spin text-rose-600" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto w-full">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/70 text-slate-400 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3.5">{t('th_tour_title_cat', 'Турдун аталышы & Категориясы')}</th>
                      <th className="px-6 py-3.5">{t('th_duration', 'Мөөнөтү')}</th>
                      <th className="px-6 py-3.5">{t('th_price', 'Баасы')}</th>
                      <th className="px-6 py-3.5">{t('th_discount', 'Скидка (Жеңилдик)')}</th>
                      <th className="px-6 py-3.5">{t('th_status', 'Статусу')}</th>
                      <th className="px-6 py-3.5 text-right">{t('th_actions', 'Аракеттер')}</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {tours
                      .filter((tour) => matchTourViewMode(tour, viewMode))
                      .map((tour) => (
                        <tr key={tour.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-bold text-slate-900">
                                {tour.title}
                              </p>
                              {tour.category && (
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                  (tour.category || '').toLowerCase().includes('private')
                                    ? 'bg-teal-50 text-teal-800 border-teal-200'
                                    : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                }`}>
                                  {(tour.category || '').toLowerCase().includes('private') ? '👤 Private' : '👥 Group'}
                                </span>
                              )}
                              {tour.sales_rank === 1 && tour.bookings_count > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-800 border border-amber-300">
                                  {t('tag_hit_top1', '🏆 Топ #1 Хит сатуу')}
                                </span>
                              )}
                              {tour.is_bestseller && tour.sales_rank > 1 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[10.5px] font-bold text-orange-700 border border-orange-200">
                                  🔥 Топ #{tour.sales_rank}
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                              <span className="font-mono">/{tour.slug}</span>
                              {tour.country && (
                                <span className="text-slate-500 font-medium">· 📍 {tour.country}</span>
                              )}
                              {tour.bookings_count > 0 && (
                                <span className="text-emerald-700 font-semibold">
                                  · 📦 {tour.bookings_count} {adminLang === 'ru' ? 'бронир.' : adminLang === 'tr' ? 'rezervasyon' : 'брондоо'} ({tour.travelers_count} {adminLang === 'ru' ? 'туристов' : adminLang === 'tr' ? 'turist' : 'турист'})
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-6 py-4 text-slate-600 font-medium whitespace-nowrap">
                            {tour.duration_days} {t('unit_days', 'күн')}
                          </td>

                          <td className="px-6 py-4 font-bold text-slate-900 whitespace-nowrap">
                            {tour.is_discounted ? (
                              <div>
                                <span className="mr-2 text-xs text-slate-400 line-through">
                                  ${Number(tour.price).toLocaleString('en-US')} {tour.currency}
                                </span>
                                <strong className="text-amber-600 font-extrabold text-sm">
                                  ${(Number(tour.price) * (1 - Number(tour.discount_percent || 0) / 100)).toLocaleString('en-US', { maximumFractionDigits: 0 })} {tour.currency}
                                </strong>
                                <div className="text-[11px] font-bold text-emerald-600 mt-0.5">
                                  {t('label_savings', 'Үнөмдөө')}: ${(Number(tour.price) * (Number(tour.discount_percent || 0) / 100)).toFixed(0)} {tour.currency}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-900 font-bold">
                                ${Number(tour.price).toLocaleString('en-US')} {tour.currency}
                              </span>
                            )}
                          </td>

                          {/* Dedicated Quick Discount Cell */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            {tour.is_discounted ? (
                              <button
                                type="button"
                                onClick={() => openDiscountModal(tour)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 hover:border-amber-400 transition shadow-2xs group"
                                title={t('modal_discount_title', 'Скидканы өзгөртүү же алып салуу')}
                              >
                                <span className="text-amber-600 font-extrabold flex items-center gap-1">
                                  🔥 %{tour.discount_percent} OFF
                                </span>
                                <span className="text-slate-400 group-hover:text-slate-700 text-[11px]">✏️</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openDiscountModal(tour)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold text-slate-500 border border-dashed border-slate-300 hover:border-amber-400 hover:text-amber-700 hover:bg-amber-50/60 transition"
                                title={t('th_apply_discount', 'Бул турга скидка коюу')}
                              >
                                <Plus size={12} className="text-amber-500" />
                                <span>{t('th_apply_discount', 'Скидка коюу')}</span>
                              </button>
                            )}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(tour)}
                              title={
                                tour.is_active
                                  ? (adminLang === 'ru' ? 'Нажмите, чтобы сделать тур неактивным (скрыть с сайта)' : 'Басып өчүрүү (Жигерсиз кылуу)')
                                  : (adminLang === 'ru' ? 'Нажмите, чтобы активировать тур (опубликовать)' : 'Басып активдештирүү (сайтта чыгаруу)')
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer select-none hover:shadow-xs ${
                                tour.is_active
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                              }`}
                            >
                              <span className={`w-2 h-2 rounded-full ${tour.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                              {tour.is_active ? t('status_active', 'Активдүү') : (adminLang === 'ru' ? 'Неактивен' : adminLang === 'tr' ? 'Pasif' : 'Жигерсиз')}
                            </button>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end items-center gap-1.5">
                              <button
                                onClick={() => openEditForm(tour)}
                                title={t('btn_edit', 'Оңдоо')}
                                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 transition shadow-2xs"
                              >
                                <Pencil size={15} />
                              </button>
                              <Link
                                to={`/admin/tours/details?tourId=${tour.id}`}
                                title={t('nav_route_details', 'Толук маалыматы жана күндөр программасы')}
                                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-800 transition shadow-2xs"
                              >
                                <FileText size={15} />
                              </Link>

                              <Link
                                to={`/admin/tours/details?tourId=${tour.id}`}
                                title={t('details_map_tab', 'Интерактивдүү Маршрут & Карта')}
                                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition shadow-2xs"
                              >
                                <Map size={15} className="text-emerald-600" />
                              </Link>

                              <button
                                type="button"
                                onClick={() => openEditForm(tour)}
                                title={t('th_dates_btn', 'Даталарды башкаруу')}
                                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#f8d671] hover:bg-[#f8d671]/20 transition"
                              >
                                <CalendarDays size={14} className="text-[#df8a3c]" />
                                {t('th_dates_btn', 'Даталар')}
                              </button>

                              <button
                                onClick={() => handleDelete(tour)}
                                disabled={deletingId === tour.id}
                                title={t('btn_delete', 'Өчүрүү')}
                                className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition shadow-2xs disabled:opacity-50"
                              >
                                {deletingId === tour.id ? (
                                  <Loader2 size={15} className="animate-spin text-rose-600" />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>

      {/* ══════════════════════════════════════════
           QUICK DISCOUNT MODAL
      ══════════════════════════════════════════ */}
      {discountModalTour && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-lg">
                  🔥
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-900">
                    {t('modal_discount_title', 'Турду скидкага коюу')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {discountModalTour.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDiscountModalTour(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="py-5 space-y-5">
              {/* Toggle Discount */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div>
                  <span className="font-bold text-sm text-slate-900 block">
                    {t('modal_discount_toggle', 'Скидканы жарыялоо')}
                  </span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    {adminLang === 'ru' ? 'Отобразится в блоке "Discounted Group Tours" на главной' : adminLang === 'tr' ? 'Ana sayfada "Discounted Group Tours" alanında gösterilir' : "Башкы беттеги 'Discounted Group Tours' бөлүмүнө чыгат"}
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={discountActiveInput}
                    onChange={(e) => setDiscountActiveInput(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>

              {discountActiveInput && (
                <>
                  {/* Preset Percent Pills */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      {t('modal_discount_percent', 'Жеңилдик пайызын тандаңыз (%):')}
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {[10, 15, 20, 25, 30].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setDiscountPercentInput(pct)}
                          className={`py-2 text-xs font-extrabold rounded-xl border transition ${
                            Number(discountPercentInput) === pct
                              ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Percent Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {adminLang === 'ru' ? 'Или введите другой процент:' : adminLang === 'tr' ? 'Veya başka yüzde yazın:' : 'Же башка пайыз жазыңыз:'}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="90"
                        value={discountPercentInput}
                        onChange={(e) => setDiscountPercentInput(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-amber-500 pr-10"
                        placeholder="20"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                        %
                      </span>
                    </div>
                  </div>

                  {/* Live Price Calculator Summary */}
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>{t('modal_original_price', 'Баштапкы баасы:')}</span>
                      <span className="line-through font-semibold">
                        ${Number(discountModalTour.price).toLocaleString()} {discountModalTour.currency}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-emerald-700 font-medium">
                      <span>{t('label_savings', 'Кардар үнөмдөйт:')}:</span>
                      <span className="font-bold">
                        -${(Number(discountModalTour.price) * (Number(discountPercentInput || 0) / 100)).toFixed(0)} {discountModalTour.currency}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-amber-500/20 flex justify-between items-baseline">
                      <span className="text-xs font-bold text-slate-900">
                        {t('modal_discounted_price', 'Жаңы скидкалуу баасы:')}
                      </span>
                      <span className="text-xl font-extrabold text-amber-600">
                        ${(Number(discountModalTour.price) * (1 - Number(discountPercentInput || 0) / 100)).toFixed(0)}{' '}
                        <span className="text-xs font-semibold text-slate-600">
                          {discountModalTour.currency} / person
                        </span>
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
              {discountModalTour.is_discounted ? (
                <button
                  type="button"
                  onClick={() => handleSaveDiscount(false)}
                  disabled={discountSaving}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline disabled:opacity-50"
                >
                  {t('modal_remove_discount', 'Скидканы токтотуу')}
                </button>
              ) : (
                <span className="text-xs text-slate-400">
                  {adminLang === 'ru' ? 'Изменения применятся сразу' : adminLang === 'tr' ? 'Değişiklikler anında uygulanır' : 'Өзгөртүүлөр дароо колдонулат'}
                </span>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setDiscountModalTour(null)}
                  disabled={discountSaving}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  {t('btn_cancel', 'Жокко чыгаруу')}
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveDiscount()}
                  disabled={discountSaving}
                  className="px-5 py-2 rounded-full bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 shadow-sm transition disabled:opacity-50"
                >
                  {discountSaving ? t('btn_saving', 'Сакталууда...') : t('modal_save_discount', 'Сактоо')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
