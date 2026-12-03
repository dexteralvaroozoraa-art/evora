import type { ReactNode } from 'react'

export const CHART = {
  elec: '#850F20',
  elecSoft: '#E6B9BF',
  water: '#2F8059',
  prev: '#D5C4A4',
  grid: '#EFE6D8',
  axis: '#8A8184',
}

/** Recharts custom tooltip */
export function ChartTip({ active, payload, label, fmt, title }: {
  active?: boolean
  payload?: { name: string; value: number; color?: string; fill?: string; stroke?: string; dataKey?: string }[]
  label?: string
  fmt?: (v: number, key?: string) => ReactNode
  title?: (label: string) => ReactNode
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-[150px] rounded-xl border border-cream-300 bg-white/95 px-3 py-2.5 shadow-lift backdrop-blur">
      <p className="mb-1.5 text-[12px] font-semibold text-charcoal-500">{title ? title(String(label)) : label}</p>
      <ul className="space-y-1">
        {payload.map(p => (
          <li key={p.dataKey ?? p.name} className="flex items-center justify-between gap-4 text-[13px]">
            <span className="flex items-center gap-1.5 text-charcoal-600">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.color ?? p.fill ?? p.stroke }} />
              {p.name}
            </span>
            <span className="font-bold tabular-nums text-charcoal">{fmt ? fmt(p.value, p.dataKey) : p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {items.map(i => (
        <li key={i.label} className="flex items-center gap-1.5 text-[12.5px] text-charcoal-600">
          <span className="h-2.5 w-2.5 rounded-sm" style={i.dashed ? { border: `2px dashed ${i.color}` } : { background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  )
}
