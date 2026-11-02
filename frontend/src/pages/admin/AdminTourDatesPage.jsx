import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL } from '../../config/api'
import {
  ArrowLeft,
  Plus,
  Trash2,
  RefreshCw,
  Calendar,
  CalendarDays,
  Info,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from 'lucide-react'

const API_URL = API_BASE_URL

export default function AdminTourDatesPage() {
  const navigate = useNavigate()
  const { t, adminLang } = useAdminLang()
  const [searchParams, setSearchParams] = useSearchParams()
  const tourIdParam = searchParams.get('tourId')

  const [tours, setTours] = useState([])
  const [selectedTourId, setSelectedTourId] = useState(tourIdParam || '')
  const [departures, setDepartures] = useState([])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isActiveDeparture, setIsActiveDeparture] = useState(true)

  const [loadingTours, setLoadingTours] = useState(true)
  const [loadingDepartures, setLoadingDepartures] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // 1. Session check & Load all tours
  useEffect(() => {
    let active = true

    async function initialize() {
      setLoadingTours(true)
      try {
        const sessionResponse = await fetch(`${API_URL}/admin/me`, {
          credentials: 'include',
        })

        if (!sessionResponse.ok) {
          navigate('/admin/login', { replace: true, state: { from: '/admin/tours/dates' } })
          return
        }

        const toursResponse = await fetch(`${API_URL}/tours/`, {
          credentials: 'include',
        })

        if (!toursResponse.ok) {
          throw new Error('Турлар тизмесин жүктөө ишке ашкан жок.')
        }

        const toursData = await toursResponse.json()
        const toursList = Array.isArray(toursData) ? toursData : []

        if (active) {
          setTours(toursList)
          // If a tourId is already in URL, use it; otherwise pick the first tour
          if (tourIdParam && toursList.some((t) => String(t.id) === String(tourIdParam))) {
            setSelectedTourId(String(tourIdParam))
          } else if (toursList.length > 0 && !tourIdParam) {
            setSelectedTourId(String(toursList[0].id))
            setSearchParams({ tourId: String(toursList[0].id) })
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Сервер менен байланыш түзүлбөдү.')
      } finally {
        if (active) setLoadingTours(false)
      }
    }

    initialize()

    return () => {
      active = false
    }
  }, [navigate, tourIdParam, setSearchParams])

  // Sync selectedTourId when URL changes
  useEffect(() => {
    if (tourIdParam && tourIdParam !== selectedTourId) {
      setSelectedTourId(tourIdParam)
    }
  }, [tourIdParam, selectedTourId])

  // 2. Load Departures for the selected tour
  const loadDepartures = useCallback(async (tourIdToLoad) => {
    if (!tourIdToLoad) {
      setDepartures([])
      return
    }

    setLoadingDepartures(true)
    setError('')

    try {
      const datesResponse = await fetch(`${API_URL}/tours/${tourIdToLoad}/departures/`, {
        credentials: 'include',
      })

      if (datesResponse.status === 401) {
        navigate('/admin/login', { replace: true, state: { from: `/admin/tours/dates?tourId=${tourIdToLoad}` } })
        return
      }

      if (!datesResponse.ok) {
        throw new Error('Турдун чыгуу даталарын жүктөө мүмкүн болбоду.')
      }

      const datesData = await datesResponse.json()
      setDepartures(Array.isArray(datesData) ? datesData : [])
    } catch (err) {
      setError(err.message || 'Даталарды жүктөөдө ката чыкты.')
    } finally {
      setLoadingDepartures(false)
    }
  }, [navigate])

  useEffect(() => {
    if (selectedTourId) {
      loadDepartures(selectedTourId)
    }
  }, [selectedTourId, loadDepartures])

  const selectedTour = tours.find((t) => String(t.id) === String(selectedTourId))

  // Auto-fill end date based on tour duration_days
  function autoFillEndDate() {
    if (!startDate || !selectedTour?.duration_days) return
    const start = new Date(startDate)
    // duration_days: e.g. 1-day tour starts and ends on same day, 3-day tour is start + 2 days
    const daysToAdd = Math.max(0, Number(selectedTour.duration_days) - 1)
    const end = new Date(start)
    end.setDate(end.getDate() + daysToAdd)
    const yyyy = end.getFullYear()
    const mm = String(end.getMonth() + 1).padStart(2, '0')
    const dd = String(end.getDate()).padStart(2, '0')
    setEndDate(`${yyyy}-${mm}-${dd}`)
  }

  // Handle tour change in dropdown
  function handleTourSelect(newTourId) {
    setSelectedTourId(newTourId)
    setSearchParams({ tourId: newTourId })
    setError('')
    setNotice('')
    setStartDate('')
    setEndDate('')
  }

  // Add new departure
  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (!selectedTourId) {
      setError('Сураныч, алгач турду тандаңыз.')
      return
    }

    if (!startDate || !endDate) {
      setError('Башталуу жана аяктоо даталарын толук көрсөтүңүз.')
      return
    }

    if (endDate < startDate) {
      setError('Аяктоо датасы башталуу датасынан мурда боло албайт.')
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`${API_URL}/tours/${selectedTourId}/departures/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_date: startDate,
          end_date: endDate,
          is_active: isActiveDeparture,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Чыгуу датасын сактоо ишке ашкан жок.')
      }

      setStartDate('')
      setEndDate('')
      setNotice('Жаңы чыгуу датасы ийгиликтүү кошулду жана сакталды.')
      await loadDepartures(selectedTourId)
    } catch (err) {
      setError(err.message || 'Амал аткарылбай калды.')
    } finally {
      setSaving(false)
    }
  }

  // Delete departure
  async function handleDelete(departureId) {
    if (!window.confirm('Бул чыгуу датасын график тизмесинен өчүрүүнү каалайсызбы?')) return

    setError('')
    setNotice('')

    try {
      const response = await fetch(`${API_URL}/tours/${selectedTourId}/departures/${departureId}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Датаны өчүрүү мүмкүн болбоду.')
      }

      setNotice('Чыгуу датасы ийгиликтүү өчүрүлдү.')
      await loadDepartures(selectedTourId)
    } catch (err) {
      setError(err.message || 'Өчүрүү учурунда ката чыкты.')
    }
  }

  function formatDate(value) {
    if (!value) return '-'
    const [year, month, day] = value.split('-')
    const months = {
      ky: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
      ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
      tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
    }
    const mIdx = parseInt(month, 10) - 1
    const list = months[adminLang] || months.ky
    const mName = list[mIdx] || month
    return `${parseInt(day, 10)}-${mName} ${year}`
  }

  function calculateDaysSpan(startStr, endStr) {
    if (!startStr || !endStr) return ''
    const d1 = new Date(startStr)
    const d2 = new Date(endStr)
    const diffTime = d2.getTime() - d1.getTime()
    const diffDays = Math.round(diffTime / (1000 * 3600 * 24)) + 1
    const unit = t('unit_days', 'күн')
    return diffDays > 0 ? `${diffDays} ${unit}` : ''
  }

  return (
    <div className="space-y-6 max-w-5xl w-full min-w-0">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm">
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
              {t('dates_badge', 'Календардык график')}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('dates_title', 'Группалык турлардын чыгуу даталары')}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
            {t('dates_sub', 'Сайттын кардарлары брондоо жасоодо тандай турган расмий чыгуу жана аяктоо даталары')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (selectedTourId) loadDepartures(selectedTourId)
          }}
          disabled={loadingDepartures || loadingTours}
          className="btn-pill-outline text-xs py-2 px-4 disabled:opacity-60 w-full sm:w-auto justify-center whitespace-nowrap"
        >
          <RefreshCw size={13} className={loadingDepartures || loadingTours ? 'animate-spin' : ''} />
          {t('btn_refresh', 'Жаңылоо')}
        </button>
      </div>

      {/* Explanatory Guide Box */}
      <div className="rounded-2xl sm:rounded-3xl border border-sky-100 bg-sky-50/70 p-4 sm:p-6 text-sky-950 shadow-xs">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-2xl bg-sky-100 text-sky-800 shrink-0 mt-0.5">
            <Info size={20} />
          </div>
          <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
            <h4 className="font-bold text-sky-900 text-sm">
              💡 {adminLang === 'ru' ? 'Для чего нужен этот раздел и как он работает?' : adminLang === 'tr' ? 'Bu bölüm ne işe yarar ve nasıl çalışır?' : 'Бул бөлүм эмне үчүн керек жана кандай иштейт?'}
            </h4>
            <p className="text-sky-800">
              {adminLang === 'ru'
                ? 'В групповых турах путешественники выезжают фиксированными группами. Здесь вы задаете официальные даты начала и завершения выездов для бронирования на сайте.'
                : adminLang === 'tr'
                ? 'Grup turlarında seyahat edenler belirlenen tarihlerde birlikte hareket eder. Buradan sitede rezervasyonda seçilecek çıkış ve dönüş tarihlerini belirlersiniz.'
                : 'Группалык турларга саякатчылар алдын ала белгиленген топ менен чогуу чыгышат. Бул жерден кардарлар сайттан тандай турган башталуу жана аяктоо даталарын кошсоңуз болот.'}
            </p>
          </div>
        </div>
      </div>

      {/* Alert Notices */}
      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Tour Selector Card */}
      <div className="rounded-2xl sm:rounded-3xl border border-gray-200 bg-white p-4 sm:p-7 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label htmlFor="tour-select" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              1. {t('dates_select_tour', 'Дата кошуу үчүн турду тандаңыз:')}
            </label>
            <p className="text-xs text-gray-500">
              {adminLang === 'ru' ? 'Выберите тур из списка для управления его датами' : adminLang === 'tr' ? 'Tarihlerini yönetmek için listeden bir tur seçin' : 'Тизмеден керектүү турду тандасаңыз, анын бардык чыгуу даталары жүктөлөт'}
            </p>
          </div>

          {selectedTour && (
            <Link
              to={`/admin/tours/details?tourId=${selectedTour.id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition"
            >
              {t('nav_route_details', 'Маршрут жана деталдарын оңдоо')}
              <ExternalLink size={13} />
            </Link>
          )}
        </div>

        {loadingTours ? (
          <div className="py-4 text-center text-xs text-gray-500 font-medium">
            {t('tours_loading', 'Турлар жүктөлүүдө...')}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3 items-center">
            <div className="md:col-span-2">
              <select
                id="tour-select"
                value={selectedTourId}
                onChange={(e) => handleTourSelect(e.target.value)}
                className="w-full rounded-2xl border border-gray-300 bg-gray-50/70 px-4 py-3 text-sm font-semibold text-gray-900 outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition"
              >
                {tours.map((tour) => (
                  <option key={tour.id} value={tour.id}>
                    {tour.title} ({tour.duration_days} {t('unit_days', 'күн')}) — ${tour.price} {tour.currency || 'USD'}
                  </option>
                ))}
              </select>
            </div>

            {selectedTour && (
              <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-gray-500 block">{t('th_duration', 'Узактыгы')}:</span>
                  <span className="font-bold text-gray-900 flex items-center gap-1">
                    <Clock size={12} className="text-amber-600" />
                    {selectedTour.duration_days} {t('unit_days', 'күн')}
                  </span>
                </div>
                <div className="text-xs">
                  <span className="text-gray-500 block">{t('th_price', 'Баасы')}:</span>
                  <span className="font-bold text-gray-900">
                    ${selectedTour.price} {selectedTour.currency || 'USD'}
                  </span>
                </div>
                <div className="text-xs text-right">
                  <span className="text-gray-500 block">{t('th_status', 'Статус')}:</span>
                  <span className={`inline-block px-2 py-0.5 rounded-full font-bold text-[11px] ${selectedTour.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                    {selectedTour.is_active ? t('status_active', 'Активдүү') : t('status_inactive', 'Өчүк')}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Date Addition Form */}
      {selectedTour && (
        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl sm:rounded-3xl border border-gray-200 bg-white p-4 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <h3 className="text-base font-bold font-heading text-gray-900">
                2. {t('dates_add_date', 'Жаңы чыгуу датасын кошуу')}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {adminLang === 'ru' ? 'Выбранный тур:' : adminLang === 'tr' ? 'Seçilen tur:' : 'Тандалган тур:'} <strong className="text-gray-800">{selectedTour.title}</strong>
              </p>
            </div>

            {selectedTour.duration_days && startDate && (
              <button
                type="button"
                onClick={autoFillEndDate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100 transition"
              >
                <Sparkles size={13} className="text-amber-600" />
                +{selectedTour.duration_days} {t('unit_days', 'күн')}
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              {t('dates_th_start', 'Башталуу датасы (Чыгуу күнү)')}
              <input
                type="date"
                required
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value)
                  if (!endDate && selectedTour?.duration_days) {
                    const start = new Date(event.target.value)
                    const daysToAdd = Math.max(0, Number(selectedTour.duration_days) - 1)
                    const end = new Date(start)
                    end.setDate(end.getDate() + daysToAdd)
                    const yyyy = end.getFullYear()
                    const mm = String(end.getMonth() + 1).padStart(2, '0')
                    const dd = String(end.getDate()).padStart(2, '0')
                    setEndDate(`${yyyy}-${mm}-${dd}`)
                  }
                }}
                className="mt-1.5 w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
              />
            </label>

            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              {t('dates_th_end', 'Аяктоо датасы (Кайтуу күнү)')}
              <input
                type="date"
                required
                min={startDate || undefined}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-700">
              <input
                type="checkbox"
                checked={isActiveDeparture}
                onChange={(e) => setIsActiveDeparture(e.target.checked)}
                className="w-4 h-4 rounded text-black focus:ring-black accent-black"
              />
              {adminLang === 'ru' ? 'Дата активна (видна на сайте)' : adminLang === 'tr' ? 'Tarih aktif (sitede görünür)' : 'Дата активдүү (Сайтта кардарларга көрүнөт)'}
            </label>

            <button
              type="submit"
              disabled={saving}
              className="btn-pill-dark text-xs py-2.5 px-6 disabled:opacity-60"
            >
              <Plus size={16} />
              {saving ? t('btn_saving', 'Сакталууда...') : t('btn_add', 'Дата аралыгын кошуу')}
            </button>
          </div>
        </form>
      )}

      {/* Departures List Section */}
      <section className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 sm:px-6 py-4 bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white border border-slate-200 text-slate-800">
              <CalendarDays size={18} />
            </div>
            <div>
              <h3 className="font-bold font-heading text-slate-900 text-sm sm:text-base">
                {adminLang === 'ru' ? 'Зарегистрированные даты выездов' : adminLang === 'tr' ? 'Kayıtlı Çıkış Tarihleri' : 'Катталган чыгуу даталары'} ({departures.length})
              </h3>
              <p className="text-xs text-slate-500">
                {selectedTour ? selectedTour.title : (adminLang === 'ru' ? 'Тур не выбран' : adminLang === 'tr' ? 'Tur seçilmedi' : 'Тур тандалган жок')}
              </p>
            </div>
          </div>

          <span className="text-xs text-slate-500">
            {adminLang === 'ru' ? 'Всего:' : adminLang === 'tr' ? 'Toplam:' : 'Бардыгы:'} <strong className="text-slate-900">{departures.length}</strong>
          </span>
        </div>

        {loadingDepartures ? (
          <div className="p-10 text-center text-sm text-slate-500 font-medium">
            <RefreshCw size={20} className="animate-spin mx-auto mb-2 text-slate-400" />
            {adminLang === 'ru' ? 'Загрузка дат...' : adminLang === 'tr' ? 'Tarihler yükleniyor...' : 'Даталар жүктөлүүдө...'}
          </div>
        ) : departures.length === 0 ? (
          <div className="p-8 sm:p-12 text-center text-slate-500 space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Calendar size={24} />
            </div>
            <p className="font-semibold text-slate-800 text-sm">
              {adminLang === 'ru' ? 'Для этого тура пока нет добавленных дат выезда' : adminLang === 'tr' ? 'Bu tur için henüz çıkış tarihi eklenmedi' : 'Бул тур үчүн азырынча чыгуу датасы кошула элек'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {adminLang === 'ru' ? 'Используйте форму выше, чтобы добавить интервал дат выезда.' : adminLang === 'tr' ? 'Çıkış tarih aralığı eklemek için yukarıdaki formu kullanın.' : 'Жогорудагы форма аркылуу сапардын башталуу жана аяктоо даталарын көрсөтүп кошуңуз.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {departures.map((departure, idx) => {
              const spanText = calculateDaysSpan(departure.start_date, departure.end_date)
              return (
                <div
                  key={departure.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6 sm:py-4.5 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900 text-sm sm:text-base">
                          🗓️ {formatDate(departure.start_date)} – {formatDate(departure.end_date)}
                        </p>
                        {spanText && (
                          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            {spanText}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                            departure.is_active
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              departure.is_active ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {departure.is_active
                            ? (adminLang === 'ru' ? 'Активна' : adminLang === 'tr' ? 'Aktif' : 'Активдүү')
                            : (adminLang === 'ru' ? 'Отключена' : adminLang === 'tr' ? 'Kapalı' : 'Өчүк')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(departure.id)}
                    title={t('btn_delete', 'Өчүрүү')}
                    className="p-2 sm:p-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition shadow-2xs flex items-center gap-1.5 text-xs font-bold"
                  >
                    <Trash2 size={15} />
                    <span className="hidden sm:inline">{t('btn_delete', 'Өчүрүү')}</span>
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
