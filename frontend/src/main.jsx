import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AdminLanguageProvider } from './context/AdminLanguageContext'

// Global safety net for unhandled client errors
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    console.error('Global window error:', event.error || event.message)
    const root = document.getElementById('root')
    if (root && (!root.innerHTML || root.innerHTML.trim() === '')) {
      root.innerHTML = `
        <div style="min-height:100vh;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:center;font-family:sans-serif;padding:24px;">
          <div style="max-width:500px;background:#1e293b;padding:32px;border-radius:16px;border:1px solid #ef4444;text-align:center;">
            <h2 style="color:#ef4444;margin-bottom:12px;">Колдонмону жүктөөдө ката кетти</h2>
            <p style="color:#94a3b8;font-size:14px;margin-bottom:20px;">${event.message || 'Күтүлбөгөн ката чыкты'}</p>
            <button onclick="window.location.reload()" style="background:#df8a3c;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">Кайра жүктөө</button>
          </div>
        </div>
      `
    }
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AdminLanguageProvider>
      <App />
    </AdminLanguageProvider>
  </React.StrictMode>
)
