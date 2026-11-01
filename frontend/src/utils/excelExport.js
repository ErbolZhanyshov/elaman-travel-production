import * as XLSX from 'xlsx'

/**
 * Universal Excel exporter using XLSX with automatic column width calculation
 * and clean Kyrgyz/Russian headers.
 */
export function exportToExcel({ filename, sheetName = 'Sheet1', data, columns }) {
  if (!data || data.length === 0) {
    alert('Экспорттоо үчүн маалымат жок.')
    return
  }

  // Transform rows to match the column definitions
  const rows = data.map((item, index) => {
    const row = { '№': index + 1 }
    columns.forEach((col) => {
      const val = typeof col.selector === 'function' ? col.selector(item) : item[col.key]
      row[col.header] = val ?? '—'
    })
    return row
  })

  // Create worksheet and workbook
  const worksheet = XLSX.utils.json_to_sheet(rows)

  // Compute column widths dynamically
  const colWidths = Object.keys(rows[0] || {}).map((key) => {
    const maxLength = rows.reduce((max, r) => {
      const valStr = String(r[key] || '')
      return Math.max(max, valStr.length)
    }, key.length)
    return { wch: Math.min(Math.max(maxLength + 3, 10), 45) }
  })
  worksheet['!cols'] = colWidths

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)

  const dateStr = new Date().toISOString().split('T')[0]
  const fullFilename = `${filename}_${dateStr}.xlsx`

  XLSX.writeFile(workbook, fullFilename)
}

/**
 * Export Bookings to Excel
 */
export function exportBookingsToExcel(bookings) {
  const statusLabels = {
    pending: 'Күтүүдө',
    confirmed: 'Ырасталды',
    cancelled: 'Жокко чыгарылды',
  }

  const columns = [
    { header: 'ID', key: 'id' },
    { header: 'Кардардын аты', selector: (b) => `${b.first_name || ''} ${b.last_name || ''}`.trim() },
    { header: 'Телефон', key: 'phone' },
    { header: 'Email', key: 'email' },
    { header: 'Турдун аталышы', selector: (b) => b.tour_title || `Тур #${b.tour_id}` },
    { header: 'Тандалган дата', selector: (b) => b.preferred_date || '—' },
    { header: 'Адам саны', selector: (b) => `${b.people_count || 1} адам` },
    { header: 'Турдун баасы ($)', selector: (b) => b.tour_price ? `$${b.tour_price}` : '—' },
    { header: 'Жалпы сумма ($)', selector: (b) => b.total_amount ? `$${b.total_amount}` : (b.tour_price ? `$${b.tour_price * (b.people_count || 1)}` : '—') },
    { header: 'Статусу', selector: (b) => statusLabels[b.status] || b.status },
    { header: 'Кардардын каалоосу', key: 'message' },
    { header: 'Брондолгон убакыт', selector: (b) => b.created_at ? new Date(b.created_at).toLocaleString('ru-RU') : '—' },
  ]

  exportToExcel({
    filename: 'elaman_travel_bookings',
    sheetName: 'Брондоолор',
    data: bookings,
    columns,
  })
}

/**
 * Export Inquiries to Excel
 */
export function exportInquiriesToExcel(inquiries) {
  const statusLabels = {
    new: 'Жаңы',
    contacted: 'Байланышылды',
    closed: 'Жабылды',
  }

  const columns = [
    { header: 'ID', key: 'id' },
    { header: 'Аты-жөнү', selector: (i) => `${i.first_name || ''} ${i.last_name || ''}`.trim() },
    { header: 'Телефон', key: 'phone' },
    { header: 'Email', key: 'email' },
    { header: 'Бөлүм / Баракча', key: 'source_page' },
    { header: 'Кабар / Суроо', key: 'message' },
    { header: 'Статусу', selector: (i) => statusLabels[i.status] || i.status },
    { header: 'Келген убактысы', selector: (i) => i.created_at ? new Date(i.created_at).toLocaleString('ru-RU') : '—' },
  ]

  exportToExcel({
    filename: 'elaman_travel_inquiries',
    sheetName: 'Сурамдар',
    data: inquiries,
    columns,
  })
}

/**
 * Export Tours to Excel
 */
