import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL } from '../../config/api'
import {
  CalendarCheck,
  RefreshCw,
  Users,
  Phone,
  Mail,
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Compass,
  DollarSign,
  Search,
  Trash2,
  Save,
  Send,
  StickyNote,
} from 'lucide-react'
import { exportBookingsToExcel } from '../../utils/excelExport'

const API_URL = API_BASE_URL

const CRM_STATUSES = [
  {
    key: 'pending',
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
    label: 'Ырасталды / Төлөндү',
    shortLabel: 'Ырасталды',
    emoji: '🟢',
    color: 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100',
    activeColor: 'bg-emerald-600 text-white border-emerald-700 shadow-sm',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    key: 'cancelled',
    label: 'Жокко чыгарылды',
    shortLabel: 'Жокко',
    emoji: '🔴',
    color: 'bg-rose-50 text-rose-900 border-rose-200 hover:bg-rose-100',
    activeColor: 'bg-rose-600 text-white border-rose-700 shadow-sm',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
]

function getStatusMeta(statusKey) {
  return CRM_STATUSES.find((s) => s.key === statusKey) || CRM_STATUSES[0]
}

function formatDate(value) {
  if (!value) return 'Көрсөтүлгөн эмес'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('ru-RU')
}

export default function AdminBookingsPage() {
  const navigate = useNavigate()
  const { t } = useAdminLang()

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Local draft admin notes per booking
  const [adminNotesDraft, setAdminNotesDraft] = useState({})
  const [savingNoteId, setSavingNoteId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const loadBookings = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/bookings/`, {
        credentials: 'include',
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error('Брондоолор жүктөлбөдү.')
      }

      const data = await response.json()
      const list = Array.isArray(data) ? data : []
      setBookings(list)

      // Initialize notes draft map
      const initialNotes = {}
      list.forEach((b) => {
        initialNotes[b.id] = b.admin_notes || ''
      })
      setAdminNotesDraft(initialNotes)
    } catch (err) {
      setError(err.message || 'Бекенд байланышы орнотулбады.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  async function updateStatus(bookingId, status) {
    setUpdatingId(bookingId)
    setError('')
    setNotice('')

    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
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

      if (!response.ok) {
        throw new Error(data.detail || 'Статус жаңыланбады.')
      }

      const meta = getStatusMeta(status)
      if (status === 'confirmed') {
        const targetBooking = bookings.find((b) => b.id === bookingId)
        if (targetBooking?.email) {
          setNotice(
            `Буйрутма #${bookingId}: «${meta.label}» статусуна өзгөртүлдү. Кардардын почтасына (${targetBooking.email}) кабыл алуу каты жөнөтүлдү! ✉️`
          )
        } else {
          setNotice(`Буйрутма #${bookingId}: «${meta.label}» статусуна өзгөртүлдү.`)
        }
      } else {
        setNotice(`Буйрутма #${bookingId}: «${meta.label}» статусуна өзгөртүлдү.`)
      }

      await loadBookings()
    } catch (err) {
      setError(err.message || 'Иш-аракет ишке ашкан жок.')
    } finally {
      setUpdatingId(null)
    }
  }

  async function saveAdminNote(bookingId) {
    setSavingNoteId(bookingId)
    setError('')
    setNotice('')

    try {
      const note = adminNotesDraft[bookingId] || ''
      const response = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: note }),
      })

      if (!response.ok) {
        throw new Error('Эскертүү сакталбады.')
      }

      setNotice(`Буйрутма #${bookingId}: Админ эскертүүсү ийгиликтүү сакталды! 📝`)
      await loadBookings()
    } catch (err) {
      setError(err.message || 'Эскертүүнү сактоодо ката чыкты.')
    } finally {
      setSavingNoteId(null)
    }
  }

  async function deleteBooking(bookingId) {
    if (!window.confirm(`Буйрутма #${bookingId} өчүрүлсүнбү? Бул аракетти артка кайтаруу мүмкүн эмес.`)) {
      return
    }

    setDeletingId(bookingId)
    setError('')
    setNotice('')

    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Буйрутма өчүрүлбөдү.')
      }

      setNotice(`Буйрутма #${bookingId} базадан ийгиликтүү өчүрүлдү. 🗑️`)
      await loadBookings()
    } catch (err) {
      setError(err.message || 'Өчүрүүдө ката чыкты.')
    } finally {
      setDeletingId(null)
    }
  }

  const query = searchQuery.trim().toLowerCase()
  const filteredBookings = bookings.filter((b) => {
    if (filterStatus !== 'all' && b.status !== filterStatus) return false
    if (!query) return true

    const fullName = `${b.first_name || ''} ${b.last_name || ''}`.toLowerCase()
    const phone = (b.phone || '').toLowerCase()
    const email = (b.email || '').toLowerCase()
    const tourTitle = (b.tour_title || '').toLowerCase()
    const msg = (b.message || '').toLowerCase()
    const note = (b.admin_notes || '').toLowerCase()

    return (
      fullName.includes(query) ||
      phone.includes(query) ||
      email.includes(query) ||
      tourTitle.includes(query) ||
      msg.includes(query) ||
      note.includes(query)
    )
  })

  const stats = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    contacted: bookings.filter((b) => b.status === 'contacted').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
  }

  return (
    <div className="space-y-6 font-sans-brand min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm min-w-0">
        <div className="min-w-0">
          <span className="tag-pill-light mb-2">
            <CalendarCheck size={12} className="text-gray-700" />
            {t('bookings_crm_center', 'CRM & Брондоо борбору')}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('bookings_orders_title', 'Кардарлардын буйрутмалары')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {t('bookings_orders_sub', 'Сайттан түшкөн бардык тур брондоолору, CRM статустары жана кардарлар менен байланыш')}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={loadBookings}
            disabled={loading}
            className="flex-1 sm:flex-initial justify-center btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-60 whitespace-nowrap"
            title={t('btn_refresh', 'Жаңылоо')}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {t('btn_refresh', 'Жаңылоо')}
          </button>

          <button
            onClick={() => exportBookingsToExcel(filteredBookings)}
            disabled={filteredBookings.length === 0}
            className="flex-1 sm:flex-initial justify-center btn-pill-dark text-xs py-2 px-4 sm:px-5 disabled:opacity-60 whitespace-nowrap"
          >
            <FileSpreadsheet size={15} />
            {t('bookings_export_xlsx', 'Excel ге жүктөө (.xlsx)')}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}

      {/* CRM Stats Summary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <button
          onClick={() => setFilterStatus('all')}
          className={`rounded-2xl border p-4 text-left transition ${
            filterStatus === 'all'
              ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">
            {t('bookings_all', 'Бардык буйрутмалар')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.all}</p>
        </button>

        <button
          onClick={() => setFilterStatus('pending')}
          className={`rounded-2xl border p-4 text-left transition ${
            filterStatus === 'pending'
              ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
              : 'border-amber-200/80 bg-amber-50/50 hover:bg-amber-100/60'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 opacity-90">
            <span>🟡</span> {t('crm_status_pending', 'Жаңы (карала элек)')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.pending}</p>
        </button>

        <button
          onClick={() => setFilterStatus('contacted')}
          className={`rounded-2xl border p-4 text-left transition ${
            filterStatus === 'contacted'
              ? 'border-sky-600 bg-sky-600 text-white shadow-sm'
              : 'border-sky-200/80 bg-sky-50/50 hover:bg-sky-100/60'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 opacity-90">
            <span>🔵</span> {t('crm_status_contacted', 'Байланышылды')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.contacted}</p>
        </button>

        <button
          onClick={() => setFilterStatus('confirmed')}
          className={`rounded-2xl border p-4 text-left transition ${
            filterStatus === 'confirmed'
              ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
              : 'border-emerald-200/80 bg-emerald-50/50 hover:bg-emerald-100/60'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 opacity-90">
            <span>🟢</span> {t('crm_status_confirmed', 'Ырасталды / Төлөндү')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.confirmed}</p>
        </button>

        <button
          onClick={() => setFilterStatus('cancelled')}
          className={`rounded-2xl border p-4 text-left transition ${
            filterStatus === 'cancelled'
              ? 'border-rose-600 bg-rose-600 text-white shadow-sm'
              : 'border-rose-200/80 bg-rose-50/50 hover:bg-rose-100/60'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 opacity-90">
            <span>🔴</span> {t('crm_status_cancelled', 'Жокко чыгарылды')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.cancelled}</p>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('bookings_search_placeholder', 'Аты, телефону, email же тур боюнча издөө...')}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-slate-900 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
          <span>{t('search_found', 'Табылды')}: <strong className="text-gray-900">{filteredBookings.length}</strong> {t('items_orders', 'буйрутма')}</span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-rose-600 hover:underline cursor-pointer ml-1"
            >
              {t('btn_clear', 'Тазалоо')}
            </button>
          )}
        </div>
      </div>

      {/* Bookings List */}
      <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-8 text-center text-sm text-gray-500">Жүктөлүүдө...</p>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarCheck size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="font-bold text-gray-800">Бул категорияда буйрутма табылган жок.</p>
            <p className="text-xs text-gray-400 mt-1">Издөө сөзүн же фильтрди өзгөртүп көрүңүз.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredBookings.map((booking) => {
              const currentMeta = getStatusMeta(booking.status)
              const cleanPhone = (booking.phone || '').replace(/[^0-9]/g, '')
              const waText = encodeURIComponent(
                `Саламатсызбы, ${booking.first_name}! Мен Elaman Travel компаниясынан байланышып жатам. Сиздин «${
                  booking.tour_title || 'тур'
                }» боюнча берген буйрутмаңыз кабыл алынды.`
              )

              return (
                <article key={booking.id} className="p-6 transition hover:bg-gray-50/50 space-y-4">
                  {/* Header Row */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                          Буйрутма #{booking.id}
                        </span>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-400">
                          {booking.created_at ? new Date(booking.created_at).toLocaleString('ru-RU') : ''}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-gray-900">
                        {booking.first_name} {booking.last_name}
                      </h3>

                      {/* Tour Title Tag */}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 border border-gray-200">
                          <Compass size={13} className="text-gray-600" />
                          {booking.tour_title || `Тур #${booking.tour_id}`}
                        </span>

                        {booking.total_amount ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <DollarSign size={13} />
                            Жалпы: ${booking.total_amount}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-600 font-medium">
                        <a href={`tel:${booking.phone}`} className="inline-flex items-center gap-1.5 hover:text-black">
                          <Phone size={13} className="text-gray-400" />
                          {booking.phone}
                        </a>
                        {booking.email && (
                          <a href={`mailto:${booking.email}`} className="inline-flex items-center gap-1.5 hover:text-black underline">
                            <Mail size={13} className="text-gray-400" />
                            {booking.email}
                          </a>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={13} className="text-gray-400" />
                          {booking.people_count ?? 1} киши
                        </span>
                      </div>
                    </div>

                    {/* Current Status Badge + Delete Button */}
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${currentMeta.badgeClass}`}>
                        <span>{currentMeta.emoji}</span>
                        {currentMeta.label}
                      </span>

                      <button
                        type="button"
                        onClick={() => deleteBooking(booking.id)}
                        disabled={deletingId === booking.id}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Буйрутманы өчүрүү"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Travel details & Client Message */}
                  <div className="grid gap-3 sm:grid-cols-2 rounded-2xl bg-gray-50 p-4 border border-gray-100 text-xs">
                    <div>
                      <span className="text-gray-400 font-medium block">Тандалган саякат күнү:</span>
                      <span className="font-bold text-gray-800 mt-0.5 block">{formatDate(booking.preferred_date)}</span>
                    </div>

                    {booking.message && (
                      <div>
                        <span className="text-gray-400 font-medium block">Кардардын билдирүүсү / каалоосу:</span>
                        <span className="text-gray-700 mt-0.5 block italic font-medium whitespace-pre-wrap">{booking.message}</span>
                      </div>
                    )}
                  </div>

                  {/* CRM Status Controls: 1-Click Interactive Buttons */}
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        CRM Статусун алмаштыруу (1-клик):
                      </span>
                      {updatingId === booking.id && (
                        <span className="text-[11px] font-semibold text-indigo-600 animate-pulse">
                          Жаңыланууда жана кат жөнөтүлүүдө...
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {CRM_STATUSES.map((statusItem) => {
                        const isActive = booking.status === statusItem.key
                        return (
                          <button
                            key={statusItem.key}
                            type="button"
                            disabled={updatingId === booking.id}
                            onClick={() => updateStatus(booking.id, statusItem.key)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                              isActive
                                ? statusItem.activeColor
                                : `${statusItem.color} opacity-85 hover:opacity-100`
                            }`}
                          >
                            <span>{statusItem.emoji}</span>
                            <span>{statusItem.shortLabel}</span>
                            {statusItem.key === 'confirmed' && !isActive && (
                              <span className="text-[10px] font-normal opacity-75">(+почта)</span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Admin Internal Notes (CRM Notes) */}
                  <div className="rounded-2xl border border-amber-200/60 bg-amber-50/30 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                        <StickyNote size={13} className="text-amber-700" />
                        Админдин ички эскертүүсү (CRM Note)
                      </label>
                      <button
                        type="button"
                        disabled={savingNoteId === booking.id}
                        onClick={() => saveAdminNote(booking.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50 transition cursor-pointer"
                      >
                        <Save size={12} />
                        {savingNoteId === booking.id ? 'Сакталууда...' : 'Сактоо'}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={adminNotesDraft[booking.id] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value
                        setAdminNotesDraft((prev) => ({ ...prev, [booking.id]: val }))
                      }}
                      placeholder="Мисалы: WhatsApp'тан сүйлөштүк, $100 аванс алынды, эртең 14:00дө кайра чалуу..."
                      className="w-full text-xs px-3 py-2 rounded-xl border border-amber-200 bg-white focus:border-amber-500 outline-none transition"
                    />
                  </div>

                  {/* Quick Contact Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {booking.phone && (
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition"
                        >
                          <MessageCircle size={13} className="text-emerald-600" />
                          <span>WhatsApp аркылуу жазуу</span>
                        </a>
                      )}

                      {booking.phone && (
                        <a
                          href={`tel:${booking.phone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200 transition"
                        >
                          <Phone size={13} className="text-gray-600" />
                          <span>Түз чалуу</span>
                        </a>
                      )}

                      {booking.email && (
                        <a
                          href={`mailto:${booking.email}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 transition"
                        >
                          <Mail size={13} className="text-blue-600" />
                          <span>Email жазуу</span>
                        </a>
                      )}
                    </div>

                    <span className="text-[11px] text-gray-400">
                      ID: #{booking.id}
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
