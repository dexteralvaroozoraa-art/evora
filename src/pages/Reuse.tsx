import { useState } from 'react'
import { Recycle, Leaf, Package, Repeat2, Calculator, PackageCheck, Bookmark, BookmarkCheck, Minus, Plus, Trash2, Truck, Sprout, Factory, Home, Blocks, PencilRuler } from 'lucide-react'
import { useEvora } from '../store/useEvora'
import { LIFECYCLE, COMPONENTS, REFURB_MODULES, TRADE_IN_RATES, CONDITION_FACTOR } from '../data/ecosystem'
import { Card, CardHeader, Button, Badge, PageHeader, SimTag, Select, Img, Segmented, Stat } from '../components/ui/primitives'
import { InquiryModal } from '../components/InquiryModal'
import { InquiryTracker } from './Planner'
import { cx, formatIDR, formatIDRCompact, formatNumber } from '../lib/format'
import { toast } from '../store/useToast'

const STEP_ICON = { design: PencilRuler, build: Factory, live: Home, expand: Blocks, reuse: Repeat2, recycle: Recycle } as const

type Line = { item: string; qty: number; condition: 'Excellent' | 'Good' | 'Fair' }
type Ask = { type: 'reuse' | 'trade-in'; title: string; summaryText: string; amount?: number; extra?: { label: string; options: string[] } }

export default function Reuse() {
  const [ask, setAsk] = useState<Ask | null>(null)
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<>EVORA RE:USE <SimTag label="Projected impact" /></>}
        title="Circular Living"
        description="Every EVORA component is designed to be recovered, refurbished and used again, so your home's materials keep their value long after you move on."
        actions={<Button variant="green" icon={<Truck size={16} />} onClick={() => setAsk({ type: 'reuse', title: 'Component recovery', summaryText: 'Component recovery pickup from EVORA Home', extra: { label: 'What would you like recovered?', options: ['Panels / modules from a renovation', 'Old smart devices & electronics', 'Furniture & fixtures', 'Not sure: request an assessment'] } })}>Request recovery</Button>}
      />

      <Impact />
      <Lifecycle />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:gap-6">
        <Catalogue />
        <TradeIn onSubmit={a => setAsk(a)} />
      </div>

      <Refurbished onAsk={m => setAsk({ type: 'reuse', title: `Reserve ${m.name}`, summaryText: `Refurbished module: ${m.name} (${m.area} m²)`, amount: m.price })} />

      <InquiryTracker type={['reuse', 'trade-in']} title="Your RE:USE requests" />

      <InquiryModal open={!!ask} onClose={() => setAsk(null)} type={ask?.type ?? 'reuse'} title={ask?.title ?? ''} subtitle="EVORA RE:USE · a circularity advisor will follow up (simulated)"
        summaryText={ask?.summaryText ?? ''} amount={ask?.amount} extra={ask?.extra}
        summary={ask && <div className="flex justify-between gap-3 text-[13px]"><b className="text-charcoal">{ask.summaryText}</b>{ask.amount ? <b className="whitespace-nowrap text-forest">{formatIDRCompact(ask.amount)}</b> : null}</div>} />
    </div>
  )
}

function Impact() {
  const reserved = useEvora(s => s.reserved.length)
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <Stat label="Materials designed for reuse" value="92%" hint="of your home by weight (design target)" icon={<Recycle size={17} />} tone="green" />
      <Stat label="Embodied CO₂ avoided" value="4.8 t" hint="vs conventional build (projected)" icon={<Leaf size={17} />} tone="green" />
      <Stat label="Site waste reduction" value="−78%" hint="factory build, dry joints (target)" icon={<Sprout size={17} />} tone="green" />
      <Stat label="Components reserved" value={String(reserved)} hint="in your RE:USE list" icon={<Bookmark size={17} />} />
    </div>
  )
}

