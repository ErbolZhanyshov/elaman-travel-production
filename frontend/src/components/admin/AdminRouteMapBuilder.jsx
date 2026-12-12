import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Navigation,
  Search,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Crosshair,
  MapPin,
  Upload,
  Link2,
  Check,
  AlertCircle,
  Save,
  Pencil,
  Info,
  Lock,
  Unlock,
} from 'lucide-react'

// Waypoint letter generator: 0 -> A, 1 -> B, 2 -> C ... 25 -> Z, 26 -> AA, 27 -> AB ...
function getWaypointLabel(index) {
  let label = ''
  let num = index
  while (num >= 0) {
    label = String.fromCharCode(65 + (num % 26)) + label
    num = Math.floor(num / 26) - 1
  }
  return label || 'A'
}

// Distance approximation in km using Haversine formula
function estimateDistanceKm([lat1, lon1], [lat2, lon2]) {
  const R = 6371 // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c * 1.25 // 1.25 winding factor for roads
}

export default function AdminRouteMapBuilder({
  locations = [],
  onChange,
  uploadDetailImage,
  uploadingDetailImage,
  imageSource,
  inputClass = 'w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none focus:border-black focus:bg-white focus:ring-1 focus:ring-black transition',
}) {
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const polylinesRef = useRef([])
  const isDraggingRef = useRef(false)
  const prevPointsCountRef = useRef(-1)
  const [mapLoaded, setMapLoaded] = useState(false)

  // Keep a synchronous ref to current locations to avoid stale closures
  const locationsRef = useRef(locations)
  useEffect(() => {
    locationsRef.current = locations
  }, [locations])

  // Search state (Nominatim worldwide geocoder)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  // Route stats & notification
  const [routeStats, setRouteStats] = useState({
    distanceKm: null,
    durationText: null,
    calculating: false,
  })
  const [statusNotice, setStatusNotice] = useState('')
  const [locImageTabs, setLocImageTabs] = useState({})

  const showNotice = useCallback((text) => {
    setStatusNotice(text)
    setTimeout(() => {
      setStatusNotice((current) => (current === text ? '' : current))
    }, 4500)
  }, [])

  // Check if an unsaved point currently exists
  const unsavedIndex = locations.findIndex((loc) => !loc.is_saved)
  const hasUnsaved = unsavedIndex !== -1
  const unsavedLabel = hasUnsaved ? getWaypointLabel(unsavedIndex) : ''
  const nextLabel = getWaypointLabel(locations.length)

  // 1. Ensure Leaflet is loaded and protected against missing element pos
  useEffect(() => {
    function checkL() {
      if (typeof window !== 'undefined' && window.L) {
        if (window.L.DomUtil && !window.L.DomUtil.__safeGetPos) {
          window.L.DomUtil.__safeGetPos = true
          const orig = window.L.DomUtil.getPosition
          window.L.DomUtil.getPosition = function (el) {
            if (!el) return new window.L.Point(0, 0)
            try {
              return orig.call(this, el)
            } catch (_) {
              return el._leaflet_pos || new window.L.Point(0, 0)
            }
          }
        }
        setMapLoaded(true)
        return true
      }
      return false
    }

    if (checkL()) return

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link')
      link.id = 'leaflet-css'
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)
    }

    if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script')
      script.id = 'leaflet-js'
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.onload = () => setMapLoaded(true)
      document.head.appendChild(script)
    } else {
      const interval = setInterval(() => {
        if (checkL()) clearInterval(interval)
      }, 100)
      return () => clearInterval(interval)
    }
  }, [])

  // 2. Initialize Leaflet Map
  useEffect(() => {
    if (!mapLoaded || !mapContainerRef.current || mapInstanceRef.current) return
    const L = window.L
    if (!L) return

    try {
      const map = L.map(mapContainerRef.current, {
        scrollWheelZoom: true,
        zoomControl: true,
      })

      const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        subdomains: ['a', 'b', 'c'],
      })

      const topoLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '© Esri, USGS',
          maxZoom: 18,
        }
      )

      osmLayer.addTo(map)

      try {
        L.control
          .layers(
            {
              'Стандарттык жол картасы': osmLayer,
              'Тоо рельефи (Топо)': topoLayer,
            },
            null,
            { position: 'topright' }
          )
          .addTo(map)
      } catch (_) {}

      map.setView([41.5, 75.0], 6)

      // Map Click Handler: Reads from locationsRef to ALWAYS have latest array
      map.on('click', (e) => {
        const currentLocs = locationsRef.current || []
        const currentUnsavedIdx = currentLocs.findIndex((l) => !l.is_saved)

        // Rule 5: Cannot select next point until current point is saved!
        if (currentUnsavedIdx !== -1) {
          const lockedLabel = getWaypointLabel(currentUnsavedIdx)
          showNotice(
            `⚠️ Сураныч, алгач «${lockedLabel}» чекитинин маалыматтарын толтуруп «💾 Сактоо» баскычын басыңыз. Андан кийин гана кийинки чекитти тандай аласыз.`
          )
          const cardEl = document.getElementById(`waypoint-card-${currentUnsavedIdx}`)
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
          return
        }

        const lat = Number(e.latlng.lat.toFixed(5))
        const lng = Number(e.latlng.lng.toFixed(5))
        const nextIdx = currentLocs.length
        const pointLabel = getWaypointLabel(nextIdx)

        const newPoint = {
          name: `${pointLabel} чекити`,
          city: '',
          description: '',
          image_url: '',
          sort_order: nextIdx,
          latitude: lat,
          longitude: lng,
          is_saved: false, // Must be saved by admin before next point is selectable
        }

        const updated = [...currentLocs, newPoint]
        onChange(updated)
        showNotice(
          `📍 «${pointLabel}» чекити картадан тандалды. Атын текшерип, «💾 ${pointLabel} чекитин сактоо» баскычын басыңыз.`
        )

        // Async Reverse Geocoding via OpenStreetMap Nominatim
        fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14`,
          { headers: { 'Accept-Language': 'ky,ru,en,tr' } }
        )
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!data || !data.address) return
            const addr = data.address
            const placeName =
              addr.tourism ||
              addr.leisure ||
              addr.natural ||
              addr.village ||
              addr.town ||
              addr.city ||
              addr.hamlet ||
              data.name
            const cityName = addr.county || addr.state || addr.country || ''

            if (placeName) {
              onChange((prev) => {
                const list = Array.isArray(prev) ? prev : []
                return list.map((item, idx) => {
                  if (idx === nextIdx && item.name === `${pointLabel} чекити`) {
                    return {
                      ...item,
                      name: placeName,
                      city: item.city || cityName,
                    }
                  }
                  return item
                })
              })
            }
          })
          .catch(() => {})
      })

      mapInstanceRef.current = map

      setTimeout(() => map.invalidateSize(), 200)
      setTimeout(() => map.invalidateSize(), 600)
    } catch (err) {
      console.error('Failed to init admin route map:', err)
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove()
        } catch (_) {}
        mapInstanceRef.current = null
      }
    }
  }, [mapLoaded, onChange, showNotice])

  // 3. Update Markers & Polylines whenever locations change
  useEffect(() => {
    const map = mapInstanceRef.current
    const L = window.L
    if (!map || !L) return

    if (isDraggingRef.current) return
    try {
      map.closePopup()
    } catch (_) {}

    // Clear previous markers
    markersRef.current.forEach((m) => {
      try {
        map.removeLayer(m)
      } catch (_) {}
    })
    markersRef.current = []

    // Clear previous polylines
    polylinesRef.current.forEach((p) => {
      try {
        map.removeLayer(p)
      } catch (_) {}
    })
    polylinesRef.current = []

    // Filter valid coordinate points
    const validPoints = locations
      .map((loc, idx) => ({
        ...loc,
        originalIndex: idx,
        label: getWaypointLabel(idx),
        lat: Number(loc.latitude),
        lng: Number(loc.longitude),
      }))
      .filter(
        (loc) =>
          !isNaN(loc.lat) &&
          !isNaN(loc.lng) &&
          loc.lat !== 0 &&
          loc.lng !== 0 &&
          loc.latitude !== null &&
          loc.longitude !== null &&
          loc.latitude !== '' &&
          loc.longitude !== ''
      )

    if (validPoints.length === 0) {
      setRouteStats({ distanceKm: null, durationText: null, calculating: false })
      return
    }

    const totalValid = validPoints.length

    // Render Markers
    validPoints.forEach((point, i) => {
      const isStart = i === 0
      const isEnd = i === totalValid - 1 && totalValid > 1
      const isUnsaved = !point.is_saved
      const label = point.label

      let bgStyle = 'background:#2563EB;box-shadow:0 0 0 3px #ffffff, 0 4px 12px rgba(37,99,235,0.45);'
      if (isStart) {
        bgStyle = 'background:#10B981;box-shadow:0 0 0 3px #ffffff, 0 4px 12px rgba(16,185,129,0.5);'
      } else if (isEnd) {
        bgStyle = 'background:#EF4444;box-shadow:0 0 0 3px #ffffff, 0 4px 12px rgba(239,68,68,0.5);'
      }

      // If unsaved point, add pulsing amber ring to highlight on map
      const unsavedRing = isUnsaved
        ? 'outline:3px dashed #F59E0B;outline-offset:3px;box-shadow:0 0 0 4px #FEF3C7, 0 0 16px rgba(245,158,11,0.6);'
        : ''

      const icon = L.divIcon({
        className: 'admin-route-marker',
        html: `<div style="${bgStyle}${unsavedRing}width:34px;height:34px;border-radius:50%;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:14px;cursor:grab;font-family:sans-serif;user-select:none;">${label}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18],
      })

      const marker = L.marker([point.lat, point.lng], {
        icon,
        draggable: true,
        title: `${label}: ${point.name || 'Токтоочу жай'}`,
      }).addTo(map)

      marker.on('dragstart', () => {
        isDraggingRef.current = true
      })

      // Drag marker to adjust location (defer onChange to let Leaflet's Draggable._onUp complete cleanly)
      marker.on('dragend', (e) => {
        const newPos = e.target.getLatLng()
        const newLat = Number(newPos.lat.toFixed(5))
        const newLng = Number(newPos.lng.toFixed(5))

        setTimeout(() => {
          isDraggingRef.current = false
          onChange((prev) =>
            (Array.isArray(prev) ? prev : []).map((item, idx) =>
              idx === point.originalIndex
                ? { ...item, latitude: newLat, longitude: newLng }
                : item
            )
          )
          showNotice(
            `📍 «${point.name || label}» чекитинин орду жылдырылды (${newLat}, ${newLng})`
          )
        }, 20)
      })

      // Marker popup with delete and save actions
      const popupContent = document.createElement('div')
      popupContent.style.minWidth = '200px'
      popupContent.style.fontFamily = 'sans-serif'
      popupContent.innerHTML = `
        <div style="font-size:11px;font-weight:800;color:${
          isStart ? '#059669' : isEnd ? '#DC2626' : '#2563EB'
        };text-transform:uppercase;">
          ${isStart ? 'А чекити (Башталышы)' : isEnd ? `${label} чекити (Аякташы)` : `Аралык чекит #${label}`}
        </div>
        <div style="font-size:14px;font-weight:800;color:#111827;margin-top:2px;">${escapeHtml(
          point.name || 'Аталышы жок'
        )}</div>
        ${point.city ? `<div style="font-size:12px;color:#6B7280;margin-top:2px;">📍 ${escapeHtml(point.city)}</div>` : ''}
        <div style="font-size:11px;color:#9CA3AF;margin-top:4px;font-family:monospace;">${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}</div>
        <div style="margin-top:6px;display:inline-block;padding:2px 8px;border-radius:100px;font-size:10px;font-weight:700;${
          point.is_saved
            ? 'background:#D1FAE5;color:#065F46;'
            : 'background:#FEF3C7;color:#92400E;'
        }">
          ${point.is_saved ? '✓ Сакталган' : '🟡 Сактала элек (Сактоо талап кылынат)'}
        </div>
        <div style="margin-top:8px;padding-top:6px;border-top:1px solid #E5E7EB;display:flex;justify-content:space-between;gap:6px;">
          <button id="del-btn-${point.originalIndex}" style="background:#FEE2E2;color:#DC2626;border:none;padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">
            🗑 Өчүрүү
          </button>
          ${
            !point.is_saved
              ? `<button id="save-btn-${point.originalIndex}" style="background:#10B981;color:#fff;border:none;padding:4px 8px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">
                  💾 Сактоо
                </button>`
              : ''
          }
        </div>
      `

      marker.bindPopup(popupContent)
      marker.on('popupopen', () => {
        const delBtn = document.getElementById(`del-btn-${point.originalIndex}`)
        if (delBtn) {
          delBtn.onclick = () => {
            handleRemoveLocation(point.originalIndex)
            map.closePopup()
          }
        }
        const saveBtn = document.getElementById(`save-btn-${point.originalIndex}`)
        if (saveBtn) {
          saveBtn.onclick = () => {
            handleSavePoint(point.originalIndex)
            map.closePopup()
          }
        }
      })

      markersRef.current.push(marker)
    })

    // Draw Polylines between ALL points in sequential order
    const coordsList = validPoints.map((p) => [p.lat, p.lng])

    if (coordsList.length >= 2) {
      // Immediate connected polyline so route line NEVER disappears
      const glowLine = L.polyline(coordsList, {
        color: '#93C5FD',
        weight: 8,
        opacity: 0.45,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map)

      const mainLine = L.polyline(coordsList, {
        color: '#2563EB',
        weight: 4,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map)

      polylinesRef.current.push(glowLine, mainLine)

      // Fit map bounds only when point count changes (prevents interrupting ongoing user edits)
      if (prevPointsCountRef.current !== totalValid) {
        prevPointsCountRef.current = totalValid
        try {
          map.fitBounds(mainLine.getBounds(), { padding: [50, 50], animate: false })
        } catch (_) {}
      }

      // Calculate approximate straight distance as instant baseline
      let approxKm = 0
      for (let i = 0; i < coordsList.length - 1; i++) {
        approxKm += estimateDistanceKm(coordsList[i], coordsList[i + 1])
      }
      setRouteStats({
        distanceKm: Math.round(approxKm),
        durationText: null,
        calculating: true,
      })

      // Asynchronously fetch OSRM for real road geometry
      const osrmCoordinates = validPoints.map((p) => `${p.lng},${p.lat}`).join(';')
      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${osrmCoordinates}?overview=full&geometries=geojson`

      fetch(osrmUrl)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.code === 'Ok' && data.routes && data.routes.length > 0) {
            const route = data.routes[0]
            const curvedCoords = route.geometry.coordinates.map((c) => [c[1], c[0]])
            const km = Math.round(route.distance / 1000)
            const hours = Math.floor(route.duration / 3600)
            const mins = Math.round((route.duration % 3600) / 60)
            const durText = hours > 0 ? `${hours} саат ${mins} мүнөт` : `${mins} мүнөт`

            if (mapInstanceRef.current && glowLine && mainLine) {
              glowLine.setLatLngs(curvedCoords)
              mainLine.setLatLngs(curvedCoords)
            }

            setRouteStats({
              distanceKm: km,
              durationText: durText,
              calculating: false,
            })
          } else {
            setRouteStats((prev) => ({ ...prev, calculating: false }))
          }
        })
        .catch(() => {
          setRouteStats((prev) => ({ ...prev, calculating: false }))
        })
    } else if (coordsList.length === 1) {
      map.setView(coordsList[0], 12)
      setRouteStats({ distanceKm: null, durationText: null, calculating: false })
    }
  }, [locations])

  // 4. Save Point Handler: marks point as is_saved: true and unlocks next point!
  function handleSavePoint(index) {
    const currentLocs = locationsRef.current || []
    const point = currentLocs[index]
    if (!point) return

    const trimmedName = (point.name || '').trim()
    if (!trimmedName) {
      alert(`Сураныч, «${getWaypointLabel(index)}» чекити үчүн жердин атын жазыңыз.`)
      return
    }

    const label = getWaypointLabel(index)
    const nextLbl = getWaypointLabel(index + 1)

    const updated = currentLocs.map((loc, idx) =>
      idx === index ? { ...loc, name: trimmedName, is_saved: true } : loc
    )

    onChange(updated)
    showNotice(
      `✓ «${label}» чекити ийгиликтүү сакталды! Эми картадан «${nextLbl}» чекитин тандай аласыз.`
    )
  }

  // 5. Edit Point Handler: marks point as is_saved: false to allow editing
  function handleEditPoint(index) {
    const currentLocs = locationsRef.current || []
    const label = getWaypointLabel(index)
    const updated = currentLocs.map((loc, idx) =>
      idx === index ? { ...loc, is_saved: false } : loc
    )
    onChange(updated)
    showNotice(
      `✏️ «${label}» чекити оңдоо режиминде. Маалыматтарды киргизип, «💾 Сактоо» баскычын басыңыз.`
    )
  }

  // 6. Delete Point Handler: removes point and smoothly re-indexes (A, B, C, D...)
  function handleRemoveLocation(index) {
    const currentLocs = locationsRef.current || []
    const label = getWaypointLabel(index)
    const loc = currentLocs[index]

    const confirmed = window.confirm(
      `«${loc?.name || `${label} чекити`}» локациясын маршруттан өчүрүүнү каалайсызбы?\n\nӨчүрүлгөндөн кийин бардык чекиттердин ирети (A, B, C, D...) автоматтык түрдө кайра түзүлөт.`
    )
    if (!confirmed) return

    const filtered = currentLocs.filter((_, i) => i !== index)
    // Recalculate sort_order
    filtered.forEach((item, i) => {
      item.sort_order = i
    })

    onChange(filtered)
    showNotice(`🗑 «${label}» чекити өчүрүлдү. Калган чекиттердин ирети кайра түзүлдү.`)
  }

  // 7. Reorder handlers: Move Up / Move Down
  function handleMoveUp(index) {
    if (index <= 0) return
    const currentLocs = locationsRef.current || []
    const updated = [...currentLocs]
    const temp = updated[index]
    updated[index] = updated[index - 1]
    updated[index - 1] = temp
    updated.forEach((loc, i) => {
      loc.sort_order = i
    })
    onChange(updated)
    showNotice(`«${temp.name || 'Чекит'}» бир тепкич жогору жылдырылды`)
  }

  function handleMoveDown(index) {
    const currentLocs = locationsRef.current || []
    if (index >= currentLocs.length - 1) return
    const updated = [...currentLocs]
    const temp = updated[index]
    updated[index] = updated[index + 1]
    updated[index + 1] = temp
    updated.forEach((loc, i) => {
      loc.sort_order = i
    })
    onChange(updated)
    showNotice(`«${temp.name || 'Чекит'}» бир тепкич төмөн жылдырылды`)
  }

  // 8. Focus Point on Map
  function handleFocusOnMap(index) {
    const map = mapInstanceRef.current
    const loc = locationsRef.current?.[index]
    if (!map || !loc || loc.latitude === null || loc.longitude === null) return
    const lat = Number(loc.latitude)
    const lng = Number(loc.longitude)
    if (isNaN(lat) || isNaN(lng)) return
    map.flyTo([lat, lng], 13, { duration: 1 })
    const marker = markersRef.current[index]
    if (marker) {
      setTimeout(() => marker.openPopup(), 400)
    }
  }

  function handleFitAll() {
    const map = mapInstanceRef.current
    if (!map || polylinesRef.current.length === 0) return
    const line = polylinesRef.current[1] || polylinesRef.current[0]
    if (line) {
      map.fitBounds(line.getBounds(), { padding: [50, 50] })
    }
  }

  function handleClearAll() {
    if (locations.length === 0) return
    if (!window.confirm('Маршруттагы бардык чекиттерди тазалоону каалайсызбы?')) return
    onChange([])
    showNotice('Маршрут толугу менен тазаланды')
  }

  // 9. Worldwide Search Nominatim handler
  async function handleSearchSubmit(e) {
    if (e) {
      if (typeof e.preventDefault === 'function') e.preventDefault()
      if (typeof e.stopPropagation === 'function') e.stopPropagation()
    }
    const query = searchQuery.trim()
    if (!query) return
    setSearching(true)
    setSearchOpen(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
        { headers: { 'Accept-Language': 'ky,ru,en,tr' } }
      )
      if (res.ok) {
        const data = await res.json()
        setSearchResults(Array.isArray(data) ? data : [])
      } else {
        setSearchResults([])
      }
    } catch (err) {
      console.error('Search error:', err)
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }

  function handleSelectSearchResult(item) {
    const currentLocs = locationsRef.current || []
    const currentUnsavedIdx = currentLocs.findIndex((l) => !l.is_saved)

    if (currentUnsavedIdx !== -1) {
      const lockedLabel = getWaypointLabel(currentUnsavedIdx)
      alert(
        `Сураныч, алгач «${lockedLabel}» чекитинин маалыматтарын толтуруп «💾 Сактоо» баскычын басыңыз. Андан кийин гана кийинки чекитти тандай аласыз.`
      )
      return
    }

    const lat = parseFloat(Number(item.lat).toFixed(5))
    const lng = parseFloat(Number(item.lon).toFixed(5))
    const map = mapInstanceRef.current
    if (map) {
      map.flyTo([lat, lng], 13, { duration: 1.2 })
    }

    const nextIdx = currentLocs.length
    const label = getWaypointLabel(nextIdx)
    const name = item.name || item.display_name.split(',')[0] || `${label} чекити`
    const city = item.display_name.split(',').slice(1, 3).join(',').trim()

    const newPoint = {
      name,
      city,
      description: '',
      image_url: '',
      sort_order: nextIdx,
      latitude: lat,
      longitude: lng,
      is_saved: false, // In editing state until saved
    }

    const updated = [...currentLocs, newPoint]
    onChange(updated)
    showNotice(
      `📍 «${label}» чекити кошулду: ${name}. Маалыматтарын текшерип «💾 ${label} чекитин сактоо» баскычын басыңыз.`
    )
    setSearchOpen(false)
    setSearchQuery('')
  }

  function updateLocationField(index, field, value) {
    onChange((prev) =>
      (Array.isArray(prev) ? prev : []).map((loc, i) =>
        i === index ? { ...loc, [field]: value } : loc
      )
    )
  }

  return (
    <div className="space-y-6">
      {/* Toast Notice */}
      {statusNotice && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold rounded-2xl animate-fade-in shadow-xs">
          <Check size={16} className="text-emerald-600 flex-shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Step-by-Step Flow Guidance Banner */}
      <div
        className={`p-4 rounded-3xl border transition-all ${
          hasUnsaved
            ? 'bg-amber-50/90 border-amber-300 text-amber-950 shadow-sm'
            : locations.length === 0
            ? 'bg-blue-50/90 border-blue-200 text-blue-950'
            : 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 ${
              hasUnsaved
                ? 'bg-amber-400 text-black font-black'
                : locations.length === 0
                ? 'bg-blue-600 text-white font-black'
                : 'bg-emerald-600 text-white font-black'
            }`}
          >
            {hasUnsaved ? <Lock size={16} /> : locations.length === 0 ? '1' : <Unlock size={16} />}
          </div>

          <div className="flex-1 space-y-1">
            <h5 className="text-xs sm:text-sm font-extrabold flex items-center gap-2">
              {hasUnsaved ? (
                <>
                  <span>
                    🟡 Учурдагы кадам: «{unsavedLabel}» чекитин толтуруп, сактаңыз!
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">
                    Кийинки чекит убактылуу кулпуланды
                  </span>
                </>
              ) : locations.length === 0 ? (
                <span>📍 1-кадам: Картадан А чекитин (Старт) тандаңыз</span>
              ) : (
                <>
                  <span>
                    🟢 Бардык {locations.length} чекит сакталды!
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900">
                    Кийинки «{nextLabel}» чекитине даяр
                  </span>
                </>
              )}
            </h5>

            <p className="text-xs opacity-90 leading-relaxed">
              {hasUnsaved ? (
                <>
                  «{unsavedLabel}» чекитинин атын киргизип, төмөндөгү жашыл <strong>«💾 {unsavedLabel} чекитин сактоо»</strong> баскычын басыңыз. Сакталгандан кийин гана картадан кийинки чекитти тандай аласыз.
                </>
              ) : locations.length === 0 ? (
                'Картанын каалаган жерине басып же издөө аркылуу маршруттун эң биринчи (А) чекитин тандаңыз.'
              ) : (
                `Картанын каалаган жерин басып же издөөдөн кийинки «${nextLabel}» чекитин кошуңуз. Мурунку бардык чекиттер жана маршрут сызыгы толугу менен сакталат.`
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Map Card */}
      <div className="rounded-3xl border border-gray-200 overflow-hidden bg-white shadow-md">
        {/* Map Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h4 className="text-sm sm:text-base font-extrabold flex items-center gap-1.5 tracking-tight">
                <Navigation size={17} className="text-amber-400" />
                Интерактивдүү Маршрут & Карта Түзүүчү
              </h4>
            </div>
            <p className="text-xs text-slate-300">
              Чекиттер: <strong>A ➔ B ➔ C ➔ D ➔ E...</strong> кезеги менен сакталат. Дүйнөнүн каалаган жеринде иштейт.
            </p>
          </div>

          {/* Map action controls */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {locations.length > 0 && (
              <button
                type="button"
                onClick={handleFitAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/10"
                title="Бардык чекиттерди картага батыруу"
              >
                <Crosshair size={14} className="text-amber-400" />
                Бардыгын көрүү
              </button>
            )}

            {locations.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-bold transition border border-red-400/30"
                title="Маршрутту тазалоо"
              >
                <Trash2 size={14} />
                Тазалоо
              </button>
            )}
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="p-3 bg-slate-100 border-b border-gray-200 relative">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    e.stopPropagation()
                    handleSearchSubmit(e)
                  }
                }}
                placeholder="🔍 Дүйнө жүзү боюнча шаар, тоо же жер издеңиз (мис: Бишкек, Ala-Archa, Karakol, Cappadocia, Almaty...)"
                className="w-full pl-10 pr-24 py-2.5 bg-white border border-gray-300 rounded-xl text-xs outline-none focus:border-black focus:ring-1 focus:ring-black transition shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setSearchResults([])
                    setSearchOpen(false)
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black p-1"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                handleSearchSubmit(e)
              }}
              disabled={searching || !searchQuery.trim()}
              className="px-4 py-2.5 bg-black hover:bg-gray-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50 flex-shrink-0 cursor-pointer"
            >
              {searching ? 'Издөөдө...' : 'Издөө'}
            </button>
          </div>

          {/* Search Dropdown */}
          {searchOpen && (
            <div className="absolute left-3 right-3 top-full mt-1 z-30 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden max-h-64 overflow-y-auto">
              <div className="p-2 border-b border-gray-100 flex items-center justify-between text-xs font-bold text-gray-600 bg-gray-50">
                <span>Издөө натыйжалары ({searchResults.length}):</span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-gray-400 hover:text-black"
                >
                  ✕ Жабуу
                </button>
              </div>
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-gray-500">
                  {searching ? 'Издөө жүрүп жатат...' : 'Эч нерсе табылган жок.'}
                </div>
              ) : (
                searchResults.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSearchResult(item)}
                    className="w-full text-left p-3 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 flex items-start gap-2.5 transition text-xs"
                  >
                    <MapPin size={16} className="text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-gray-900 truncate">
                        {item.name || item.display_name.split(',')[0]}
                      </div>
                      <div className="text-[11px] text-gray-500 line-clamp-1">{item.display_name}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-100 text-blue-700 font-bold text-[10px] flex-shrink-0">
                      ➕ Кошуу
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Leaflet Map Canvas */}
        <div className="relative">
          <div
            ref={mapContainerRef}
            className="w-full h-[470px] bg-slate-100"
            style={{ zIndex: 1 }}
          />

          {/* Interactive Mode Badge on Map */}
          <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-xs px-3.5 py-2 rounded-full border border-gray-200 text-xs font-bold text-gray-800 shadow-md flex items-center gap-2 pointer-events-none">
            {hasUnsaved ? (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
                <span>«{unsavedLabel}» чекити тандалды — Сактап бүтмөйүнчө жаңы чекит кошулбайт</span>
              </>
            ) : (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>
                  Картаны басып «{nextLabel}» чекитин кошуңуз
                </span>
              </>
            )}
          </div>
        </div>

        {/* Road Stats Bar */}
        <div className="p-4 bg-slate-50 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-gray-700">Маршрут абалы:</span>
            {locations.length === 0 ? (
              <span className="text-gray-400">Азырынча чекиттер кошула элек</span>
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">
                  ✓ {locations.length} чекиттен турган маршрут
                </span>
                {routeStats.distanceKm !== null && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    📍 Жол аралыгы: ~{routeStats.distanceKm} км
                  </span>
                )}
                {routeStats.durationText && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                    ⏱ Жол убактысы: {routeStats.durationText}
                  </span>
                )}
                {routeStats.calculating && (
                  <span className="text-gray-400 animate-pulse">Жол аралыгы эсептелүүдө...</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Waypoints Sequence List & Step-by-Step Forms */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div>
            <h4 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span>Маршруттагы токтоочу жайлардын тизмеси</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-gray-100 text-gray-800">
                {locations.length}
              </span>
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Ар бир чекитти маалыматын толтургандан кийин <strong>«💾 Сактоо»</strong> баскычы менен бекитиңиз.
            </p>
          </div>
        </div>

        {locations.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-gray-300 p-8 text-center bg-gray-50/50">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <MapPin size={24} />
            </div>
            <h5 className="text-sm font-bold text-gray-800">Бул турга азырынча маршрут кошула элек</h5>
            <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
              Жогорудагы картанын каалаган жерин басып же издөө аркылуу эң биринчи <strong>А чекитин</strong> тандаңыз.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {locations.map((location, index) => {
              const isStart = index === 0
              const isEnd = index === locations.length - 1 && locations.length > 1
              const label = getWaypointLabel(index)
              const isUnsaved = !location.is_saved
              const hasCoords =
                location.latitude !== null &&
                location.latitude !== '' &&
                location.longitude !== null &&
                location.longitude !== '' &&
                !isNaN(Number(location.latitude)) &&
                !isNaN(Number(location.longitude))

              return (
                <div
                  key={index}
                  id={`waypoint-card-${index}`}
                  className={`rounded-3xl border p-5 sm:p-6 transition shadow-sm space-y-4 ${
                    isUnsaved
                      ? 'bg-amber-50/50 border-amber-300 ring-2 ring-amber-400/30'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {/* Card Header with Badges & Save/Edit/Delete Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black text-white shadow-xs ${
                          isStart
                            ? 'bg-emerald-600'
                            : isEnd
                            ? 'bg-rose-600'
                            : 'bg-blue-600'
                        }`}
                      >
                        {label}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          isStart
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : isEnd
                            ? 'bg-rose-50 text-rose-800 border border-rose-200'
                            : 'bg-blue-50 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {isStart
                          ? 'А чекити (Башталышы / Старт)'
                          : isEnd
                          ? `${label} чекити (Аякташы / Финиш)`
                          : `Аралык чекит #${label}`}
                      </span>

                      {/* Saved / Unsaved Status Badge */}
                      {location.is_saved ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <Check size={12} /> Сакталды
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-200 text-amber-900 border border-amber-300 animate-pulse">
                          🟡 Сактала элек (Сактоо талап кылынат)
                        </span>
                      )}

                      {hasCoords && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-700 font-mono">
                          📍 {Number(location.latitude).toFixed(4)}, {Number(location.longitude).toFixed(4)}
                        </span>
                      )}
                    </div>

                    {/* Top Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* CRITICAL: "💾 Kaydet" Button on each point */}
                      {!location.is_saved ? (
                        <button
                          type="button"
                          onClick={() => handleSavePoint(index)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition shadow-md"
                          title={`${label} чекитин сактоо`}
                        >
                          <Save size={15} />
                          <span>💾 {label} чекитин сактоо</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleEditPoint(index)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-700 hover:border-amber-400 hover:bg-amber-50 text-xs font-bold transition"
                          title="Оңдоо"
                        >
                          <Pencil size={13} className="text-amber-600" />
                          <span>Оңдоо</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleFocusOnMap(index)}
                        disabled={!hasCoords}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-gray-200 text-gray-700 hover:border-blue-400 hover:bg-blue-50 text-xs font-bold transition disabled:opacity-40"
                        title="Картадан көрүү"
                      >
                        <Crosshair size={13} className="text-blue-600" />
                        <span className="hidden sm:inline">Картадан көрүү</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                        className="p-1.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 transition"
                        title="Бир тепкич жогору жылдыруу"
                      >
                        <ArrowUp size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === locations.length - 1}
                        className="p-1.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 transition"
                        title="Бир тепкич төмөн жылдыруу"
                      >
                        <ArrowDown size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveLocation(index)}
                        className="p-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition"
                        title="Өчүрүү"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Inputs Grid */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-gray-700 flex items-center justify-between">
                        <span>
                          Жердин аталышы <span className="text-red-500">*</span>
                        </span>
                        {!location.is_saved && (
                          <span className="text-[11px] font-semibold text-amber-700">
                            Атын жазып, жогорудагы «💾 Сактоо» басыңыз
                          </span>
                        )}
                      </span>
                      <input
                        type="text"
                        value={location.name ?? ''}
                        onChange={(e) => updateLocationField(index, 'name', e.target.value)}
                        placeholder="Мисалы: Бишкек шаары, Сон-Көл, Ала-Арча"
                        required
                        className={`${inputClass} ${
                          !location.is_saved
                            ? 'border-amber-300 bg-white ring-1 ring-amber-300 font-bold'
                            : ''
                        }`}
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-gray-700">Шаар / Аймак / Өлкө</span>
                      <input
                        type="text"
                        value={location.city ?? ''}
                        onChange={(e) => updateLocationField(index, 'city', e.target.value)}
                        placeholder="Мисалы: Чүй, Нарын облусу, Казакстан"
                        className={inputClass}
                      />
                    </label>

                    {/* Coordinates Inputs */}
                    <div className="sm:col-span-2 grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-200">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-bold text-gray-600">Кеңдик (Latitude)</span>
                        <input
                          type="number"
                          step="any"
                          value={location.latitude ?? ''}
                          onChange={(e) => updateLocationField(index, 'latitude', e.target.value)}
                          placeholder="Мисалы: 42.8746"
                          className={`${inputClass} bg-white text-xs`}
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-[11px] font-bold text-gray-600">Узундук (Longitude)</span>
                        <input
                          type="number"
                          step="any"
                          value={location.longitude ?? ''}
                          onChange={(e) => updateLocationField(index, 'longitude', e.target.value)}
                          placeholder="Мисалы: 74.5698"
                          className={`${inputClass} bg-white text-xs`}
                        />
                      </label>
                    </div>

                    {/* Description textarea */}
                    <div className="sm:col-span-2">
                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-gray-700">Сыпаттамасы (Кыскача маалымат)</span>
                        <textarea
                          rows={2}
                          value={location.description ?? ''}
                          onChange={(e) => updateLocationField(index, 'description', e.target.value)}
                          placeholder="Бул жер тууралуу кыскача маалымат, маанилүү фактылар..."
                          className={inputClass}
                        />
                      </label>
                    </div>

                    {/* Photo Upload Area */}
                    <div className="sm:col-span-2 space-y-2 rounded-2xl border border-gray-200 p-4 bg-gray-50/50">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                          <Upload size={14} className="text-gray-500" />
                          Локациянын сүрөтү
                        </span>
                        {location.image_url && (
                          <button
                            type="button"
                            onClick={() => updateLocationField(index, 'image_url', '')}
                            className="text-xs font-bold text-red-600 hover:underline"
                          >
                            Сүрөттү өчүрүү
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1 p-0.5 bg-gray-200/70 rounded-lg w-fit">
                        <button
                          type="button"
                          onClick={() => setLocImageTabs((prev) => ({ ...prev, [index]: 'file' }))}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                            (locImageTabs[index] || 'file') === 'file'
                              ? 'bg-white text-gray-900 shadow-xs'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <Upload size={12} />
                          Файл жүктөө
                        </button>
                        <button
                          type="button"
                          onClick={() => setLocImageTabs((prev) => ({ ...prev, [index]: 'url' }))}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition ${
                            locImageTabs[index] === 'url'
                              ? 'bg-white text-gray-900 shadow-xs'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <Link2 size={12} />
                          URL шилтеме
                        </button>
                      </div>

                      {(locImageTabs[index] || 'file') === 'file' ? (
                        <label className="cursor-pointer group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white p-4 text-center transition-all hover:border-black hover:bg-gray-50 shadow-2xs">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={uploadingDetailImage !== ''}
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file && uploadDetailImage) {
                                uploadDetailImage('location', file, index)
                              }
                              e.target.value = ''
                            }}
                            className="hidden"
                          />

                          {location.image_url ? (
                            <div className="w-full flex flex-col sm:flex-row items-center gap-4">
                              <div className="relative overflow-hidden rounded-xl border border-gray-200 w-full sm:w-44 h-28 flex-shrink-0 bg-gray-100">
                                <img
                                  src={imageSource ? imageSource(location.image_url) : location.image_url}
                                  alt={location.name || 'Сүрөт'}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="text-left flex-1 space-y-1">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <Check size={11} /> Сүрөт жүктөлдү
                                </span>
                                <p className="text-xs font-bold text-gray-800">
                                  {uploadingDetailImage === `location-${index}`
                                    ? 'Жүктөлүүдө...'
                                    : 'Башка сүрөт коюу үчүн басыңыз'}
                                </p>
                                <p className="text-[11px] text-gray-400">JPG, PNG же WebP · 10 MB чейин</p>
                              </div>
                            </div>
                          ) : (
                            <div className="py-2 flex flex-col items-center gap-2">
                              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition-all shadow-xs">
                                <Upload
                                  size={18}
                                  className={uploadingDetailImage === `location-${index}` ? 'animate-bounce' : ''}
                                />
                              </div>
                              <p className="text-xs font-bold text-gray-800">
                                {uploadingDetailImage === `location-${index}`
                                  ? 'Сүрөт жүктөлүүдө...'
                                  : 'Локациянын сүрөтүн жүктөө үчүн басыңыз'}
                              </p>
                              <span className="text-[11px] text-gray-400">Файлды тандаңыз (JPG, PNG, WebP)</span>
                            </div>
                          )}
                        </label>
                      ) : (
                        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
                          <input
                            type="url"
                            value={location.image_url || ''}
                            onChange={(e) => updateLocationField(index, 'image_url', e.target.value)}
                            placeholder="https://... сүрөт URL шилтемесин коюңуз"
                            className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-xs outline-none focus:border-black focus:bg-white font-mono text-gray-800 transition"
                          />
                          {location.image_url ? (
                            <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                              <div className="relative overflow-hidden rounded-xl border border-gray-200 w-full sm:w-44 h-28 flex-shrink-0 bg-gray-100">
                                <img
                                  src={imageSource ? imageSource(location.image_url) : location.image_url}
                                  alt={location.name || 'Сүрөт'}
                                  className="w-full h-full object-cover"
                                  onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                                  onLoad={(e) => { e.currentTarget.style.opacity = '1' }}
                                />
                              </div>
                              <div className="text-left flex-1 space-y-1">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <Check size={11} /> URL боюнча сүрөт коюлду
                                </span>
                                <p className="text-xs text-gray-500 font-mono break-all line-clamp-2">
                                  {location.image_url}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-gray-400">
                              Интернеттеги сүрөттүн толук шилтемесин (https://...) жогорудагы талаага коюңуз.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bottom Save Button (if unsaved) */}
                    {!location.is_saved && (
                      <div className="sm:col-span-2 pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleSavePoint(index)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition shadow-md"
                        >
                          <Save size={16} />
                          <span>💾 {label} чекитин сактоо (Андан соң кийинки чекитти тандаңыз)</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
