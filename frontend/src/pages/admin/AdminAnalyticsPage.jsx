import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL } from '../../config/api'
import {
  TrendingUp,
  DollarSign,
  CalendarCheck,
  Users,
  Download,
  RefreshCw,
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  ArrowUpRight,
} from 'lucide-react'
import { exportAnalyticsReportToExcel } from '../../utils/excelExport'

const API_URL = API_BASE_URL

export default function AdminAnalyticsPage() {
  const { t, adminLang } = useAdminLang()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('revenue') // 'revenue' | 'bookings'
  const navigate = useNavigate()

  async function loadAnalytics() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/admin/analytics`, {
        credentials: 'include',
      })
      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }
      if (!response.ok) throw new Error('Аналитика жүктөлбөдү.')
      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err.message || 'Бекенд байланышы орнотулбады.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  function handleExcelExport() {
    if (!data) return
    exportAnalyticsReportToExcel(data)
  }

  // Calculate highest revenue and bookings for chart scaling
  const monthlyTrend = data?.monthly_trend || []
  const maxRevenue = Math.max(...monthlyTrend.map((m) => m.revenue || 0), 1000)
  const maxBookings = Math.max(...monthlyTrend.map((m) => m.bookings || 0), 5)

  // Status distribution percentages
  const totalB = data?.total_bookings || 1
  const confirmedPct = Math.round(((data?.confirmed_bookings || 0) / totalB) * 100)
  const pendingPct = Math.round(((data?.pending_bookings || 0) / totalB) * 100)
  const cancelledPct = Math.round(((data?.cancelled_bookings || 0) / totalB) * 100)

  return (
    <div className="space-y-6 font-sans-brand min-w-0">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-sm min-w-0">
        <div className="min-w-0">
          <span className="tag-pill-light mb-2">
            <TrendingUp size={12} className="text-gray-700" />
            {adminLang === 'ru' ? 'Аналитика и Финансы' : adminLang === 'tr' ? 'Analitik ve Finans' : 'Аналитика жана Финансы'}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 truncate">
            {adminLang === 'ru' ? 'Финансовый отчет и Графики' : adminLang === 'tr' ? 'Finansal Rapor ve Grafikler' : 'Финансылык отчет жана Графиктер'}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {adminLang === 'ru' ? 'Выручка туров, динамика бронирований и отчеты в Excel' : adminLang === 'tr' ? 'Tur gelirleri, rezervasyon dinamikleri ve Excel raporları' : 'Турлардын кирешеси, брондоолордун динамикасы жана Excel форматындагы отчеттор'}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="flex-1 sm:flex-initial justify-center btn-pill-outline text-xs py-2 px-3.5 sm:px-4 disabled:opacity-60 whitespace-nowrap"
            title={t('btn_refresh', 'Жаңылоо')}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {t('btn_refresh', 'Жаңылоо')}
          </button>

          <button
            onClick={handleExcelExport}
            disabled={!data || loading}
            className="flex-1 sm:flex-initial justify-center btn-pill-dark text-xs py-2 sm:py-2.5 px-4 sm:px-5 disabled:opacity-60 whitespace-nowrap"
          >
            <FileSpreadsheet size={15} />
            Excel (.xlsx)
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Confirmed Revenue */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Ырасталган киреше
            </span>
            <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-900 flex items-center justify-center">
              <DollarSign size={17} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold font-heading text-gray-900">
              {loading ? '...' : `$${Number(data?.total_revenue || 0).toLocaleString()}`}
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
              <ArrowUpRight size={14} />
              <span>Катталган буйрутмалар</span>
            </div>
          </div>
        </div>

        {/* Card 2: Pending Revenue */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Күтүүдөгү потенциал
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/60">
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold font-heading text-amber-800">
              {loading ? '...' : `$${Number(data?.pending_revenue || 0).toLocaleString()}`}
            </span>
            <p className="mt-1 text-xs text-gray-500">
              {data?.pending_bookings || 0} күтүүдөгү брон
            </p>
          </div>
        </div>

        {/* Card 3: Total Bookings */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Жалпы брондор
            </span>
            <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-900 flex items-center justify-center">
              <CalendarCheck size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold font-heading text-gray-900">
              {loading ? '...' : (data?.total_bookings ?? 0)}
            </span>
            <p className="mt-1 text-xs text-gray-500">
              {data?.confirmed_bookings || 0} ырасталды
            </p>
          </div>
        </div>

        {/* Card 4: Conversion Rate */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Конверсия деңгээли
            </span>
            <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-900 flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold font-heading text-gray-900">
              {loading ? '...' : `${data?.conversion_rate ?? 0}%`}
            </span>
            <p className="mt-1 text-xs text-gray-500">
              Сурамдардан бронго өтүү
            </p>
          </div>
        </div>
      </div>

      {/* Main Visual Chart: Monthly Revenue & Bookings Trend */}
      <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5 mb-6">
          <div>
            <h3 className="text-base sm:text-lg font-bold font-heading text-gray-900">
              Айлык динамика графиги
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Айлар боюнча брондоолордун саны жана табылган киреше
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-full bg-gray-100 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('revenue')}
              className={`px-4 py-1.5 rounded-full transition ${
                activeTab === 'revenue'
                  ? 'bg-white text-black shadow-xs font-bold'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              Киреше ($)
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-1.5 rounded-full transition ${
                activeTab === 'bookings'
                  ? 'bg-white text-black shadow-xs font-bold'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              Брондоолор саны
            </button>
          </div>
        </div>

        {/* Visual Bar Chart */}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-sm text-gray-400">
            График жүктөлүүдө...
          </div>
        ) : monthlyTrend.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-gray-400">
            График үчүн азырынча маалымат жок
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-64 w-full flex items-end gap-3 sm:gap-6 pt-6 pb-2 border-b border-gray-100">
              {monthlyTrend.map((item, idx) => {
                const val = activeTab === 'revenue' ? item.revenue : item.bookings
                const maxVal = activeTab === 'revenue' ? maxRevenue : maxBookings
                const heightPct = Math.max(Math.round((val / maxVal) * 100), 8)

                return (
                  <div
                    key={item.month_key || idx}
                    className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                  >
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] font-bold bg-[#111827] text-white px-2.5 py-1 rounded-lg pointer-events-none whitespace-nowrap shadow-md mb-1">
                      {activeTab === 'revenue' ? `$${item.revenue?.toLocaleString()}` : `${item.bookings} брон`}
                    </div>

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[48px] rounded-t-xl transition-all duration-300 ${
                        activeTab === 'revenue'
                          ? 'bg-[#111827] group-hover:bg-black'
                          : 'bg-emerald-600 group-hover:bg-emerald-700'
                      }`}
                    />

                    {/* Month Label */}
                    <span className="text-xs text-gray-600 font-semibold group-hover:text-black mt-2">
                      {item.month_label}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-gray-500 pt-2">
              <span className="inline-flex items-center gap-2">
                <span className={`w-3 h-3 rounded-md ${activeTab === 'revenue' ? 'bg-[#111827]' : 'bg-emerald-600'}`}></span>
                {activeTab === 'revenue' ? 'Айлык киреше ($)' : 'Айлык брондор саны'}
              </span>
              <span>Маалыматтар реалдуу убакытта жаңыланат</span>
            </div>
          </div>
        )}
      </section>

      {/* Two-Column Section: Top Tours & Booking Status Distribution */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top Tours Ranking (2 Columns) */}
        <section className="lg:col-span-2 rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
            <div>
              <h3 className="text-base font-bold font-heading text-gray-900 flex items-center gap-2">
                <Award size={18} className="text-gray-900" />
                Эң популярдуу турлар
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Кардарлар эң көп брондогон турлардын рейтинги жана кирешеси
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {(data?.top_tours || []).map((tour, idx) => {
              const maxTourRevenue = Math.max(...(data?.top_tours || []).map((t) => t.revenue || 0), 1)
              const pct = Math.max(Math.round(((tour.revenue || 0) / maxTourRevenue) * 100), 10)

              return (
                <div key={tour.tour_title} className="p-3.5 rounded-2xl border border-gray-100 hover:border-gray-200 bg-gray-50/40 transition">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-white border border-gray-200 text-xs font-bold text-gray-700 flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-gray-900">
                        {tour.tour_title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-bold">
                      <span className="text-gray-500">{tour.bookings_count} буйрутма ({tour.people_count} киши)</span>
                      <span className="text-gray-900 font-heading">${Number(tour.revenue || 0).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full bg-[#111827] rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Booking Status Distribution (1 Column) */}
        <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="border-b border-gray-100 pb-4 mb-5">
              <h3 className="text-base font-bold font-heading text-gray-900">
                Статустардын үлүшү
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Буйрутмалардын иштетүү абалы
              </p>
            </div>

            <div className="space-y-4">
              {/* Confirmed */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-900 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    Ырасталгандар
                  </span>
                  <span>{data?.confirmed_bookings || 0} ({confirmedPct}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-emerald-200/60 overflow-hidden">
                  <div style={{ width: `${confirmedPct}%` }} className="h-full bg-emerald-500 rounded-full" />
                </div>
              </div>

              {/* Pending */}
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} className="text-amber-600" />
                    Күтүүдө
                  </span>
                  <span>{data?.pending_bookings || 0} ({pendingPct}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-amber-200/60 overflow-hidden">
                  <div style={{ width: `${pendingPct}%` }} className="h-full bg-amber-500 rounded-full" />
                </div>
              </div>

              {/* Cancelled */}
              <div className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-100">
                <div className="flex items-center justify-between text-xs font-bold text-rose-900 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <XCircle size={14} className="text-rose-600" />
                    Жокко чыгарылды
                  </span>
                  <span>{data?.cancelled_bookings || 0} ({cancelledPct}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-rose-200/60 overflow-hidden">
                  <div style={{ width: `${cancelledPct}%` }} className="h-full bg-rose-500 rounded-full" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <button
              onClick={handleExcelExport}
              className="btn-pill-outline w-full justify-center text-xs py-2.5"
            >
              <Download size={14} />
              Толук отчетту Excel ге алуу
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
