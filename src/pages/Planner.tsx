import { useMemo, useState } from 'react'
import { Minus, Plus, Save, Sparkles, Trash2, Users, BedDouble, Wallet, MessageSquareText, GitCompare, Check, AlertTriangle, PencilRuler, RefreshCw } from 'lucide-react'
import { useEvora } from '../store/useEvora'
import { CONFIGS, STYLES, LIFESTYLES, estimatePlan, recommendSize, type PlanSize } from '../data/ecosystem'
import { Card, CardHeader, Button, Badge, PageHeader, SimTag, Segmented, Field, Input, Empty, Bar } from '../components/ui/primitives'
import { Modal } from '../components/ui/Modal'
import { FloorPlan, STAGE_MODULES } from '../components/FloorPlan'
import { GrowthJourney } from '../components/GrowthJourney'
import { InquiryModal } from '../components/InquiryModal'
import { cx, formatDate, formatIDR, formatIDRCompact } from '../lib/format'
import { toast } from '../store/useToast'
import type { Inquiry } from '../lib/types'

const BUDGET_MIN = 150_000_000
const BUDGET_MAX = 800_000_000

export default function Planner() {
  const [size, setSize] = useState<PlanSize>(36)
  const [budget, setBudget] = useState(320_000_000)
  const [household, setHousehold] = useState(2)
  const [bedrooms, setBedrooms] = useState(1)
  const [lifestyle, setLifestyle] = useState<string[]>(['wfh'])
  const [style, setStyle] = useState('tropical')
  const [saveOpen, setSaveOpen] = useState(false)
  const [consultOpen, setConsultOpen] = useState(false)

  const cfg = CONFIGS.find(c => c.size === size)!
  const est = useMemo(() => estimatePlan(size, style, lifestyle, bedrooms), [size, style, lifestyle, bedrooms])
  const rec = recommendSize(household, bedrooms)
  const fit = est.total <= budget
  const loan = est.total * 0.8
  const r = 0.075 / 12, n = 15 * 12
  const monthly = (loan * r) / (1 - Math.pow(1 + r, -n))

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<>EVORA STUDIO <SimTag label="Indicative pricing" /></>}
        title="Home Planner"
        description="Design a starter home that fits today's budget — and see exactly how it can grow. Prices are indicative estimates excluding land."
        actions={<><Button variant="secondary" icon={<Save size={16} />} onClick={() => setSaveOpen(true)}>Save configuration</Button><Button icon={<MessageSquareText size={16} />} onClick={() => setConsultOpen(true)}>Request consultation</Button></>}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-5 xl:col-span-7">
          <Card className="p-5 sm:p-6">
            <p className="mb-3 text-[13px] font-semibold text-charcoal-600">1 · Home configuration</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {CONFIGS.map(c => (
                <button key={c.size} onClick={() => setSize(c.size)} aria-pressed={size === c.size}
                  className={cx('overflow-hidden rounded-2xl border-2 text-left transition', size === c.size ? 'border-burgundy shadow-lift' : 'border-cream-300 hover:border-beige')}>
                  <div className="relative h-24"><img src={c.image} alt="" className="h-full w-full object-cover" /><span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[12px] font-bold text-burgundy">Stage {c.stage}</span></div>
                  <div className="p-3">
                    <p className="text-[18px] font-bold text-charcoal">{c.size === 36 ? '30–36' : c.size} m²</p>
                    <p className="text-[12.5px] font-semibold text-gold-700">{c.name} · {c.tagline}</p>
                    <p className="mt-1 text-[12px] text-charcoal-500">{c.bedrooms} bed · {c.bathrooms} bath · from {formatIDRCompact(c.base)}</p>
                  </div>
                </button>
              ))}
            </div>
            {rec !== size && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/30 bg-gold-50 px-4 py-3">
                <p className="flex items-center gap-2 text-[13px] text-gold-700"><Sparkles size={15} /> For {household} {household === 1 ? 'person' : 'people'} and {bedrooms} bedroom{bedrooms > 1 ? 's' : ''}, we recommend the <b>{rec} m²</b> configuration.</p>
                <Button size="sm" variant="gold" onClick={() => setSize(rec)}>Use {rec} m²</Button>
              </div>
            )}
          </Card>

          <Card className="p-5 sm:p-6">
            <p className="mb-4 text-[13px] font-semibold text-charcoal-600">2 · Budget & household</p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Your budget (IDR)" hint={`Between ${formatIDRCompact(BUDGET_MIN)} and ${formatIDRCompact(BUDGET_MAX)}`}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative sm:w-56">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-charcoal-500">Rp</span>
                      <Input inputMode="numeric" value={budget.toLocaleString('id-ID')} className="pl-10 tabular-nums"
                        onChange={e => { const v = Number(e.target.value.replace(/\D/g, '')); if (!Number.isNaN(v)) setBudget(Math.min(BUDGET_MAX * 2, v)) }}
                        onBlur={() => setBudget(b => Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, b)))} aria-label="Budget in rupiah" />
                    </div>
                    <input type="range" className="evora-range flex-1" min={BUDGET_MIN} max={BUDGET_MAX} step={5_000_000} value={Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, budget))} onChange={e => setBudget(Number(e.target.value))} aria-label="Budget slider"
                      style={{ ['--pct' as string]: `${((Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, budget)) - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%` }} />
                  </div>
                </Field>
              </div>
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-charcoal-600"><Users size={14} /> Household size</p>
                <div className="flex items-center gap-3">
                  <button aria-label="Fewer people" disabled={household <= 1} onClick={() => setHousehold(h => h - 1)} className="grid h-11 w-11 place-items-center rounded-xl border border-cream-300 bg-white hover:border-burgundy disabled:opacity-40"><Minus size={16} /></button>
                  <span className="w-16 text-center text-[20px] font-bold tabular-nums text-charcoal">{household}</span>
                  <button aria-label="More people" disabled={household >= 6} onClick={() => setHousehold(h => h + 1)} className="grid h-11 w-11 place-items-center rounded-xl border border-cream-300 bg-white hover:border-burgundy disabled:opacity-40"><Plus size={16} /></button>
                  <span className="text-[12.5px] text-charcoal-500">{household === 1 ? 'person' : 'people'}</span>
                </div>
              </div>
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-charcoal-600"><BedDouble size={14} /> Bedrooms needed</p>
                <Segmented value={String(bedrooms)} onChange={v => setBedrooms(Number(v))} options={[{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }]} />
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <p className="mb-3 text-[13px] font-semibold text-charcoal-600">3 · Lifestyle preferences</p>
            <div className="flex flex-wrap gap-2">
              {LIFESTYLES.map(l => {
                const on = lifestyle.includes(l.id)
                return (
                  <button key={l.id} aria-pressed={on} onClick={() => setLifestyle(s => (on ? s.filter(x => x !== l.id) : [...s, l.id]))}
                    className={cx('inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition', on ? 'border-forest bg-forest text-white' : 'border-cream-300 bg-white text-charcoal-600 hover:border-beige')}>
                    {on && <Check size={14} />}{l.label} <span className={cx('font-normal', on ? 'text-white/70' : 'text-charcoal-400')}>+{formatIDRCompact(l.cost)}</span>
                  </button>
                )
              })}
            </div>
            <p className="mb-3 mt-6 text-[13px] font-semibold text-charcoal-600">4 · Architectural style</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {STYLES.map(s => (
                <button key={s.id} onClick={() => setStyle(s.id)} aria-pressed={style === s.id}
                  className={cx('flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition', style === s.id ? 'border-burgundy bg-burgundy-50/40' : 'border-cream-300 hover:border-beige')}>
                  <span className="flex shrink-0 overflow-hidden rounded-lg border border-cream-300">{s.swatch.map(c => <span key={c} className="h-10 w-4" style={{ background: c }} />)}</span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold text-charcoal">{s.name} {s.factor > 1 && <span className="text-[12px] font-normal text-charcoal-400">+{Math.round((s.factor - 1) * 100)}%</span>}</span>
                    <span className="block text-[12px] text-charcoal-500">{s.note}</span>
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Preview */}
        <div className="xl:col-span-5">
          <div className="space-y-5 xl:sticky xl:top-[96px]">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-cream-300/70 px-5 py-4">
                <div>
                  <p className="text-[12px] font-semibold text-gold-700">{cfg.name} · {STYLES.find(s => s.id === style)?.name}</p>
                  <p className="text-[18px] font-bold text-charcoal">{size} m² {cfg.tagline}</p>
                </div>
                <Badge tone="neutral">{Math.max(cfg.bedrooms, bedrooms)} bed · {cfg.bathrooms} bath</Badge>
              </div>
              <div className="bg-cream-50 px-6 py-5">
                <FloorPlan modules={STAGE_MODULES[size]} className="mx-auto h-[230px] w-full" />
                <p className="mt-2 text-center text-[12px] text-charcoal-400">Layout preview · gold hatching marks expansion modules · not to scale</p>
              </div>
              <div className="space-y-2 px-5 py-4 text-[13.5px]">
                <Row label={`Modular build · ${size} m²`} value={formatIDR(est.build)} />
                <Row label="EVORA LIVING smart-home kit" value={formatIDR(est.smart)} />
                {est.extras > 0 && <Row label={`Lifestyle add-ons (${lifestyle.length})`} value={formatIDR(est.extras)} />}
                {est.extraBeds > 0 && <Row label="Extra bedroom adaptation" value={formatIDR(est.extraBeds)} />}
                <div className="flex items-baseline justify-between border-t border-cream-300 pt-3">
                  <span className="font-semibold text-charcoal">Estimated total</span>
                  <span className="text-[22px] font-bold tabular-nums text-burgundy">{formatIDR(est.total)}</span>
                </div>
                <div className="pt-1">
                  <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                    <span className={cx('inline-flex items-center gap-1 font-semibold', fit ? 'text-forest-500' : 'text-[#B3261E]')}>
                      {fit ? <Check size={14} /> : <AlertTriangle size={14} />} {fit ? `Within budget · ${formatIDRCompact(budget - est.total)} to spare` : `Over budget by ${formatIDRCompact(est.total - budget)}`}
                    </span>
                    <span className="text-charcoal-400">{Math.round((est.total / budget) * 100)}% of budget</span>
                  </div>
                  <Bar value={est.total} max={budget} tone={fit ? 'green' : 'red'} />
                </div>
                <div className="flex items-start gap-2.5 rounded-xl bg-cream-100 px-3 py-2.5">
                  <Wallet size={15} className="mt-0.5 shrink-0 text-burgundy" />
                  <p className="text-[12.5px] text-charcoal-600"><b className="whitespace-nowrap text-[13.5px] text-charcoal">≈ {formatIDR(monthly)}/month</b><br />20% down, 15-year mortgage at 7.5% p.a. (illustrative)</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-cream-300/70 bg-cream-50 p-4">
                <Button variant="secondary" icon={<Save size={15} />} onClick={() => setSaveOpen(true)}>Save</Button>
                <Button icon={<MessageSquareText size={15} />} onClick={() => setConsultOpen(true)}>Consult</Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold text-gold-700">Start Small. Grow Home.</p>
            <h2 className="text-[20px] font-bold text-charcoal">Future expansion: how your home grows</h2>
            <p className="text-[13.5px] text-charcoal-500">Each stage bolts onto the same foundation and utility spine — no demolition. Tap a stage to preview it above.</p>
          </div>
        </div>
        <GrowthJourney current={0} selected={CONFIGS.find(c => c.size === size)?.stage} onSelect={st => setSize(CONFIGS.find(c => c.stage === st)!.size)} />
      </Card>

      <SavedPlans />
      <InquiryTracker type="consultation" title="Consultation requests" />

      <SaveModal open={saveOpen} onClose={() => setSaveOpen(false)} plan={{ size, budget, household, bedrooms, lifestyle, style, estimate: est.total }} />
      <InquiryModal open={consultOpen} onClose={() => setConsultOpen(false)} type="consultation" title="Request a design consultation" subtitle="EVORA STUDIO · free 45-minute session"
        summaryText={`Consultation for ${size} m² ${cfg.name} (${STYLES.find(s => s.id === style)?.name}) · est. ${formatIDRCompact(est.total)}`} amount={est.total}
        extra={{ label: 'Session format', options: ['Video call', 'Showroom visit · South Jakarta', 'Site visit'] }}
        summary={<div className="flex items-center justify-between gap-3 text-[13px]"><span><b className="text-charcoal">{size} m² {cfg.name}</b><span className="block text-charcoal-500">{STYLES.find(s => s.id === style)?.name} · {household} people · {bedrooms} bed</span></span><b className="text-burgundy">{formatIDRCompact(est.total)}</b></div>} />
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-baseline justify-between gap-3"><span className="text-charcoal-500">{label}</span><span className="whitespace-nowrap font-semibold tabular-nums text-charcoal">{value}</span></div>
}

function SaveModal({ open, onClose, plan }: { open: boolean; onClose: () => void; plan: { size: PlanSize; budget: number; household: number; bedrooms: number; lifestyle: string[]; style: string; estimate: number } }) {
  const savePlan = useEvora(s => s.savePlan)
  const count = useEvora(s => s.plans.length)
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const [was, setWas] = useState(false)
  if (open !== was) { setWas(open); if (open) { setName(`Plan ${count + 1} · ${plan.size} m² ${STYLES.find(s => s.id === plan.style)?.name}`); setErr('') } }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 3) return setErr('Name must be at least 3 characters.')
    savePlan({ ...plan, name: name.trim() })
    toast('Configuration saved', name.trim(), 'success')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title="Save configuration" subtitle="Saved plans can be compared side by side" size="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="save-plan">Save</Button></>}>
      <form id="save-plan" onSubmit={submit} noValidate>
        <Field label="Plan name" required error={err}><Input value={name} invalid={!!err} onChange={e => { setName(e.target.value); setErr('') }} maxLength={60} autoFocus /></Field>
      </form>
    </Modal>
  )
}

