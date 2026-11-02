const normalizeBaseUrl = (value, fallback) => {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (!trimmed) return fallback
  return trimmed.replace(/\/+$/, '')
}

const requireProductionValue = (name, value) => {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (!trimmed) {
    throw new Error(
      `Missing required environment variable for production: ${name}. Set ${name} to your production URL before building or running the app.`,
    )
  }
  return trimmed.replace(/\/+$/, '')
}

const isProduction = import.meta.env.PROD

export const API_BASE_URL = isProduction
  ? requireProductionValue('VITE_API_URL', import.meta.env.VITE_API_URL)
  : normalizeBaseUrl(import.meta.env.VITE_API_URL, 'http://localhost:8000')

export const PUBLIC_SITE_URL = isProduction
  ? requireProductionValue('VITE_PUBLIC_SITE_URL', import.meta.env.VITE_PUBLIC_SITE_URL)
  : normalizeBaseUrl(import.meta.env.VITE_PUBLIC_SITE_URL, 'http://localhost:3000')

export function apiUrl(path = '') {
  const normalizedPath = path && path.startsWith('/') ? path : `/${path || ''}`
  return `${API_BASE_URL}${normalizedPath}`
}

export function publicSiteUrl(path = '') {
  const trimmedPath = path ? path.replace(/^\/+/, '') : ''
  return trimmedPath ? `${PUBLIC_SITE_URL}/${trimmedPath}` : PUBLIC_SITE_URL
}
