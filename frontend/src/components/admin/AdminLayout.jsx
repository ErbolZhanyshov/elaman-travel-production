import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAdminLang } from '../../context/AdminLanguageContext'
import { API_BASE_URL, PUBLIC_SITE_URL } from '../../config/api'
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  FileText,
  CalendarCheck,
  MessageSquare,
  Users,
  BarChart3,
  Star,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
  Flame,
  Sparkles,
  MapPin,
  Globe,
} from 'lucide-react'

const getApiUrl = () => API_BASE_URL

const NAV_ITEMS = [
  {
    path: '/admin',
    name: 'Dashboard',
    labelKey: 'nav_dashboard',
    labelKg: 'Башкы панель',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    path: '/admin/tours',
    name: 'All Tours',
    labelKey: 'nav_all_tours',
    labelKg: 'Бардык турлар',
    icon: Compass,
    exact: true,
  },
  {
    path: '/admin/tours/group',
    name: 'Group Tours',
    labelKey: 'nav_group_tours',
    labelKg: '👥 Group Tours (Топтук)',
    icon: Users,
    exact: true,
  },
  {
    path: '/admin/tours/private',
    name: 'Private Tours',
    labelKey: 'nav_private_tours',
    labelKg: '👤 Private Tours (Жеке)',
    icon: Compass,
    exact: true,
  },
  {
    path: '/admin/dream-tours',
    name: 'Dream Tour',
    labelKey: 'nav_dream_tours',
    labelKg: '✨ Dream Tour (Конструктор)',
    icon: Sparkles,
    exact: true,
  },
  {
    path: '/admin/tours/discounts',
    name: 'Discounted Tours',
    labelKey: 'nav_discounts',
    labelKg: '🔥 Скидкадагы турлар',
    icon: Flame,
    exact: true,
  },
  {
    path: '/admin/tours/details',
    name: 'Tour Itinerary',
    labelKey: 'nav_route_details',
    labelKg: 'Маршрут жана деталдар',
    icon: FileText,
    exact: true,
  },
  {
    path: '/admin/tours/dates',
    name: 'Tour Dates',
    labelKey: 'nav_dates',
    labelKg: 'Чыгуу даталары',
    icon: CalendarDays,
    exact: true,
  },
  {
    path: '/admin/bookings',
    name: 'Bookings',
    labelKey: 'nav_bookings',
    labelKg: 'Брондоолор',
    icon: CalendarCheck,
    exact: true,
  },
  {
    path: '/admin/messages',
    name: 'Inquiries',
    labelKey: 'nav_messages',
    labelKg: 'Сурамдар & Билдирүүлөр',
    icon: MessageSquare,
    exact: true,
  },
  {
    path: '/admin/reviews',
    name: 'Reviews',
    labelKey: 'nav_reviews',
    labelKg: 'Сын-пикирлер',
    icon: Star,
    exact: true,
  },
  {
    path: '/admin/team',
    name: 'Guides & Team',
    labelKey: 'nav_team',
    labelKg: 'Гиддер жана команда',
    icon: Users,
    exact: true,
  },
  {
    path: '/admin/attractions',
    name: 'Attractions',
    labelKey: 'nav_attractions',
    labelKg: '🏞️ Attractions (Көрүнүктүү жерлер)',
    icon: MapPin,
    exact: true,
  },
  {
    path: '/admin/destinations',
    name: 'Destinations',
    labelKey: 'nav_destinations',
    labelKg: '🌍 Destinations (Багыттар)',
    icon: Globe,
    exact: true,
  },
  {
    path: '/admin/settings',
    name: 'Settings',
    labelKey: 'nav_settings',
    labelKg: 'Сайт контенти & Жөндөөлөр',
    icon: Settings,
    exact: true,
  },
]

function updateFavicon(url) {
  if (typeof document === 'undefined') return
  const head = document.head || document.getElementsByTagName('head')[0]
  if (!head) return
  const target = (url && String(url).trim()) ? String(url).trim() : '/favicon.png'
  let mimeType = 'image/png'
  const clean = target.split('?')[0].toLowerCase()
  if (clean.endsWith('.svg') || target.startsWith('data:image/svg')) {
    mimeType = 'image/svg+xml'
  } else if (clean.endsWith('.ico')) {
    mimeType = 'image/x-icon'
  } else if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) {
    mimeType = 'image/jpeg'
  } else if (clean.endsWith('.webp')) {
    mimeType = 'image/webp'
  }
  const oldLinks = document.querySelectorAll("link[rel*='icon']")
  oldLinks.forEach((el) => {
    try { el.remove() } catch (_) { if (el.parentNode) el.parentNode.removeChild(el) }
  })
  const link = document.createElement('link')
  link.id = 'siteFavicon'
  link.rel = 'icon'
  link.type = mimeType
  link.href = target
  head.appendChild(link)
  const shortcut = document.createElement('link')
  shortcut.id = 'siteFaviconShortcut'
  shortcut.rel = 'shortcut icon'
  shortcut.type = mimeType
  shortcut.href = target
  head.appendChild(shortcut)
}