function SavedPlans() {
  const plans = useEvora(s => s.plans)
  const del = useEvora(s => s.deletePlan)
  const [compare, setCompare] = useState<string[]>([])
  const selected = plans.filter(p => compare.includes(p.id))
  return (
    <Card>
      <CardHeader title="Saved configurations" subtitle="Select up to 3 to compare" icon={<GitCompare size={18} />} />
      <div className="p-5 sm:p-6">
        {plans.length === 0 ? (
          <Empty icon={<PencilRuler size={20} />} title="No saved plans yet" body="Configure a home above and press “Save configuration” to keep it here." />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {plans.map(p => {
                const on = compare.includes(p.id)
                return (
                  <div key={p.id} className={cx('rounded-2xl border-2 p-4 transition', on ? 'border-burgundy bg-burgundy-50/30' : 'border-cream-300')}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><p className="truncate text-[14px] font-semibold text-charcoal">{p.name}</p><p className="text-[12px] text-charcoal-400">Saved {formatDate(p.createdAt)}</p></div>
                      <button aria-label={`Delete ${p.name}`} onClick={() => { del(p.id); setCompare(c => c.filter(x => x !== p.id)); toast('Plan deleted') }} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-charcoal-400 hover:bg-[#FDECEA] hover:text-[#B3261E]"><Trash2 size={14} /></button>
                    </div>
                    <p className="mt-2 text-[20px] font-bold text-burgundy">{formatIDRCompact(p.estimate)}</p>
                    <p className="text-[12.5px] text-charcoal-500">{p.size} m² · {p.bedrooms} bed · {p.household} people · {STYLES.find(s => s.id === p.style)?.name}</p>
                    <Button size="sm" variant={on ? 'primary' : 'secondary'} className="mt-3 w-full" disabled={!on && compare.length >= 3}
                      onClick={() => setCompare(c => (on ? c.filter(x => x !== p.id) : [...c, p.id]))} icon={on ? <Check size={14} /> : <GitCompare size={14} />}>
                      {on ? 'In comparison' : 'Compare'}
                    </Button>
                  </div>
                )
              })}
            </div>
            {selected.length >= 2 && (
              <div className="mt-5 overflow-x-auto rounded-2xl border border-cream-300">
                <table className="w-full min-w-[520px] text-[13.5px]">
                  <thead className="bg-cream-100 text-left"><tr><th className="p-3 font-semibold text-charcoal-500">Compare</th>{selected.map(p => <th key={p.id} className="p-3 font-semibold text-charcoal">{p.name}</th>)}</tr></thead>
                  <tbody className="divide-y divide-cream-200">
                    {([
                      ['Floor area', (p: typeof plans[number]) => `${p.size} m²`],
                      ['Bedrooms', p => String(p.bedrooms)],
                      ['Household', p => `${p.household} people`],
                      ['Style', p => STYLES.find(s => s.id === p.style)?.name ?? ''],
                      ['Lifestyle', p => p.lifestyle.map(id => LIFESTYLES.find(l => l.id === id)?.label).join(', ') || '—'],
                      ['Budget', p => formatIDRCompact(p.budget)],
                      ['Estimate', p => formatIDR(p.estimate)],
                      ['Budget fit', p => (p.estimate <= p.budget ? '✓ Within budget' : `Over by ${formatIDRCompact(p.estimate - p.budget)}`)],
                    ] as [string, (p: typeof plans[number]) => string][]).map(([label, fn]) => (
                      <tr key={label}><td className="p-3 font-medium text-charcoal-500">{label}</td>{selected.map(p => <td key={p.id} className="p-3 text-charcoal">{fn(p)}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  )
}

export function InquiryTracker({ type, title }: { type: Inquiry['type'] | Inquiry['type'][]; title: string }) {
  const all = useEvora(s => s.inquiries)
  const advance = useEvora(s => s.advanceInquiry)
  const types = Array.isArray(type) ? type : [type]
  const list = all.filter(i => types.includes(i.type))
  if (!list.length) return null
  const steps: Inquiry['status'][] = ['Submitted', 'Under review', 'Consultant assigned', 'Proposal sent']
  return (
    <Card>
      <CardHeader title={title} subtitle="Status updates are simulated" icon={<MessageSquareText size={18} />} />
      <ul className="divide-y divide-cream-200 px-5 pb-2 sm:px-6">
        {list.map(q => {
          const idx = steps.indexOf(q.status)
          return (
            <li key={q.id} className="flex flex-col gap-3 py-4 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-charcoal">{q.summary}</p>
                <p className="text-[12.5px] text-charcoal-500">Ref {q.id.slice(-6).toUpperCase()} · submitted {formatDate(q.createdAt)}{q.date && ` · preferred ${formatDate(q.date)}`}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {steps.map((s, i) => <span key={s} title={s} className={cx('h-1.5 w-8 rounded-full', i <= idx ? 'bg-burgundy' : 'bg-cream-300')} />)}
              </div>
              <Badge tone={idx === 3 ? 'green' : 'burgundy'}>{q.status}</Badge>
              <Button size="sm" variant="ghost" disabled={idx === 3} onClick={() => advance(q.id)} icon={<RefreshCw size={13} />}>Simulate update</Button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
