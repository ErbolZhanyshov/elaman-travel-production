import { useState, useEffect } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from 'react-router-dom'

import HomePage from './pages/HomePage'

import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminToursPage from './pages/admin/AdminToursPage'
import AdminBookingsPage from './pages/admin/AdminBookingsPage'
import AdminTourDetailsPage from './pages/admin/AdminTourDetailsPage'
import AdminTourDatesPage from './pages/admin/AdminTourDatesPage'
import AdminTeamPage from './pages/admin/AdminTeamPage'
import AdminMessagesPage from './pages/admin/AdminMessagesPage'
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage'
import AdminReviewsPage from './pages/admin/AdminReviewsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import AdminDreamTourPage from './pages/admin/AdminDreamTourPage'
import AdminAttractionsPage from './pages/admin/AdminAttractionsPage'
import AdminDestinationsPage from './pages/admin/AdminDestinationsPage'
import AdminLayout from './components/admin/AdminLayout'
import { ErrorBoundary } from './components/ErrorBoundary'


// Rota değişince sayfanın başına dön.
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function RedirectToSite({ path = '' }) {
  useEffect(() => {
    window.location.href = `http://localhost:3000/${path}`
  }, [path])

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0f172a',
      color: '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, sans-serif',
      padding: '24px'
    }}>
      <div style={{
        maxWidth: '440px',
        width: '100%',
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '20px',
        padding: '32px 24px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>🏔️</div>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px' }}>
          Жаңы сайт ачылууда...
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
          Негизги заманбап сайт <strong>http://localhost:3000/{path}</strong> дарегинде иштейт.
        </p>
        <a
          href={`http://localhost:3000/${path}`}
          style={{
            display: 'block',
            background: 'linear-gradient(135deg, #df8a3c, #c2782e)',
            color: '#fff',
            padding: '12px 20px',
            borderRadius: '12px',
            fontWeight: 'bold',
            textDecoration: 'none'
          }}
        >
          Сайтты ачуу (Port 3000) →
        </a>
      </div>
    </div>
  )
}



function AppRoutes({ tours }) {
  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* Башкы бет жана конок барактары Port 3000 дарегиндеги заманбап сайтка багытталат */}
        <Route path="/" element={<HomePage />} />
        <Route path="/group-tours" element={<RedirectToSite path="group-tours.html" />} />
        <Route path="/private-tours" element={<RedirectToSite path="private-tours.html" />} />
        <Route path="/destinations" element={<RedirectToSite path="destinations.html" />} />
        <Route path="/dream-tour" element={<RedirectToSite path="dream-tour.html" />} />
        <Route path="/contacts" element={<RedirectToSite path="#contact" />} />

        {/* Admin giriş sayfası */}
        <Route
          path="/admin/login"
          element={<AdminLoginPage />}
        />

        {/* Admin dashboard */}
        <Route
          path="/admin"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminDashboardPage />
              </ErrorBoundary>
            </AdminLayout>
          }
        />

        {/* Admin tur yönetimi */}
        <Route
          path="/admin/tours"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminToursPage defaultViewMode="all" />
              </ErrorBoundary>
            </AdminLayout>
          }
        />
        <Route
          path="/admin/tours/group"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminToursPage defaultViewMode="group" />
              </ErrorBoundary>
            </AdminLayout>
          }
        />
        <Route
          path="/admin/tours/private"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminToursPage defaultViewMode="private" />
              </ErrorBoundary>
            </AdminLayout>
          }
        />
        <Route
          path="/admin/dream-tours"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminDreamTourPage />
              </ErrorBoundary>
            </AdminLayout>
          }
        />
        <Route
          path="/admin/tours/discounts"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminToursPage defaultViewMode="discounted" />
              </ErrorBoundary>
            </AdminLayout>
          }
        />
        <Route
          path="/admin/tours/details"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminTourDetailsPage />
              </ErrorBoundary>
            </AdminLayout>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminBookingsPage />
              </ErrorBoundary>
            </AdminLayout>
          }
        />

        <Route
          path="/admin/messages"
          element={
            <AdminLayout>
              <AdminMessagesPage />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/team"
          element={
            <AdminLayout>
              <AdminTeamPage />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/tours/dates"
          element={
            <AdminLayout>
              <AdminTourDatesPage />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <AdminLayout>
              <AdminAnalyticsPage />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/reviews"
          element={
            <AdminLayout>
              <AdminReviewsPage />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/attractions"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminAttractionsPage />
              </ErrorBoundary>
            </AdminLayout>
          }
        />

        <Route
          path="/admin/destinations"
          element={
            <AdminLayout>
              <ErrorBoundary>
                <AdminDestinationsPage />
              </ErrorBoundary>
            </AdminLayout>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <AdminLayout>
              <AdminSettingsPage />
            </AdminLayout>
          }
        />

        {/* 404 барак */}
        <Route
          path="*"
          element={
            <div style={{
              minHeight: '100vh',
              background: '#0f172a',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'system-ui, sans-serif',
              padding: '24px',
              textAlign: 'center'
            }}>
              <div style={{
                maxWidth: '440px',
                width: '100%',
                background: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '20px',
                padding: '36px 24px'
              }}>
                <h1 style={{ fontSize: '48px', fontWeight: '900', color: '#df8a3c', marginBottom: '8px' }}>404</h1>
                <p style={{ color: '#94a3b8', fontSize: '15px', marginBottom: '24px' }}>
                  Барак табылган жок.
                </p>
                <a
                  href="/admin"
                  style={{
                    display: 'block',
                    background: 'linear-gradient(135deg, #df8a3c, #c2782e)',
                    color: '#fff',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    textDecoration: 'none',
                    marginBottom: '10px'
                  }}
                >
                  Админ панелге кирүү →
                </a>
                <a
                  href="http://localhost:3000"
                  style={{
                    display: 'block',
                    background: '#334155',
                    color: '#f1f5f9',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    textDecoration: 'none'
                  }}
                >
                  Негизги сайтка өтүү (Port 3000)
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </>
  )
}

export default function App() {
  const [tours, setTours] = useState([])

  useEffect(() => {
    const host = typeof window !== 'undefined' && window.location?.hostname ? window.location.hostname : '127.0.0.1'
    fetch(`http://${host}:8000/tours/?active_only=true`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }

        return response.json()
      })
      .then((data) => {
        setTours(Array.isArray(data) ? data : [])
      })
      .catch((error) => {
        console.error('API fetch error:', error)
        setTours([])
      })
  }, [])

  return (
    <ErrorBoundary>
      <Router>
        <AppRoutes tours={tours} />
      </Router>
    </ErrorBoundary>
  )
}
