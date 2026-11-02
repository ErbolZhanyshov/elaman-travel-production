import { useEffect } from 'react'
import { API_BASE_URL, PUBLIC_SITE_URL } from '../config/api'

export default function HomePage() {
  useEffect(() => {
    const hostname = window.location.hostname.toLowerCase()
    const isAdminHost = hostname === 'admin.elamantravel.com' || hostname.startsWith('admin.')

    if (isAdminHost) {
      window.location.replace('/admin/login')
    }
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at top, #1e293b 0%, #0f172a 100%)',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      padding: '24px',
      textAlign: 'center'
    }}>
      <div style={{
        maxWidth: '560px',
        width: '100%',
        background: 'rgba(30, 41, 59, 0.75)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '28px',
        padding: '42px 36px',
        boxShadow: '0 25px 60px -15px rgba(0,0,0,0.6)'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(223, 138, 60, 0.15)',
          color: '#df8a3c',
          border: '1px solid rgba(223, 138, 60, 0.3)',
          padding: '6px 14px',
          borderRadius: '100px',
          fontSize: '12px',
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: '0.8px',
          marginBottom: '20px'
        }}>
          🏔️ Elaman Travel Platform
        </div>

        <h1 style={{
          fontSize: '26px',
          fontWeight: '800',
          marginBottom: '10px',
          color: '#f8fafc',
          lineHeight: '1.25'
        }}>
          Жаңы версияга багыттоо...
        </h1>

        <p style={{
          color: '#94a3b8',
          fontSize: '14.5px',
          lineHeight: '1.6',
          marginBottom: '28px'
        }}>
          Сиз React иштеп чыгуу серверин ачтыңыз. Жаңы заманбап сайт <strong>{PUBLIC_SITE_URL}</strong> дарегинде иштейт.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <a
            href={PUBLIC_SITE_URL}
            style={{
              background: 'linear-gradient(135deg, #df8a3c, #c2782e)',
              color: '#fff',
              padding: '14px 24px',
              borderRadius: '16px',
              fontWeight: '700',
              textDecoration: 'none',
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 8px 20px rgba(223, 138, 60, 0.35)'
            }}
          >
            🌐 Негизги жаңы сайтты ачуу →
          </a>

          <a
            href="/admin/login"
            style={{
              background: '#1e293b',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#f1f5f9',
              padding: '14px 24px',
              borderRadius: '16px',
              fontWeight: '700',
              textDecoration: 'none',
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            🔐 Админ CRM панелге кирүү (/admin/login) →
          </a>

          <a
            href={`${API_BASE_URL}/docs`}
            target="_blank"
            rel="noreferrer"
            style={{
              color: '#64748b',
              padding: '8px',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: '500'
            }}
          >
            ⚡ FastAPI Backend Swagger
          </a>
        </div>
      </div>
    </div>
  )
}
