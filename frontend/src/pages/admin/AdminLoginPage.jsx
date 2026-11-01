import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { LockKeyhole, UserRound, ArrowRight, ShieldCheck } from 'lucide-react'
import { useAdminLang } from '../../context/AdminLanguageContext'

const getApiUrl = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:8000`
  }
  return 'http://localhost:8000'
}

export default function AdminLoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [siteLogo, setSiteLogo] = useState(() => {
    try {
      return localStorage.getItem('elaman_site_logo') || ''
    } catch {
      return ''
    }
  })
  const [hideLogoText, setHideLogoText] = useState(() => {
    try {
      return localStorage.getItem('elaman_site_logo_hide_text') === 'true'
    } catch {
      return false
    }
  })
  const [isWideLogo, setIsWideLogo] = useState(false)
  const { adminLang, setAdminLang, t, languages } = useAdminLang()

  useEffect(() => {
    let active = true
    async function loadBranding() {
      try {
        const res = await fetch(`${getApiUrl()}/settings/`)
        if (res.ok) {
          const data = await res.json()
          if (active && data) {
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
        }
      } catch (_) {}
    }

    loadBranding()
    return () => {
      active = false
    }
  }, [])

  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/admin'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${getApiUrl()}/admin/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? 'Колдонуучунун аты же сырсөз туура эмес.'
            : data.detail || 'Кирүүдө ката кетти.',
        )
      }

      // Perform a clean navigation so browser firmly commits session cookies
      window.location.href = from || '/admin'
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Бекенд серверине байланышуу мүмкүн болбоду. (http://localhost:8000 иштеп жатабы?)'
          : err.message,
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 bg-[#F9FAFB] font-sans-brand">
      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-gray-200">
        {/* Top bar with back to site & language switcher */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100 gap-2">
          <a
            href="http://localhost:3000"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-black transition"
          >
            {t('login_view_site', '← Сайтты көрүү')}
          </a>

          <div className="flex items-center gap-2">
            {/* 3-Language Switcher */}
            <div className="flex items-center p-0.5 bg-gray-100 rounded-full border border-gray-200">
              {languages.map((item) => {
                const isSelected = adminLang === item.code
                return (
                  <button
                    key={item.code}
                    onClick={() => setAdminLang(item.code)}
                    type="button"
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                      isSelected
                        ? 'bg-white text-gray-900 shadow-xs ring-1 ring-black/5'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                    title={item.label}
                  >
                    <span>{item.flag}</span>
                    <span>{item.short}</span>
                  </button>
                )
              })}
            </div>

            <span className="tag-pill-light text-[11px] hidden sm:inline-flex">
              <ShieldCheck size={13} className="text-gray-600" />
              {t('login_secure', 'Коопсуз кирүү')}
            </span>
          </div>
        </div>

        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="flex flex-col items-center justify-center mb-4">
            {siteLogo ? (
              <div className="w-full max-w-[340px] flex items-center justify-center overflow-hidden mb-3.5">
                <img
                  src={siteLogo}
                  alt="Elaman Travel"
                  onLoad={(e) => {
                    const { naturalWidth, naturalHeight } = e.currentTarget
                    if (naturalWidth && naturalHeight) {
                      setIsWideLogo((naturalWidth / naturalHeight) > 1.8)
                    }
                  }}
                  className={`${
                    isWideLogo
                      ? 'max-w-[340px] h-20 sm:h-24 max-h-28 w-auto object-contain'
                      : 'w-[290px] sm:w-[330px] h-[76px] sm:h-[88px] object-cover object-center rounded-xl'
                  } mx-auto transition-transform hover:scale-105`}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
            ) : (
              <div className="inline-flex items-center justify-center mb-3 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                {/* 4-square logo mark */}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="2" width="8" height="8" rx="2" fill="#111827" />
                  <rect x="14" y="2" width="8" height="8" rx="2" fill="#111827" />
                  <rect x="2" y="14" width="8" height="8" rx="2" fill="#111827" />
                  <rect x="14" y="14" width="8" height="8" rx="2" fill="#111827" />
                </svg>
              </div>
            )}
            <span className="tag-pill-light text-xs font-semibold">
              {t('login_portal', 'Admin Portal')}
            </span>
          </div>

          {(!siteLogo || !hideLogoText) && (
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 tracking-tight">
              Elaman Travel
            </h1>
          )}

          <p className="mt-1 text-sm text-gray-500">
            {t('login_welcome', 'Администратор башкаруу панелине кош келиңиз')}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-700"
            >
              {t('login_username', 'Колдонуучунун аты (Username)')}
            </label>

            <div className="flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50/50 px-4 focus-within:border-black focus-within:bg-white focus-within:ring-1 focus-within:ring-black transition">
              <UserRound size={17} className="text-gray-400" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder={t('login_username', 'Логин')}
                className="w-full py-3 text-sm bg-transparent outline-none text-gray-900 placeholder:text-gray-400 font-medium"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-700"
            >
              {t('login_password', 'Сырсөз (Password)')}
            </label>

            <div className="flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50/50 px-4 focus-within:border-black focus-within:bg-white focus-within:ring-1 focus-within:ring-black transition">
              <LockKeyhole size={17} className="text-gray-400" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t('login_password', 'Сырсөз')}
                className="w-full py-3 text-sm bg-transparent outline-none text-gray-900 placeholder:text-gray-400 font-medium"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700 font-medium leading-relaxed"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 px-6 rounded-full font-semibold text-sm bg-[#111827] text-white hover:bg-black transition-all duration-200 shadow-sm flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <span>{t('login_checking', 'Текшерилүүдө...')}</span>
            ) : (
              <>
                <span>{t('login_btn', 'Кирүү')}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-gray-400">
          {t('login_copyright', 'Elaman Travel · Бардык укуктар корголгон © 2026')}
        </p>
      </div>
    </main>
  )
}
