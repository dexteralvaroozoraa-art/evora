import { useState } from 'react'
import { Check, Plus, Ruler, CalendarDays, Blocks, AlertTriangle, Send, RotateCcw } from 'lucide-react'
import { MODULES } from '../data/ecosystem'
import { HOME } from '../data/seed'
import { Card, Button, Badge, PageHeader, SimTag, Segmented, Img, Bar } from '../components/ui/primitives'
import { FloorPlan } from '../components/FloorPlan'
import { GrowthJourney } from '../components/GrowthJourney'
import { InquiryModal } from '../components/InquiryModal'
import { InquiryTracker } from './Planner'
import { cx, formatIDR, formatIDRCompact } from '../lib/format'

const FOUNDATION_EXT = 45_000_000

export default function Expand() {
  const [selected, setSelected] = useState<string[]>([])
  const [plan, setPlan] = useState<'cash' | '12' | '24' | '36'>('24')
  const [open, setOpen] = useState(false)

  const mods = selected.map(id => MODULES.find(m => m.id === id)!)
  const added = mods.reduce((a, m) => a + m.area, 0)
  const newArea = HOME.area + added
  const over = newArea > HOME.maxArea
  const price = mods.reduce((a, m) => a + m.price, 0) + (over ? FOUNDATION_EXT : 0)
  const days = mods.length ? Math.max(...mods.map(m => m.days)) + (mods.length - 1) * 3 : 0
  const beds = HOME.bedrooms + selected.filter(id => id === 'bedroom' || id === 'guest').length
  const months = plan === 'cash' ? 0 : Number(plan)
  const rate = months === 12 ? 0 : 0.06
  const monthly = months ? (price * (1 + rate * (months / 12))) / months : 0

  const toggle = (id: string) => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]))

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<>EVORA EXPAND <SimTag label="Indicative pricing" /></>}
        title="Home Expansion"
        description="Add factory-finished modules to your EVORA BASE as life changes. Installation takes days, not months, and you stay at home throughout."
      />

      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-bold text-charcoal">Your home-growth journey</h2>
            <p className="text-[13.5px] text-charcoal-500">From a 36 m² starter home to a 60 m² family home on the same foundation.</p>
          </div>
          <div className="w-full max-w-xs">
            <div className="mb-1 flex justify-between text-[12.5px]"><span className="text-charcoal-500">Foundation capacity used</span><b className="tabular-nums text-charcoal">{HOME.area} / {HOME.maxArea} m²</b></div>
            <Bar value={HOME.area} max={HOME.maxArea} tone="gold" />
          </div>
        </div>
        <GrowthJourney current={HOME.stage} />
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <h2 className="mb-3 text-[17px] font-bold text-charcoal">Available modules</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {MODULES.map(m => {
              const on = selected.includes(m.id)
              return (
                <Card key={m.id} className={cx('flex flex-col overflow-hidden transition', on && 'ring-2 ring-burgundy')}>
                  <div className="relative h-40">
                    <Img src={m.image} alt={m.name} className="h-full w-full" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-bold text-burgundy backdrop-blur">+{m.area} m²</span>
                    {on && <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-burgundy text-white"><Check size={16} /></span>}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[16px] font-bold text-charcoal">{m.name}</p>
                    <p className="mt-1 flex-1 text-[13px] leading-relaxed text-charcoal-500">{m.description}</p>
                    <div className="mt-3 flex items-center gap-3 text-[12.5px] text-charcoal-500">
                      <span className="inline-flex items-center gap-1"><Ruler size={13} /> {m.area} m²</span>
                      <span className="inline-flex items-center gap-1"><CalendarDays size={13} /> ~{m.days} days</span>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div><p className="text-[12px] text-charcoal-400">Indicative price</p><p className="text-[17px] font-bold text-burgundy">{formatIDRCompact(m.price)}</p></div>
                      <Button size="sm" variant={on ? 'primary' : 'secondary'} onClick={() => toggle(m.id)} icon={on ? <Check size={14} /> : <Plus size={14} />}>{on ? 'Selected' : 'Select'}</Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        <div className="xl:col-span-5">
          <Card className="overflow-hidden xl:sticky xl:top-[96px]">
            <div className="flex items-center justify-between border-b border-cream-300/70 px-5 py-4">
              <div>
                <p className="text-[12px] font-semibold text-gold-700">Configuration review</p>
                <p className="text-[18px] font-bold text-charcoal">{newArea} m² · {beds} bedroom{beds > 1 ? 's' : ''}</p>
              </div>
              {selected.length > 0 && <Button size="sm" variant="ghost" icon={<RotateCcw size={13} />} onClick={() => setSelected([])}>Reset</Button>}
            </div>
            <div className="bg-cream-50 px-6 py-5">
              <FloorPlan modules={selected} className="mx-auto h-[240px] w-full" />
              <p className="mt-2 text-center text-[12px] text-charcoal-400">Existing home in burgundy · new modules hatched in gold</p>
            </div>
            <div className="space-y-3 px-5 py-4">
              {!mods.length && <p className="rounded-xl bg-cream-100 p-4 text-center text-[13px] text-charcoal-500"><Blocks size={18} className="mx-auto mb-1 text-burgundy" />Select one or more modules to see your new layout and price.</p>}
              {mods.map(m => (
                <div key={m.id} className="flex items-center justify-between gap-3 text-[13.5px]">
                  <span className="text-charcoal-600">{m.name} <span className="text-charcoal-400">· +{m.area} m²</span></span>
                  <span className="whitespace-nowrap font-semibold tabular-nums text-charcoal">{formatIDR(m.price)}</span>
                </div>
              ))}
              {over && (
                <div className="rounded-xl border border-gold/30 bg-gold-50 p-3 text-[12.5px] text-gold-700">
                  <p className="flex items-center gap-1.5 font-semibold"><AlertTriangle size={14} /> Exceeds the {HOME.maxArea} m² foundation by {newArea - HOME.maxArea} m²</p>
                  <p className="mt-0.5">Includes a foundation extension of {formatIDR(FOUNDATION_EXT)} and a permit amendment.</p>
                </div>
              )}
              {mods.length > 0 && (
                <>
                  <div className="flex items-baseline justify-between border-t border-cream-300 pt-3">
                    <span className="font-semibold text-charcoal">Total (indicative)</span>
                    <span className="text-[22px] font-bold tabular-nums text-burgundy">{formatIDR(price)}</span>
                  </div>
                  <p className="text-[12.5px] text-charcoal-500">Installation ≈ {days} working days on site · home stays occupied</p>
                  <div>
                    <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Payment option</p>
                    <Segmented full size="sm" value={plan} onChange={setPlan} options={[{ value: 'cash', label: 'Cash' }, { value: '12', label: '12 mo' }, { value: '24', label: '24 mo' }, { value: '36', label: '36 mo' }]} />
                    <p className="mt-2 text-[13px] text-charcoal-600">
                      {plan === 'cash' ? <>Pay {formatIDR(price)} in 3 milestones (30 / 50 / 20%).</> : <>≈ <b className="text-charcoal">{formatIDR(monthly)}/month</b> · {rate ? '6% flat p.a.' : '0% instalment'} (illustrative)</>}
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="border-t border-cream-300/70 bg-cream-50 p-4">
              <Button className="w-full" size="lg" disabled={!mods.length} onClick={() => setOpen(true)} icon={<Send size={16} />}>Submit expansion inquiry</Button>
            </div>
          </Card>
        </div>
      </div>

      <InquiryTracker type="expansion" title="Your expansion inquiries" />

      <InquiryModal open={open} onClose={() => setOpen(false)} type="expansion" title="Expansion inquiry" subtitle="EVORA EXPAND · site survey and fixed quote"
        summaryText={`Expansion: ${mods.map(m => m.name).join(' + ')} → ${newArea} m²`} amount={price}
        extra={{ label: 'Payment preference', options: ['Cash (milestones)', '12-month instalment', '24-month instalment', '36-month instalment', 'Home-equity financing'] }}
        summary={<div className="text-[13px]"><div className="flex justify-between gap-3"><b className="text-charcoal">{mods.map(m => m.name).join(' + ')}</b><b className="whitespace-nowrap text-burgundy">{formatIDRCompact(price)}</b></div><p className="text-charcoal-500">{HOME.area} → {newArea} m² · {beds} bedrooms · ~{days} days</p></div>} />
      <p className="text-[12px] text-charcoal-400"><Badge tone="neutral">Note</Badge> Prices are indicative estimates for demonstration and exclude permits, land and taxes.</p>
    </div>
  )
}