export default function AdminLayout({ children }) {
  const [username, setUsername] = useState('admin')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [siteLogo, setSiteLogo] = useState(() => {
    try {
      return localStorage.getItem('elaman_site_logo') || ''
    } catch (_) {
      return ''
    }
  })
  const [siteFavicon, setSiteFavicon] = useState(() => {
    try {
      return localStorage.getItem('elaman_site_favicon') || ''
    } catch (_) {
      return ''
    }
  })
  const [hideLogoText, setHideLogoText] = useState(() => {
    try {
      return localStorage.getItem('elaman_site_logo_hide_text') === 'true'
    } catch (_) {
      return false
    }
  })
  const [isWideLogo, setIsWideLogo] = useState(false)
  const { adminLang, setAdminLang, t, languages } = useAdminLang()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    updateFavicon(siteFavicon || '/favicon.png')
  }, [siteFavicon])

  useEffect(() => {
    let active = true

    async function loadBranding() {
      try {
        const res = await fetch(`${getApiUrl()}/settings/`)
        if (res.ok) {
          const data = await res.json()
          if (active && data) {
            if (data.site_logo !== undefined) {
              let logoUrl = data.site_logo || ''
              if (logoUrl && !logoUrl.startsWith('http') && !logoUrl.startsWith('data:')) {
                const clean = logoUrl.replace(/^\/+/, '').replace(/^media\/images\//, '')
                logoUrl = `${getApiUrl()}/media/images/${clean}`
              }
              const hide = String(data.site_logo_hide_text) === 'true'
              setSiteLogo(logoUrl)
              setHideLogoText(hide)
              try {
                localStorage.setItem('elaman_site_logo', logoUrl)
                localStorage.setItem('elaman_site_logo_hide_text', hide ? 'true' : 'false')
              } catch (_) {}
            }
            if (data.site_favicon !== undefined) {
              let favUrl = data.site_favicon || ''
              if (favUrl && !favUrl.startsWith('http') && !favUrl.startsWith('data:')) {
                const clean = favUrl.replace(/^\/+/, '').replace(/^media\/images\//, '')
                favUrl = `${getApiUrl()}/media/images/${clean}`
              }
              setSiteFavicon(favUrl)
              try {
                if (favUrl) localStorage.setItem('elaman_site_favicon', favUrl)
                else localStorage.removeItem('elaman_site_favicon')
              } catch (_) {}
            }
          }
        }
      } catch (_) {}
    }

    loadBranding()

    const onLogoUpdated = (e) => {
      if (e?.detail) {
        if (e.detail.site_logo !== undefined) setSiteLogo(e.detail.site_logo || '')
        if (e.detail.site_logo_hide_text !== undefined) setHideLogoText(String(e.detail.site_logo_hide_text) === 'true')
        if (e.detail.site_favicon !== undefined) setSiteFavicon(e.detail.site_favicon || '')
      }
    }
    window.addEventListener('site-logo-updated', onLogoUpdated)

    return () => {
      active = false
      window.removeEventListener('site-logo-updated', onLogoUpdated)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function verifyAdmin() {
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
        console.warn('AdminLayout session verification warning:', err)
      }
    }

    verifyAdmin()

    return () => {
      active = false
    }
  }, [navigate])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await fetch(`${getApiUrl()}/admin/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch (e) {
      // ignore
    } finally {
      navigate('/admin/login', { replace: true })
    }
  }

  const currentPath = (location.pathname || '').replace(/\/+$/, '') || '/admin'
  const currentNav = NAV_ITEMS.find((item) => {
    const itemPath = item.path.replace(/\/+$/, '')
    return item.exact
      ? currentPath === itemPath
      : currentPath === itemPath || (itemPath !== '/admin' && currentPath.startsWith(itemPath + '/'))
  }) || NAV_ITEMS.find((item) => item.path === '/admin') || NAV_ITEMS[0]

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex font-sans-brand">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white text-[#111827] flex flex-col transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:self-start lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } border-r border-gray-200 shadow-sm flex-shrink-0`}
      >
        {/* Brand Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center justify-between gap-2">
            <Link to="/admin" className="flex items-center gap-2 min-w-0 group flex-1">
              {siteLogo ? (
                <div className="flex items-center overflow-hidden rounded-lg">
                  <img
                    src={siteLogo}
                    alt="Site Logo"
                    onLoad={(e) => {
                      const { naturalWidth, naturalHeight } = e.currentTarget
                      if (naturalWidth && naturalHeight) {
                        setIsWideLogo((naturalWidth / naturalHeight) > 1.8)
                      }
                    }}
                    className={`${
                      isWideLogo
                        ? 'h-12 max-h-14 max-w-[195px] w-auto object-contain'
                        : 'w-[195px] h-[52px] max-w-[205px] object-cover object-center'
                    } flex-shrink-0 transition-transform group-hover:scale-[1.02]`}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              ) : (
                <span className="flex-shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="2" y="2" width="8" height="8" rx="2" fill="#111827" />
                    <rect x="14" y="2" width="8" height="8" rx="2" fill="#111827" />
                    <rect x="2" y="14" width="8" height="8" rx="2" fill="#111827" />
                    <rect x="14" y="14" width="8" height="8" rx="2" fill="#111827" />
                  </svg>
                </span>
              )}
              {(!siteLogo || !hideLogoText) && (
                <span className="font-heading font-extrabold text-lg tracking-tight text-[#111827] truncate">
                  Elaman Travel
                </span>
              )}
              <span className="tag-pill-light text-[10px] font-bold text-gray-500 px-2 py-0.5 ml-auto flex-shrink-0">
                {t('nav_admin_badge', 'Admin')}
              </span>
            </Link>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 flex-shrink-0"
              aria-label="Жабуу"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1 overscroll-contain admin-sidebar-scroll">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            {t('nav_admin_menu', 'Башкаруу менюсу')}
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const itemPath = item.path.replace(/\/+$/, '')
            const isActive = item.exact
              ? currentPath === itemPath
              : currentPath === itemPath || (itemPath !== '/admin' && currentPath.startsWith(itemPath + '/'))

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                  isActive
                    ? 'bg-[#111827] text-white shadow-sm font-bold'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-900'
                    }`}
                  />
                  <span>{t(item.labelKey, item.labelKg)}</span>
                </div>
                {isActive && (
                  <ChevronRight size={15} className="text-white/80" />
                )}
              </NavLink>
            )
          })}
        </div>

        {/* User Card & Footer Actions */}
        <div className="p-4 border-t border-gray-100 bg-[#F9FAFB] space-y-3 flex-shrink-0">
          {/* Quick link to live public site */}
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill-outline w-full justify-between text-xs py-2 px-3.5 hover:border-black"
          >
            <span className="flex items-center gap-2">
              <ExternalLink size={13} className="text-gray-500" />
              {t('nav_view_site_live', 'Сайтты көрүү (Live)')}
            </span>
            <span className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-bold">
              {new URL(PUBLIC_SITE_URL).host}
            </span>
          </a>

          {/* User Profile Info */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-gray-200">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#111827] text-white font-bold text-xs flex items-center justify-center">
                {username ? username.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="leading-tight">
                <span className="block text-xs font-bold text-gray-900 truncate max-w-[100px]">
                  {username || 'Admin'}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  {t('nav_online', 'Онлайн')}
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              title={t('nav_logout', 'Чыгуу')}
              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-gray-700 hover:bg-gray-100 flex-shrink-0 transition active:scale-95"
              aria-label="Меню"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0 flex-1">
              <div className="hidden sm:inline-block tag-pill-light text-[10px] sm:text-[11px] font-semibold text-gray-600 mb-0.5 sm:mb-1">
                {t('nav_admin_panel', 'Башкаруу панели')}
              </div>
              <h1
                key={currentNav.path}
                data-no-i18n="true"
                className="text-base sm:text-xl lg:text-2xl font-bold font-heading text-gray-900 leading-tight truncate"
              >
                {t(currentNav.labelKey, currentNav.labelKg)}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* 3-Language Selector Switcher */}
            <div className="flex items-center p-0.5 sm:p-1 bg-gray-100 rounded-full border border-gray-200 flex-shrink-0">
              {languages.map((item) => {
                const isSelected = adminLang === item.code
                return (
                  <button
                    key={item.code}
                    onClick={() => setAdminLang(item.code)}
                    type="button"
                    className={`flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-white text-gray-900 shadow-xs ring-1 ring-black/5'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                    title={item.label}
                  >
                    <span className="text-xs sm:text-sm leading-none">{item.flag}</span>
                    <span className="text-[10px] sm:text-[11px] tracking-tight">{item.short}</span>
                  </button>
                )
              })}
            </div>

            <a
              href={PUBLIC_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-dark text-xs py-1.5 sm:py-2 px-2.5 sm:px-4 whitespace-nowrap flex-shrink-0 inline-flex items-center gap-1.5"
              title={t('nav_view_site', 'Сайтка өтүү')}
            >
              <ExternalLink size={13} className="flex-shrink-0" />
              <span className="hidden md:inline">{t('nav_view_site', 'Сайтка өтүү')}</span>
            </a>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-3 sm:p-5 lg:p-7 max-w-7xl w-full mx-auto min-w-0 max-w-full">
          {children}
        </main>
      </div>
    </div>
  )
}
