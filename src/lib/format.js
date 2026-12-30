export function money(n, currency = 'د.م.') {
  const v = Number(n || 0)
  return `${v.toLocaleString('en-US', { maximumFractionDigits: 0 })} ${currency}`
}

export function money2(n, currency = 'د.م.') {
  const v = Number(n || 0)
  return `${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`
}

export function dateShort(iso) {
  const d = new Date(iso)
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())}`
}

export function dateTime(iso) {
  const d = new Date(iso)
  const p = (x) => String(x).padStart(2, '0')
  return `${dateShort(iso)} · ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function relDays(iso) {
  const diff = Math.round((Date.now() - new Date(iso).getTime()) / 86400000)
  if (diff <= 0) return 'اليوم'
  if (diff === 1) return 'أمس'
  if (diff < 30) return `قبل ${diff} يوم`
  return `قبل ${Math.round(diff / 30)} شهر`
}

export function downloadCsv(filename, rows) {
  const escape = (v) => {
    const s = String(v ?? '')
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const csv = '\uFEFF' + rows.map((r) => r.map(escape).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