function Lifecycle() {
  const [active, setActive] = useState('live')
  const idx = LIFECYCLE.findIndex(l => l.id === active)
  const step = LIFECYCLE[idx]
  const R = 120, C = 160
  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-1 items-center gap-6 p-5 sm:p-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[12px] font-semibold text-forest-500">The EVORA lifecycle</p>
          <h2 className="mt-1 text-[22px] font-bold tracking-tight text-charcoal">A home that never becomes waste</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-charcoal-500">DESIGN → BUILD → LIVE → EXPAND → REUSE → RECYCLE. Tap a stage to see what happens to your home's materials.</p>
          <div className="mt-5 rounded-2xl bg-forest-50 p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-[13px] font-bold text-white">{idx + 1}</span>
              <p className="text-[17px] font-bold text-forest-700">{step.label}</p>
              {step.id === 'live' && <Badge tone="green">You are here</Badge>}
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-forest-800">{step.text}</p>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => setActive(LIFECYCLE[(idx + LIFECYCLE.length - 1) % LIFECYCLE.length].id)}>Previous</Button>
              <Button size="sm" variant="green" onClick={() => setActive(LIFECYCLE[(idx + 1) % LIFECYCLE.length].id)}>Next stage</Button>
            </div>
          </div>
        </div>
        <div className="flex justify-center lg:col-span-7">
          <div className="relative aspect-square w-full max-w-[340px]">
            <svg viewBox="0 0 320 320" className="absolute inset-0 h-full w-full" aria-hidden>
              <circle cx={C} cy={C} r={R} fill="none" stroke="#E4EEE8" strokeWidth="14" />
              <circle cx={C} cy={C} r={R} fill="none" stroke="#2F8059" strokeWidth="14" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - (idx + 1) / 6)} transform={`rotate(-90 ${C} ${C})`} style={{ transition: 'stroke-dashoffset .5s ease' }} />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div><Recycle size={30} className="mx-auto text-forest" /><p className="mt-1 text-[13px] font-bold tracking-[0.14em] text-forest-700">RE:USE</p><p className="text-[12px] text-charcoal-500">closed loop</p></div>
            </div>
            {LIFECYCLE.map((l, i) => {
              const a = (i / 6) * 2 * Math.PI - Math.PI / 2
              const Icon = STEP_ICON[l.id as keyof typeof STEP_ICON]
              const on = l.id === active
              return (
                <button key={l.id} onClick={() => setActive(l.id)} aria-pressed={on} aria-label={l.label}
                  style={{ left: `${((C + R * Math.cos(a)) / 320) * 100}%`, top: `${((C + R * Math.sin(a)) / 320) * 100}%` }}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                  <span className={cx('grid h-12 w-12 place-items-center rounded-full border-2 shadow-card transition', on ? 'scale-110 border-forest bg-forest text-white' : i <= idx ? 'border-forest-500 bg-white text-forest' : 'border-cream-300 bg-white text-charcoal-400 hover:border-forest-500')}>
                    <Icon size={19} />
                  </span>
                  <span className={cx('mt-1 rounded-full bg-white/90 px-1.5 text-[12px] font-bold tracking-wide', on ? 'text-forest-700' : 'text-charcoal-500')}>{l.label.toUpperCase()}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </Card>
  )
}

function Catalogue() {
  const reserved = useEvora(s => s.reserved)
  const toggle = useEvora(s => s.toggleReserve)
  const [grade, setGrade] = useState<'all' | 'A' | 'B'>('all')
  const list = COMPONENTS.filter(c => grade === 'all' || c.grade === grade)
  return (
    <Card className="xl:col-span-7">
      <CardHeader title="Reusable components" subtitle="Recovered, tested and graded components for repairs or upgrades" icon={<Package size={18} />}
      />
      <div className="px-5 pt-4 sm:px-6"><Segmented size="sm" value={grade} onChange={setGrade} options={[{ value: 'all', label: 'All grades' }, { value: 'A', label: 'Grade A' }, { value: 'B', label: 'Grade B' }]} /></div>
      <ul className="divide-y divide-cream-200 px-5 pb-3 pt-1 sm:px-6">
        {list.map(c => {
          const on = reserved.includes(c.id)
          return (
            <li key={c.id} className="flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap">
              <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[13px] font-bold', c.grade === 'A' ? 'bg-forest-50 text-forest' : 'bg-gold-50 text-gold-700')}>{c.grade}</span>
              <div className="min-w-0 flex-1 basis-[calc(100%-3rem)] sm:basis-auto">
                <p className="text-[14px] font-semibold text-charcoal">{c.name}</p>
                <p className="text-[12.5px] text-charcoal-500"><Leaf size={11} className="mr-0.5 inline text-forest-500" />saves ~{c.co2} kg CO₂e · {c.stock} in stock</p>
              </div>
              <p className="ml-12 whitespace-nowrap text-[14px] font-bold tabular-nums text-charcoal sm:ml-0">{formatIDR(c.price)}</p>
              <Button size="sm" variant={on ? 'green' : 'secondary'} icon={on ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                onClick={() => { toggle(c.id); toast(on ? 'Removed from reserved list' : 'Component reserved for 7 days', c.name, on ? 'default' : 'success') }}>
                {on ? 'Reserved' : 'Reserve'}
              </Button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function TradeIn({ onSubmit }: { onSubmit: (a: Ask) => void }) {
  const items = Object.keys(TRADE_IN_RATES)
  const [lines, setLines] = useState<Line[]>([{ item: items[0], qty: 2, condition: 'Good' }])
  const value = lines.reduce((a, l) => a + TRADE_IN_RATES[l.item] * l.qty * CONDITION_FACTOR[l.condition], 0)
  const set = (i: number, patch: Partial<Line>) => setLines(ls => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  return (
    <Card className="flex flex-col xl:col-span-5">
      <CardHeader title="Trade-in estimator" subtitle="Return components and get credit toward EXPAND or CARE" icon={<Calculator size={18} />} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <ul className="space-y-3">
          {lines.map((l, i) => (
            <li key={i} className="rounded-xl bg-cream-100 p-3">
              <div className="flex gap-2">
                <Select aria-label="Component" value={l.item} onChange={e => set(i, { item: e.target.value })} className="flex-1">{items.map(it => <option key={it}>{it}</option>)}</Select>
                <Button size="sm" variant="ghost" aria-label="Remove line" disabled={lines.length === 1} onClick={() => setLines(ls => ls.filter((_, j) => j !== i))}><Trash2 size={14} /></Button>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="secondary" aria-label="Decrease quantity" disabled={l.qty <= 1} onClick={() => set(i, { qty: l.qty - 1 })}><Minus size={13} /></Button>
                  <span className="w-8 text-center text-[14px] font-bold tabular-nums">{l.qty}</span>
                  <Button size="sm" variant="secondary" aria-label="Increase quantity" disabled={l.qty >= 50} onClick={() => set(i, { qty: l.qty + 1 })}><Plus size={13} /></Button>
                </div>
                <Segmented size="sm" value={l.condition} onChange={v => set(i, { condition: v })} options={(['Excellent', 'Good', 'Fair'] as const).map(c => ({ value: c, label: c }))} />
              </div>
            </li>
          ))}
        </ul>
        <Button size="sm" variant="ghost" className="mt-2 self-start" icon={<Plus size={14} />} disabled={lines.length >= 5} onClick={() => setLines(ls => [...ls, { item: items[(ls.length) % items.length], qty: 1, condition: 'Good' }])}>Add component</Button>
        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between rounded-xl bg-forest-50 px-4 py-3">
            <span className="text-[13px] font-semibold text-forest-700">Estimated credit</span>
            <span className="text-[22px] font-bold tabular-nums text-forest">{formatIDR(value)}</span>
          </div>
          <p className="mt-1.5 text-[12px] text-charcoal-400">Indicative · final value confirmed after inspection</p>
          <Button className="mt-3 w-full" variant="green" icon={<PackageCheck size={16} />}
            onClick={() => onSubmit({ type: 'trade-in', title: 'Trade-in request', amount: value, summaryText: `Trade-in: ${lines.map(l => `${l.qty}× ${l.item} (${l.condition})`).join(', ')}`, extra: { label: 'Use credit for', options: ['EVORA EXPAND module', 'EVORA CARE subscription', 'Bank transfer'] } })}>
            Request trade-in
          </Button>
        </div>
      </div>
    </Card>
  )
}

function Refurbished({ onAsk }: { onAsk: (m: (typeof REFURB_MODULES)[number]) => void }) {
  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-bold text-charcoal">Refurbished modules</h2>
          <p className="text-[13px] text-charcoal-500">Certified pre-owned EXPAND modules with a full 5-year structural warranty</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {REFURB_MODULES.map(m => (
          <Card key={m.id} className="flex flex-col overflow-hidden sm:flex-row">
            <div className="relative h-44 sm:h-auto sm:w-56 sm:shrink-0">
              <Img src={m.image} alt={m.name} className="absolute inset-0 h-full w-full" />
              <span className="absolute left-3 top-3 rounded-full bg-forest px-2.5 py-1 text-[12px] font-bold text-white">−{m.saving}% vs new</span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="text-[16px] font-bold text-charcoal">{m.name}</p>
              <p className="mt-0.5 text-[12.5px] text-charcoal-500">{m.area} m² · {m.origin}</p>
              <p className="mt-3 text-[20px] font-bold text-forest">{formatIDR(m.price)}</p>
              <p className="text-[12px] text-charcoal-400">saves ≈ {formatNumber(Math.round(m.area * 0.11 * 10) / 10)} t CO₂e (projected)</p>
              <Button className="mt-auto self-start" size="sm" variant="green" onClick={() => onAsk(m)}>Request this module</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
