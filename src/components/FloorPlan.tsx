import { MODULES } from '../data/ecosystem'

type Rect = { x: number; y: number; w: number; h: number; label: string; sub?: string; kind: 'base' | 'module' | 'wet' | 'outdoor' }

const BASE: Rect[] = [
  { x: 0, y: 0, w: 3.6, h: 3.6, label: 'Living & dining', kind: 'base' },
  { x: 3.6, y: 0, w: 2.4, h: 2.1, label: 'Kitchen', kind: 'base' },
  { x: 3.6, y: 2.1, w: 2.4, h: 1.5, label: 'Bath', kind: 'wet' },
  { x: 0, y: 3.6, w: 3.6, h: 2.4, label: 'Bedroom', kind: 'base' },
  { x: 3.6, y: 3.6, w: 2.4, h: 2.4, label: 'Workspace', kind: 'base' },
]
const TERRACE: Rect = { x: 0, y: 6, w: 6, h: 1.2, label: 'Terrace', kind: 'outdoor' }

/** Places selected modules around the 6 × 6 m EVORA BASE footprint. */
function place(moduleIds: string[]): Rect[] {
  const out: Rect[] = []
  let right = 0 // stacked height used on the right side
  let front = false
  let left = 0
  for (const id of moduleIds) {
    const m = MODULES.find(x => x.id === id)
    if (!m) continue
    const name = m.name.replace('Additional ', '').replace('Expanded Living Area', 'Living extension').replace('Multifunctional Room', 'Multi-room')
    if (id === 'living' && !front) { out.push({ x: 0, y: -m.area / 6, w: 6, h: m.area / 6, label: name, sub: `+${m.area} m²`, kind: 'module' }); front = true; continue }
    const h = m.area / 3
    if (right + h <= 6.01) { out.push({ x: 6, y: 6 - right - h, w: 3, h, label: name, sub: `+${m.area} m²`, kind: 'module' }); right += h; continue }
    if (!front && m.area >= 6) { out.push({ x: 0, y: -m.area / 6, w: 6, h: m.area / 6, label: name, sub: `+${m.area} m²`, kind: 'module' }); front = true; continue }
    out.push({ x: -3, y: left, w: 3, h, label: name, sub: `+${m.area} m²`, kind: 'module' }); left += h
  }
  return out
}

export function FloorPlan({ modules = [], className, compact, highlightNew = true, showTerrace = true }: { modules?: string[]; className?: string; compact?: boolean; highlightNew?: boolean; showTerrace?: boolean }) {
  const rects = [...BASE, ...place(modules), ...(showTerrace ? [TERRACE] : [])]
  const S = 40
  const minX = Math.min(...rects.map(r => r.x)) - 0.4
  const minY = Math.min(...rects.map(r => r.y)) - 0.4
  const maxX = Math.max(...rects.map(r => r.x + r.w)) + 0.4
  const maxY = Math.max(...rects.map(r => r.y + r.h)) + 0.4
  const area = 36 + modules.reduce((a, id) => a + (MODULES.find(m => m.id === id)?.area ?? 0), 0)

  return (
    <svg viewBox={`${minX * S} ${minY * S} ${(maxX - minX) * S} ${(maxY - minY) * S}`} className={className ?? 'h-auto w-full'} role="img" aria-label={`Floor plan, ${area} square metres`}>
      <defs>
        <pattern id="fp-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#D6A84B" strokeWidth="2" strokeOpacity="0.35" />
        </pattern>
        <pattern id="fp-deck" width="10" height="10" patternUnits="userSpaceOnUse">
          <line x1="0" y1="5" x2="10" y2="5" stroke="#244B35" strokeWidth="1" strokeOpacity="0.25" />
        </pattern>
      </defs>
      {rects.map((r, i) => {
        const isMod = r.kind === 'module'
        const fill = r.kind === 'outdoor' ? 'url(#fp-deck)' : isMod ? (highlightNew ? '#FBF5E8' : '#FFFFFF') : r.kind === 'wet' ? '#F1EADF' : '#FFFFFF'
        return (
          <g key={i}>
            <rect x={r.x * S} y={r.y * S} width={r.w * S} height={r.h * S} fill={fill} stroke={r.kind === 'outdoor' ? '#2F8059' : isMod && highlightNew ? '#B88A2E' : '#650D19'} strokeWidth={isMod || r.kind === 'outdoor' ? 2 : 3.5} strokeDasharray={r.kind === 'outdoor' ? '6 5' : isMod && highlightNew ? '9 5' : undefined} rx={2} />
            {isMod && highlightNew && <rect x={r.x * S} y={r.y * S} width={r.w * S} height={r.h * S} fill="url(#fp-hatch)" />}
            {!compact && r.w * S > 70 && r.h * S > 34 && (
              <text x={(r.x + r.w / 2) * S} y={(r.y + r.h / 2) * S + (r.sub ? -3 : 4)} textAnchor="middle" fontSize={r.w * S < 110 ? 11 : 12.5} fontWeight={600} fill={r.kind === 'outdoor' ? '#244B35' : isMod ? '#8F6A1F' : '#292326'} fontFamily="inherit">
                {r.label}
              </text>
            )}
            {!compact && r.sub && r.h * S > 48 && (
              <text x={(r.x + r.w / 2) * S} y={(r.y + r.h / 2) * S + 13} textAnchor="middle" fontSize={11} fill="#8F6A1F" fontFamily="inherit">{r.sub}</text>
            )}
          </g>
        )
      })}
      {/* front door */}
      <rect x={1.4 * S} y={6 * S - 3} width={0.9 * S} height={6} fill="#D6A84B" rx={2} />
    </svg>
  )
}

export const STAGE_MODULES: Record<36 | 45 | 60, string[]> = { 36: [], 45: ['bedroom'], 60: ['bedroom', 'office', 'guest'] }