export function exportToursToExcel(tours) {
  const columns = [
    { header: 'ID', key: 'id' },
    { header: 'Турдун аталышы', key: 'title' },
    { header: 'URL Slug', key: 'slug' },
    { header: 'Мөөнөтү (күн)', selector: (t) => `${t.duration_days} күн` },
    { header: 'Негизги баасы', selector: (t) => `${t.price} ${t.currency || 'USD'}` },
    { header: 'Жеңилдик барбы?', selector: (t) => t.is_discounted ? `Ооба (${t.discount_percent}%)` : 'Жок' },
    { header: 'Жеңилдетилген баасы', selector: (t) => t.is_discounted ? `${(Number(t.price) * (1 - Number(t.discount_percent || 0)/100)).toFixed(2)} ${t.currency || 'USD'}` : '—' },
    { header: 'Статусу', selector: (t) => t.is_active ? 'Активдүү' : 'Өчүк' },
    { header: 'Сүрөттөмөсү', key: 'description' },
  ]

  exportToExcel({
    filename: 'elaman_travel_tours',
    sheetName: 'Турлар',
    data: tours,
    columns,
  })
}

/**
 * Export Financial & Analytics Report to Excel
 */
export function exportAnalyticsReportToExcel(analytics) {
  if (!analytics) return

  const workbook = XLSX.utils.book_new()

  // Sheet 1: Key Summary
  const summaryData = [
    { 'Көрсөткүч': 'Жалпы ырасталган киреше', 'Мааниси': `$${analytics.total_revenue?.toLocaleString() || 0}` },
    { 'Көрсөткүч': 'Күтүүдөгү потенциалдуу киреше', 'Мааниси': `$${analytics.pending_revenue?.toLocaleString() || 0}` },
    { 'Көрсөткүч': 'Жалпы брондоолордун саны', 'Мааниси': analytics.total_bookings || 0 },
    { 'Көрсөткүч': 'Ырасталган брондор', 'Мааниси': analytics.confirmed_bookings || 0 },
    { 'Көрсөткүч': 'Күтүүдөгү брондор', 'Мааниси': analytics.pending_bookings || 0 },
    { 'Көрсөткүч': 'Жокко чыгарылган брондор', 'Мааниси': analytics.cancelled_bookings || 0 },
    { 'Көрсөткүч': 'Жалпы сурамдар / кабарлар', 'Мааниси': analytics.total_inquiries || 0 },
    { 'Көрсөткүч': 'Конверсия деңгээли', 'Мааниси': `${analytics.conversion_rate || 0}%` },
    { 'Көрсөткүч': 'Активдүү турлардын саны', 'Мааниси': analytics.total_tours || 0 },
  ]
  const wsSummary = XLSX.utils.json_to_sheet(summaryData)
  wsSummary['!cols'] = [{ wch: 35 }, { wch: 25 }]
  XLSX.utils.book_append_sheet(workbook, wsSummary, 'Жалпы финансылык отчет')

  // Sheet 2: Monthly Trend
  if (analytics.monthly_trend && analytics.monthly_trend.length > 0) {
    const monthlyRows = analytics.monthly_trend.map((m, idx) => ({
      '№': idx + 1,
      'Ай / Мезгил': m.month_label,
      'Брондоолордун саны': m.bookings,
      'Киреше ($)': `$${m.revenue?.toLocaleString() || 0}`,
    }))
    const wsMonthly = XLSX.utils.json_to_sheet(monthlyRows)
    wsMonthly['!cols'] = [{ wch: 6 }, { wch: 20 }, { wch: 22 }, { wch: 18 }]
    XLSX.utils.book_append_sheet(workbook, wsMonthly, 'Айлык динамика')
  }

  // Sheet 3: Top Tours
  if (analytics.top_tours && analytics.top_tours.length > 0) {
    const tourRows = analytics.top_tours.map((t, idx) => ({
      '№': idx + 1,
      'Турдун аталышы': t.tour_title,
      'Брондоолор саны': t.bookings_count,
      'Жалпы катышуучулар (адам)': t.people_count,
      'Табылган киреше ($)': `$${t.revenue?.toLocaleString() || 0}`,
    }))
    const wsTours = XLSX.utils.json_to_sheet(tourRows)
    wsTours['!cols'] = [{ wch: 6 }, { wch: 38 }, { wch: 18 }, { wch: 26 }, { wch: 20 }]
    XLSX.utils.book_append_sheet(workbook, wsTours, 'Турлар боюнча киреше')
  }

  const dateStr = new Date().toISOString().split('T')[0]
  XLSX.writeFile(workbook, `elaman_travel_full_report_${dateStr}.xlsx`)
}
