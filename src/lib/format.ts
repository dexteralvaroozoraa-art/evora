const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

/** Rp 1.250.000 */
export const formatIDR = (n: number) => idr.format(Math.round(n)).replace(/ /g, ' ')

/** Rp 245 jt / Rp 1,2 M — compact rupiah for large housing figures */
export function formatIDRCompact(n: number) {
  if (Math.abs(n) >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`
  if (Math.abs(n) >= 1_000_000) return `Rp ${(n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  if (Math.abs(n) >= 1_000) return `Rp ${(n / 1_000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`
  return formatIDR(n)
}

export const formatNumber = (n: number, digits = 1) => n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits })

export function formatTemp(c: number, unit: 'C' | 'F', digits = 0) {
  const v = unit === 'F' ? c * 9 / 5 + 32 : c
  return `${v.toFixed(digits)}°${unit}`
}

export function timeAgo(t: number) {
  const s = Math.max(1, Math.round((Date.now() - t) / 1000))
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  if (d < 7) return `${d} d ago`
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export const formatTime = (t: number) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const formatDate = (t: number | string) =>
  new Date(typeof t === 'string' ? t + (t.length === 10 ? 'T00:00:00' : '') : t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const formatDateTime = (t: number) => `${formatDate(t)} · ${formatTime(t)}`

/** Local YYYY-MM-DD (never toISOString, which shifts to UTC) */
export function localDate(offsetDays = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export const isValidPhone = (s: string) => /^\+?[0-9\s-]{8,16}$/.test(s.trim())
export const isValidEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())

export const greeting = () => {
  const h = new Date().getHours()
  return h < 11 ? 'Good morning' : h < 15 ? 'Good afternoon' : h < 19 ? 'Good evening' : 'Good night'
}

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
