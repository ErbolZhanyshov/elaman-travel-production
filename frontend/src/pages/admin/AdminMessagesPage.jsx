import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL } from '../../config/api'
import {
  MessageSquare,
  RefreshCw,
  Mail,
  Phone,
  Clock,
  User,
  CheckCircle2,
  Download,
  Search,
  Trash2,
  Save,
  MessageCircle,
  StickyNote,
} from 'lucide-react'
import { exportInquiriesToExcel } from '../../utils/excelExport'

const API_URL = API_BASE_URL

const CRM_MESSAGE_STATUSES = [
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
    label: 'Ырасталды / Төлөндү',
    shortLabel: 'Ырасталды',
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

function getMessageStatusMeta(statusKey) {
  return CRM_MESSAGE_STATUSES.find((s) => s.key === statusKey) || CRM_MESSAGE_STATUSES[0]
}

export default function AdminMessagesPage() {
  const { t } = useAdminLang()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [adminNotesDraft, setAdminNotesDraft] = useState({})
  const [savingNoteId, setSavingNoteId] = useState(null)

  const navigate = useNavigate()

  const loadMessages = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/private-inquiries/`, { credentials: 'include' })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.detail || 'Билдирүүлөр жүктөлбөдү.')
      const list = Array.isArray(data) ? data : []
      setMessages(list)

      const initialNotes = {}
      list.forEach((m) => {
        initialNotes[m.id] = m.admin_notes || ''
      })
      setAdminNotesDraft(initialNotes)
    } catch (e) {
      setError(e.message || 'Бекенд байланышы орнотулбады.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadMessages()
  }, [loadMessages])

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

      const meta = getMessageStatusMeta(status)
      setNotice(`Сурам #${id}: «${meta.label}» статусуна өзгөртүлдү.`)
      await loadMessages()
    } catch (e) {
      setError(e.message || 'Иш-аракет аткарылбады.')
    } finally {
      setUpdatingId(null)
    }
  }

  async function saveAdminNote(id) {
    setSavingNoteId(id)
    setError('')
    setNotice('')
    try {
      const note = adminNotesDraft[id] || ''
      const response = await fetch(`${API_URL}/private-inquiries/${id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_notes: note }),
      })
      if (!response.ok) throw new Error('Эскертүү сакталбады.')
      setNotice(`Сурам #${id}: Админ эскертүүсү ийгиликтүү сакталды! 📝`)
      await loadMessages()
    } catch (e) {
      setError(e.message || 'Эскертүүнү сактоодо ката чыкты.')
    } finally {
      setSavingNoteId(null)
    }
  }

  async function deleteMessage(id) {
    if (!window.confirm(`Сурам #${id} өчүрүлсүнбү? Бул аракет кайтарылбайт.`)) return
    setDeletingId(id)
    setError('')
    setNotice('')
    try {
      const response = await fetch(`${API_URL}/private-inquiries/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!response.ok) throw new Error('Билдирүү өчүрүлбөдү.')
      setNotice(`Сурам #${id} ийгиликтүү өчүрүлдү. 🗑️`)
      await loadMessages()
    } catch (e) {
      setError(e.message || 'Өчүрүүдө ката чыкты.')
    } finally {
      setDeletingId(null)
    }
  }

  const query = searchQuery.trim().toLowerCase()
  const filteredMessages = messages.filter((m) => {
    if (filterStatus !== 'all' && m.status !== filterStatus) return false
    if (!query) return true

    const fullName = `${m.first_name || ''} ${m.last_name || ''}`.toLowerCase()
    const phone = (m.phone || '').toLowerCase()
    const email = (m.email || '').toLowerCase()
    const msg = (m.message || '').toLowerCase()
    const page = (m.source_page || '').toLowerCase()
    const note = (m.admin_notes || '').toLowerCase()

    return (
      fullName.includes(query) ||
      phone.includes(query) ||
      email.includes(query) ||
      msg.includes(query) ||
      page.includes(query) ||
      note.includes(query)
    )
  })

  const stats = {
    all: messages.length,
    new: messages.filter((m) => m.status === 'new').length,
    contacted: messages.filter((m) => m.status === 'contacted').length,
    confirmed: messages.filter((m) => m.status === 'confirmed').length,
    closed: messages.filter((m) => m.status === 'closed' || m.status === 'cancelled').length,
  }

  return (
    <div className="space-y-6 font-sans-brand min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm min-w-0">
        <div className="min-w-0">
          <span className="tag-pill-light mb-2">
            <MessageSquare size={12} className="text-gray-700" />
            {t('bookings_crm_center', 'CRM & Кардарлардын билдирүүлөрү')}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {t('messages_client_title', 'Кардарлардын сурамдары')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {t('messages_client_sub', 'Сайттагы байланыш, кыялдагы тур (Dream Tour) жана суроолордон түшкөн кайрылуулар')}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => exportInquiriesToExcel(filteredMessages)}
            disabled={loading || filteredMessages.length === 0}
            className="flex-1 sm:flex-initial justify-center btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-50 whitespace-nowrap"
            title="Excel (.xlsx)"
          >
            <Download size={13} />
            {t('bookings_export_xlsx', 'Excel (.xlsx)')}
          </button>

          <button
            onClick={loadMessages}
            disabled={loading}
            className="flex-1 sm:flex-initial justify-center btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {t('btn_refresh', 'Жаңылоо')}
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
          <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">
            {t('messages_all', 'Бардык сурамдар')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.all}</p>
        </button>

        <button
          onClick={() => setFilterStatus('new')}
          className={`rounded-2xl border p-4 text-left transition ${
            filterStatus === 'new'
              ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
              : 'border-amber-200/80 bg-amber-50/50 hover:bg-amber-100/60'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 opacity-90">
            <span>🟡</span> {t('crm_status_pending', 'Жаңы (карала элек)')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.new}</p>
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
            <span>🟢</span> {t('crm_status_confirmed', 'Ырасталды')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.confirmed}</p>
        </button>

        <button
          onClick={() => setFilterStatus('closed')}
          className={`rounded-2xl border p-4 text-left transition ${
            filterStatus === 'closed'
              ? 'border-slate-700 bg-slate-700 text-white shadow-sm'
              : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 opacity-90">
            <span>🔴</span> {t('crm_status_closed', 'Жабылды / Жокко')}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-heading">{stats.closed}</p>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('messages_search_placeholder', 'Кардардын аты, телефону, email же суроосу боюнча издөө...')}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-slate-900 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
          <span>{t('search_found', 'Табылды')}: <strong className="text-gray-900">{filteredMessages.length}</strong> {t('items_inquiries', 'сурам')}</span>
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

      {/* Message List */}
      <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-8 text-sm text-slate-500 text-center">Билдирүүлөр жүктөлүүдө...</p>
        ) : filteredMessages.length === 0 ? (
          <div className="p-12 text-center">
            <Mail size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-bold text-slate-800">Азырынча мындай билдирүү жок.</p>
            <p className="mt-1 text-xs text-slate-500">
              Кардарлар сурам калтырганда бул жерге түшөт.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMessages.map((m) => {
              const currentMeta = getMessageStatusMeta(m.status)
              const cleanPhone = (m.phone || '').replace(/[^0-9]/g, '')
              const waText = encodeURIComponent(
                `Саламатсызбы, ${m.first_name || 'кардар'}! Сиздин Elaman Travel сайты аркылуу калтырган кайрылууңуз боюнча байланышып жатам.`
              )

              return (
                <article key={m.id} className="p-6 hover:bg-slate-50/70 transition-colors space-y-4">
                  {/* Header Row */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-mono text-slate-400">
                        Сурам #{m.id} · {m.created_at ? new Date(m.created_at).toLocaleString('ru-RU') : ''}
                        {m.source_page ? ` · Баракча: ${m.source_page}` : ''}
                      </p>

                      <h4 className="mt-1.5 text-base font-bold text-slate-900">
                        {[m.first_name, m.last_name].filter(Boolean).join(' ') || 'Аты көрсөтүлгөн эмес'}
                      </h4>

                      <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium">
                        {m.phone && (
                          <a
                            href={`tel:${m.phone}`}
                            className="inline-flex items-center gap-1.5 hover:text-slate-900"
                          >
                            <Phone size={13} className="text-[#df8a3c]" />
                            {m.phone}
                          </a>
                        )}
                        {m.email && (
                          <a
                            href={`mailto:${m.email}`}
                            className="inline-flex items-center gap-1.5 hover:text-slate-900 underline"
                          >
                            <Mail size={13} className="text-blue-500" />
                            {m.email}
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Status Badge + Delete Button */}
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${currentMeta.badgeClass}`}>
                        <span>{currentMeta.emoji}</span>
                        {currentMeta.label}
                      </span>

                      <button
                        type="button"
                        onClick={() => deleteMessage(m.id)}
                        disabled={deletingId === m.id}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Сурамды өчүрүү"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Message body */}
                  {m.message && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Кардардын суроосу / билдирүүсү:
                      </p>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                        {m.message}
                      </p>
                    </div>
                  )}

                  {/* CRM Status Controls: 1-Click Interactive Buttons */}
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        CRM Статусун алмаштыруу (1-клик):
                      </span>
                      {updatingId === m.id && (
                        <span className="text-[11px] font-semibold text-indigo-600 animate-pulse">
                          Жаңыланууда...
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {CRM_MESSAGE_STATUSES.map((statusItem) => {
                        const isActive = m.status === statusItem.key
                        return (
                          <button
                            key={statusItem.key}
                            type="button"
                            disabled={updatingId === m.id}
                            onClick={() => updateStatus(m.id, statusItem.key)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                              isActive
                                ? statusItem.activeColor
                                : `${statusItem.color} opacity-85 hover:opacity-100`
                            }`}
                          >
                            <span>{statusItem.emoji}</span>
                            <span>{statusItem.shortLabel}</span>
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
                        disabled={savingNoteId === m.id}
                        onClick={() => saveAdminNote(m.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50 transition cursor-pointer"
                      >
                        <Save size={12} />
                        {savingNoteId === m.id ? 'Сакталууда...' : 'Сактоо'}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={adminNotesDraft[m.id] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value
                        setAdminNotesDraft((prev) => ({ ...prev, [m.id]: val }))
                      }}
                      placeholder="Мисалы: Кардар менен сүйлөштүм, программаны жөнөттүм..."
                      className="w-full text-xs px-3 py-2 rounded-xl border border-amber-200 bg-white focus:border-amber-500 outline-none transition"
                    />
                  </div>

                  {/* Quick Contact Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {m.phone && (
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

                      {m.phone && (
                        <a
                          href={`tel:${m.phone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200 transition"
                        >
                          <Phone size={13} className="text-gray-600" />
                          <span>Түз чалуу</span>
                        </a>
                      )}

                      {m.email && (
                        <a
                          href={`mailto:${m.email}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 transition"
                        >
                          <Mail size={13} className="text-blue-600" />
                          <span>Email жазуу</span>
                        </a>
                      )}
                    </div>

                    <span className="text-[11px] text-gray-400">
                      ID: #{m.id}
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
