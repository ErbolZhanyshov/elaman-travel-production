import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import {
  Compass,
  CalendarCheck,
  Clock3,
  RefreshCw,
  ArrowRight,
  Users,
  FileText,
  CalendarDays,
  MessageSquare,
  ExternalLink,
  ShieldAlert,
  BarChart3,
  Star,
  Settings,
  MapPin,
  Globe,
} from 'lucide-react'

const getApiUrl = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:8000`
  }
  return 'http://localhost:8000'
}

export default function AdminDashboardPage() {
  const [checking, setChecking] = useState(true)
  const [username, setUsername] = useState('admin')
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [statsError, setStatsError] = useState('')

  const { t } = useAdminLang()
  const navigate = useNavigate()

  async function loadStats() {
    setStatsLoading(true)
    setStatsError('')

    try {
      const response = await fetch(`${getApiUrl()}/admin/stats`, {
        credentials: 'include',
      })

      if (response.status === 401) {
        navigate('/admin/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error('Статистиканы жүктөөдө ката кетти.')
      }

      const data = await response.json()

      setStats({
        total_tours: Number(data.total_tours ?? 0),
        total_bookings: Number(data.total_bookings ?? 0),
        pending_bookings: Number(data.pending_bookings ?? 0),
      })
    } catch (error) {
      setStatsError(error.message || 'Бекенд байланышы орнотулбады.')
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    async function checkSession() {
      try {
        const response = await fetch(`${getApiUrl()}/admin/me`, {
          credentials: 'include',
        })

        if (response.status === 401) {
          window.location.href = '/admin/login'
          return
        }

        if (response.ok) {
          const data = await response.json()
          if (active && data.username) {
            setUsername(data.username)
          }
        }
      } catch (err) {
        console.warn('Dashboard checkSession warning:', err)
      } finally {
        if (active) {
          setChecking(false)
        }
      }
    }

    checkSession()

    return () => {
      active = false
    }
  }, [navigate])

  useEffect(() => {
    loadStats()
  }, [])

  const statCards = [
    {
      title: t('dash_total_tours', 'Жалпы турлар'),
      value: stats?.total_tours,
      icon: Compass,
      description: t('dash_active_tours_hint', 'Базадагы жигердүү турлар'),
    },
    {
      title: t('dash_all_bookings', 'Бардык брондоолор'),
      value: stats?.total_bookings,
      icon: CalendarCheck,
      description: t('dash_clients_requests_hint', 'Кардарлардан түшкөн өтүнүчтөр'),
    },
    {
      title: t('dash_pending_requests', 'Күтүүдөгү сурамдар'),
      value: stats?.pending_bookings,
      icon: Clock3,
      description: t('dash_pending_hint', 'Кароону талап кылган брондор'),
    },
  ]

  const actionCards = [
    {
      title: t('dash_manage_tours', 'Турларды башкаруу'),
      description: t('dash_manage_tours_desc', 'Жаңы тур кошуу, негизги бааларын, сүрөттөрүн жана активдүүлүгүн өзгөртүү.'),
      path: '/admin/tours',
      icon: Compass,
      count: stats?.total_tours ? `${stats.total_tours} тур` : t('btn_view', 'Көрүү'),
    },
    {
      title: t('dash_manage_routes', 'Маршрут & Деталдар'),
      description: t('dash_manage_routes_desc', 'Турлардын күн боюнча программасын, камтылган кызматтарын жана галереясын толуктоо.'),
      path: '/admin/tours/details',
      icon: FileText,
      count: t('nav_route_details', 'Деталдар'),
    },
    {
      title: t('dash_manage_dates', 'Чыгуу даталары & График'),
      description: t('dash_manage_dates_desc', 'Турлардын календарлык даталарын, баа сезондорун жана бош орундарды көзөмөлдөө.'),
      path: '/admin/tours/dates',
      icon: CalendarDays,
      count: t('nav_dates', 'Календарь'),
    },
    {
      title: t('dash_manage_bookings', 'Брондоолор тизмеси'),
      description: t('dash_manage_bookings_desc', 'Келген буйрутмалардын статусун (Ырасталган / Күтүүдө) өзгөртүү жана кардар маалыматы.'),
      path: '/admin/bookings',
      icon: CalendarCheck,
      count: stats?.pending_bookings ? `${stats.pending_bookings} ${t('status_pending', 'күтүүдө')}` : t('nav_bookings', 'Брондор'),
      badgeAlert: Boolean(stats?.pending_bookings),
    },
    {
      title: t('dash_manage_inquiries', 'Сурамдар & Билдирүүлөр'),
      description: t('dash_manage_inquiries_desc', 'Жеке турларга (Private Tours) жана форма аркылуу жөнөтүлгөн суроо-талаптар.'),
      path: '/admin/messages',
      icon: MessageSquare,
      count: t('nav_messages', 'Сурамдар'),
    },
    {
      title: t('dash_manage_analytics', 'Аналитика & Графиктер'),
      description: t('dash_manage_analytics_desc', 'Финансылык отчеттор, айлык киреше графиги, популярдуу турлар жана Excelге экспорттоо.'),
      path: '/admin/analytics',
      icon: BarChart3,
      count: t('btn_export', 'Графиктер'),
    },
    {
      title: t('dash_manage_reviews', 'Сын-пикирлерди башкаруу'),
      description: t('dash_manage_reviews_desc', 'Кардарлардын сайттагы пикирлерин, баалоолорун кошуу, текшерүү жана өчүрүү.'),
      path: '/admin/reviews',
      icon: Star,
      count: t('nav_reviews', 'Пикирлер'),
    },
    {
      title: t('dash_manage_team', 'Гиддер жана Команда'),
      description: t('dash_manage_team_desc', 'Сайттагы команда мүчөлөрүн, гиддердин тажрыйбасын жана профилдерин жаңыртуу.'),
      path: '/admin/team',
      icon: Users,
      count: t('nav_team', 'Команда'),
    },
    {
      title: t('dash_manage_attractions', 'Көрүнүктүү жерлер (Attractions)'),
      description: t('dash_manage_attractions_desc', 'Сайттагы кооз жерлер, сүрөт галереялары жана 4 тилдеги баяндамалары.'),
      path: '/admin/attractions',
      icon: MapPin,
      count: t('nav_attractions', 'Локациялар'),
    },
    {
      title: t('dash_manage_destinations', 'Багыттар (Destinations)'),
      description: t('dash_manage_destinations_desc', 'Кыргызстан, Өзбекстан, Казакстан жана Түркия хабдарынын карталары.'),
      path: '/admin/destinations',
      icon: Globe,
      count: t('nav_destinations', 'Хабдар'),
    },
    {
      title: t('dash_manage_settings', 'Сайттын жөндөөлөрү'),
      description: t('dash_manage_settings_desc', 'Компаниянын телефон, WhatsApp, Email, дареги жана социалдык тармак шилтемелери.'),
      path: '/admin/settings',
      icon: Settings,
      count: t('nav_settings', 'Жөндөөлөр'),
    },
  ]

  return (
    <div className="space-y-6 sm:space-y-8 font-sans-brand min-w-0 w-full">
      {/* Welcome Hero Banner - Clean White / Minimalist Light */}
      <div className="rounded-3xl bg-white border border-gray-200 p-6 sm:p-8 shadow-sm">
        <div className="max-w-2xl">
          <div className="mb-3">
            <span className="tag-pill-light text-xs font-semibold">
              {t('dash_portal_badge', 'Elaman Travel Башкаруу Борбору')}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 tracking-tight">
            {t('dash_welcome', 'Кош келдиңиз')}, <span className="underline decoration-gray-300 underline-offset-4">{username}</span>!
          </h2>

          <p className="mt-2 text-sm text-gray-500 leading-relaxed">
            {t('dash_welcome_sub', 'Бул жерден сиз турларды, даталарды, маршруттарды, кардарлардын брондоолорун жана команданы оңой башкара аласыз.')}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/admin/tours"
              className="btn-pill-dark text-xs py-2.5 px-5"
            >
              <Compass size={14} />
              {t('dash_add_tour', 'Жаңы тур кошуу')}
            </Link>

            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-outline text-xs py-2.5 px-5"
            >
              <ExternalLink size={14} />
              {t('dash_view_site', 'Сайтты көрүү')}
            </a>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold font-heading text-gray-900">
            {t('dash_key_metrics', 'Негизги көрсөткүчтөр')}
          </h3>

          <button
            onClick={loadStats}
            disabled={statsLoading}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-black transition disabled:opacity-50"
          >
            <RefreshCw size={13} className={statsLoading ? 'animate-spin' : ''} />
            {t('dash_refresh', 'Жаңылоо')}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map(({ title, value, icon: Icon, description }) => (
            <div
              key={title}
              className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200 transition-all hover:border-gray-300"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  {title}
                </span>

                <div className="w-10 h-10 rounded-xl bg-gray-50 text-gray-900 flex items-center justify-center border border-gray-100">
                  <Icon size={18} />
                </div>
              </div>

              <div className="mt-3">
                <span className="text-3xl sm:text-4xl font-bold font-heading text-gray-900 tracking-tight">
                  {statsLoading && stats === null ? (
                    <span className="text-gray-300">...</span>
                  ) : (
                    value ?? 0
                  )}
                </span>
                <p className="mt-1 text-xs text-gray-500 font-medium">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {statsError && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className="text-amber-700" />
            <span>{statsError}</span>
          </div>
          <button
            onClick={loadStats}
            className="font-bold underline hover:no-underline"
          >
            {t('btn_refresh', 'Кайра аракет кылуу')}
          </button>
        </div>
      )}

      {/* Action Navigation Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold font-heading text-gray-900">
              {t('dash_sections', 'Башкаруу бөлүмдөрү')}
            </h3>
            <p className="text-xs text-gray-500">
              {t('dash_sections_sub', 'Төмөнкү бөлүмдөрдүн бирин тандап, маалыматтарды өзгөртө аласыз')}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {actionCards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.path}
                to={card.path}
                className="group relative flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-black hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-gray-50 text-gray-800 flex items-center justify-center group-hover:bg-[#111827] group-hover:text-white transition-colors border border-gray-100">
                      <Icon size={20} />
                    </div>

                    <span
                      className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                        card.badgeAlert
                          ? 'bg-amber-100 text-amber-900 border border-amber-200'
                          : 'tag-pill-light'
                      }`}
                    >
                      {card.count}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-gray-900 group-hover:text-black transition-colors">
                    {card.title}
                  </h4>

                  <p className="mt-1.5 text-xs text-gray-500 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-600 group-hover:text-black">
                  <span>{t('btn_view', 'Бөлүмгө өтүү')}</span>
                  <ArrowRight
                    size={15}
                    className="text-gray-400 group-hover:text-black group-hover:translate-x-0.5 transition-all"
                  />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
