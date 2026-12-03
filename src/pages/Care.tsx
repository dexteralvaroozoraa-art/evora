import { useState } from 'react'
import { Plus, Check, ShieldCheck, CalendarClock, History, ClipboardCheck, Wrench, RefreshCw, X, Crown, AlertTriangle, BadgeCheck } from 'lucide-react'
import { useEvora } from '../store/useEvora'
import { CARE_PACKAGES, SCHEDULE, WARRANTIES, REPAIR_HISTORY, INSPECTION } from '../data/ecosystem'
import { ROOMS } from '../data/seed'
import type { ServiceRequest } from '../lib/types'
import { Card, CardHeader, Button, Badge, PageHeader, SimTag, Segmented, Field, Input, Select, Textarea, Bar, Empty } from '../components/ui/primitives'
import { Modal, ConfirmDialog } from '../components/ui/Modal'
import { cx, formatDate, formatIDR, localDate, timeAgo } from '../lib/format'
import { toast } from '../store/useToast'

const CATEGORIES = ['AC & ventilation', 'Plumbing', 'Electrical', 'Smart device', 'Roof & waterproofing', 'Doors & windows', 'Module joints & structure', 'Home inspection', 'Other']

export default function Care() {
  const [req, setReq] = useState<{ category?: string; room?: string; description?: string } | null>(null)
  const plan = useEvora(s => s.carePlan)
  const current = CARE_PACKAGES.find(p => p.id === plan)!
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<>EVORA CARE <SimTag label="Demo service" /></>}
        title="Maintenance"
        description={<>You're on <b className="text-charcoal">{current.name}</b>. Keep your modular home in top condition with scheduled care, warranty tracking and on-demand repairs.</>}
        actions={<Button icon={<Plus size={16} />} onClick={() => setReq({})}>New service request</Button>}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:gap-6">
        <Schedule onBook={(category, room, description) => setReq({ category, room, description })} />
        <Inspection onBook={() => setReq({ category: 'Home inspection', room: 'Whole home', description: 'Request an additional home inspection.' })} />
      </div>

      <Requests />

      <Packages />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Warranty />
        <Repairs />
      </div>

      <RequestModal preset={req} onClose={() => setReq(null)} />
    </div>
  )
}

function Schedule({ onBook }: { onBook: (c: string, r: string, d: string) => void }) {
  const done = useEvora(s => s.completedTasks)
  const toggle = useEvora(s => s.completeTask)
  const items = [...SCHEDULE].sort((a, b) => a.due - b.due)
  return (
    <Card className="xl:col-span-8">
      <CardHeader title="Maintenance schedule & reminders" subtitle={`${items.filter(i => !done.includes(i.id) && i.due <= 14).length} due in the next 2 weeks`} icon={<CalendarClock size={18} />} />
      <ul className="divide-y divide-cream-200 px-5 pb-2 sm:px-6">
        {items.map(i => {
          const ok = done.includes(i.id)
          const soon = i.due <= 7
          return (
            <li key={i.id} className="flex flex-wrap items-center gap-3 py-3.5 sm:flex-nowrap">
              <button onClick={() => { toggle(i.id); toast(ok ? 'Marked as pending' : 'Task marked done', i.title, ok ? 'default' : 'success') }} aria-pressed={ok} aria-label={`Mark ${i.title} ${ok ? 'pending' : 'done'}`}
                className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 transition', ok ? 'border-forest-500 bg-forest-500 text-white' : 'border-cream-300 hover:border-forest-500')}>
                {ok && <Check size={14} strokeWidth={3} />}
              </button>
              <div className="min-w-0 flex-1 basis-[calc(100%-2.5rem)] sm:basis-auto">
                <p className={cx('text-[14px] font-semibold', ok ? 'text-charcoal-400 line-through' : 'text-charcoal')}>{i.title}</p>
                <p className="text-[12.5px] text-charcoal-500">{i.area} · {i.freq}</p>
              </div>
              <div className="ml-10 flex items-center gap-2 sm:ml-0">
              {!ok && <Badge tone={soon ? 'amber' : 'neutral'}>{soon && <AlertTriangle size={11} />} Due in {i.due} days</Badge>}
              {ok && <Badge tone="green">Done</Badge>}
              {!ok && <Button size="sm" variant="ghost" onClick={() => onBook(i.title.includes('AC') ? 'AC & ventilation' : i.title.includes('lock') ? 'Smart device' : i.title.includes('Roof') ? 'Roof & waterproofing' : i.title.includes('heater') ? 'Plumbing' : 'Module joints & structure', i.area.includes('Living') ? 'Living Room' : i.area.includes('Bath') ? 'Bathroom' : 'Whole home', `Scheduled task: ${i.title}`)}>Book</Button>}
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Inspection({ onBook }: { onBook: () => void }) {
  const r = 46, c = 2 * Math.PI * r
  return (
    <Card className="xl:col-span-4">
      <CardHeader title="Home inspection" subtitle={`Last ${formatDate(INSPECTION.last)} · next ${formatDate(INSPECTION.next)}`} icon={<ClipboardCheck size={18} />} />
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="relative h-[108px] w-[108px] shrink-0">
            <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90"><circle cx="54" cy="54" r={r} fill="none" stroke="#EFE6D8" strokeWidth="10" /><circle cx="54" cy="54" r={r} fill="none" stroke="#2F8059" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - INSPECTION.score / 100)} /></svg>
            <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-[26px] font-bold leading-none text-charcoal">{INSPECTION.score}</p><p className="text-[12px] font-semibold text-forest-500">Excellent</p></div></div>
          </div>
          <ul className="min-w-0 flex-1 space-y-1.5">
            {INSPECTION.items.map(i => (
              <li key={i.label} className="flex items-center justify-between gap-2 text-[13px]">
                <span className="text-charcoal-600">{i.label}</span>
                {i.ok ? <BadgeCheck size={16} className="text-forest-500" /> : <AlertTriangle size={15} className="text-gold-600" />}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 rounded-xl bg-gold-50 p-3 text-[12.5px] text-gold-700"><b>Action:</b> {INSPECTION.items.find(i => !i.ok)?.note}. A technician visit is already scheduled.</p>
        <Button variant="secondary" className="mt-4 w-full" onClick={onBook}>Book an extra inspection</Button>
      </div>
    </Card>
  )
}

const STEPS: ServiceRequest['status'][] = ['Submitted', 'Scheduled', 'In progress', 'Completed']

function Requests() {
  const list = useEvora(s => s.service)
  const advance = useEvora(s => s.advanceService)
  const cancel = useEvora(s => s.cancelService)
  const [cancelling, setCancelling] = useState<ServiceRequest | null>(null)
  return (
    <Card>
      <CardHeader title="Service requests" subtitle="Track every request from submission to completion · updates are simulated" icon={<Wrench size={18} />} />
      <div className="p-5 sm:p-6">
        {list.length === 0 ? <Empty icon={<Wrench size={20} />} title="No service requests" /> : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {list.map(r => {
              const idx = STEPS.indexOf(r.status)
              return (
                <div key={r.id} className="rounded-2xl bg-cream-100 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-gold-700">{r.ref} · {r.category}</p>
                      <p className="mt-0.5 text-[14px] font-semibold text-charcoal">{r.description}</p>
                      <p className="text-[12.5px] text-charcoal-500">{r.room} · preferred {formatDate(r.preferredDate)}{r.technician && ` · ${r.technician}`}</p>
                    </div>
                    <Badge tone={r.priority === 'Urgent' ? 'red' : r.priority === 'Low' ? 'neutral' : 'gold'}>{r.priority}</Badge>
                  </div>
                  <ol className="mt-4 grid grid-cols-4 gap-1.5">
                    {STEPS.map((s, i) => (
                      <li key={s}>
                        <div className={cx('h-1.5 rounded-full', i <= idx ? (idx === 3 ? 'bg-forest-500' : 'bg-burgundy') : 'bg-cream-200')} />
                        <p className={cx('mt-1.5 text-[12px] font-semibold', i <= idx ? 'text-charcoal' : 'text-charcoal-400')}>{s}</p>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[12px] text-charcoal-400">Updated {timeAgo(r.updatedAt)}</span>
                    <div className="flex gap-1">
                      {r.status === 'Submitted' && <Button size="sm" variant="ghost" icon={<X size={13} />} onClick={() => setCancelling(r)}>Cancel</Button>}
                      {idx < 3 && <Button size="sm" variant="secondary" icon={<RefreshCw size={13} />} onClick={() => advance(r.id)}>Simulate update</Button>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <ConfirmDialog open={!!cancelling} onClose={() => setCancelling(null)} tone="danger" icon={<X size={24} />} confirmLabel="Cancel request"
        title={`Cancel ${cancelling?.ref}?`} body="The request will be withdrawn before a technician is scheduled." onConfirm={() => { if (cancelling) { cancel(cancelling.id); toast('Request cancelled', cancelling.ref) } }} />
    </Card>
  )
}

function Packages() {
  const plan = useEvora(s => s.carePlan)
  const setPlan = useEvora(s => s.setCarePlan)
  const [switching, setSwitching] = useState<string | null>(null)
  const target = CARE_PACKAGES.find(p => p.id === switching)
  return (
    <div>
      <h2 className="mb-3 text-[17px] font-bold text-charcoal">EVORA CARE packages</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CARE_PACKAGES.map(p => {
          const cur = p.id === plan
          const featured = p.id === 'careplus'
          return (
            <Card key={p.id} className={cx('flex flex-col p-5 sm:p-6', featured && 'bg-burgundy text-white', cur && !featured && 'ring-2 ring-burgundy')}>
              <div className="flex items-center justify-between">
                <p className={cx('text-[18px] font-bold', featured ? 'text-white' : 'text-charcoal')}>{p.name}</p>
                {cur ? <Badge tone={featured ? 'gold' : 'burgundy'}>Current plan</Badge> : featured ? <Badge tone="gold"><Crown size={11} /> Most complete</Badge> : null}
              </div>
              <p className="mt-3"><span className={cx('text-[28px] font-bold tracking-tight', featured ? 'text-gold' : 'text-burgundy')}>{p.price ? formatIDR(p.price) : 'Free'}</span></p>
              <p className={cx('text-[12.5px]', featured ? 'text-white/65' : 'text-charcoal-500')}>{p.period}</p>
              <ul className="mt-4 flex-1 space-y-2">
                {p.features.map(f => <li key={f} className={cx('flex items-start gap-2 text-[13.5px]', featured ? 'text-white/85' : 'text-charcoal-600')}><Check size={15} className={cx('mt-0.5 shrink-0', featured ? 'text-gold' : 'text-forest-500')} />{f}</li>)}
              </ul>
              <Button className="mt-5 w-full" variant={cur || !p.price ? 'secondary' : featured ? 'gold' : 'primary'} disabled={cur} onClick={() => setSwitching(p.id)}>{cur ? 'Your plan' : `Switch to ${p.name}`}</Button>
            </Card>
          )
        })}
      </div>
      <ConfirmDialog open={!!switching} onClose={() => setSwitching(null)} icon={<ShieldCheck size={24} />} confirmLabel="Confirm switch"
        title={`Switch to ${target?.name}?`} body={<>Your plan changes from the next billing cycle{target?.price ? <> at {formatIDR(target.price)} per month</> : ''}. No payment is taken in this demo.</>}
        onConfirm={() => { if (switching) { setPlan(switching); toast(`You're now on ${target?.name}`, undefined, 'success') } }} />
    </div>
  )
}

function Warranty() {
  return (
    <Card className="lg:col-span-6">
      <CardHeader title="Warranty information" subtitle="From handover on 14 Mar 2026" icon={<ShieldCheck size={18} />} />
      <ul className="space-y-4 p-5 sm:p-6">
        {WARRANTIES.map(w => {
          const start = new Date(w.start + 'T00:00:00')
          const end = new Date(start); end.setFullYear(end.getFullYear() + w.years)
          const total = end.getTime() - start.getTime()
          const left = Math.max(0, end.getTime() - Date.now())
          const monthsLeft = Math.round(left / (30.44 * 86_400_000))
          return (
            <li key={w.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13.5px]">
                <span className="font-semibold text-charcoal">{w.item}</span>
                <span className="whitespace-nowrap text-[12.5px] text-charcoal-500">{w.years} yr · until {formatDate(end.getTime())}</span>
              </div>
              <Bar value={left} max={total} tone={monthsLeft < 6 ? 'gold' : 'green'} />
              <p className="mt-1 text-[12px] text-charcoal-400">{monthsLeft} months remaining</p>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Repairs() {
  const done = useEvora(s => s.service.filter(r => r.status === 'Completed').length)
  return (
    <Card className="lg:col-span-6">
      <CardHeader title="Repair history" subtitle={`${REPAIR_HISTORY.length} past repairs · ${done} completed requests this year`} icon={<History size={18} />} />
      <div className="overflow-x-auto p-5 sm:p-6">
        <table className="w-full min-w-[420px] text-[13.5px]">
          <thead className="text-left text-[12.5px] text-charcoal-500"><tr className="border-b border-cream-300"><th className="pb-2 font-semibold">Date</th><th className="pb-2 font-semibold">Work</th><th className="pb-2 font-semibold">Technician</th><th className="pb-2 text-right font-semibold">Cost</th></tr></thead>
          <tbody className="divide-y divide-cream-200">
            {REPAIR_HISTORY.map(h => (
              <tr key={h.id}>
                <td className="whitespace-nowrap py-2.5 text-charcoal-500">{formatDate(h.date)}</td>
                <td className="py-2.5 font-medium text-charcoal">{h.title}</td>
                <td className="py-2.5 text-charcoal-600">{h.by}</td>
                <td className="whitespace-nowrap py-2.5 text-right tabular-nums">{h.cost ? formatIDR(h.cost) : <span className="text-forest-500">Covered</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function RequestModal({ preset, onClose }: { preset: { category?: string; room?: string; description?: string } | null; onClose: () => void }) {
  const add = useEvora(s => s.addService)
  const [f, setF] = useState({ category: CATEGORIES[0], room: 'Living Room', priority: 'Normal' as ServiceRequest['priority'], description: '', preferredDate: localDate(2) })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [src, setSrc] = useState<typeof preset>(null)
  if (preset !== src) {
    setSrc(preset)
    if (preset) { setF({ category: preset.category ?? CATEGORIES[0], room: preset.room ?? 'Living Room', priority: 'Normal', description: preset.description ?? '', preferredDate: localDate(2) }); setErrors({}) }
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.description.trim().length < 10) errs.description = 'Describe the issue in at least 10 characters.'
    if (!f.preferredDate || f.preferredDate < localDate(0)) errs.preferredDate = 'Choose today or a future date.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const r = add({ ...f, description: f.description.trim() })
    toast(`Request ${r.ref} submitted`, 'Track its progress on this page', 'success')
    onClose()
  }
  return (
    <Modal open={!!preset} onClose={onClose} title="New service request" subtitle="EVORA CARE · a technician will be scheduled (simulated)" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="care-form">Submit request</Button></>}>
      <form id="care-form" onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Category" required><Select value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</Select></Field>
          <Field label="Location" required><Select value={f.room} onChange={e => setF({ ...f, room: e.target.value })}>{['Whole home', ...ROOMS.map(r => r.name), 'Exterior', 'Roof'].map(r => <option key={r}>{r}</option>)}</Select></Field>
        </div>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-charcoal-600">Priority</p>
          <Segmented value={f.priority} onChange={v => setF({ ...f, priority: v })} options={[{ value: 'Low', label: 'Low' }, { value: 'Normal', label: 'Normal' }, { value: 'Urgent', label: 'Urgent' }]} />
        </div>
        <Field label="Describe the issue" required error={errors.description}>
          <Textarea value={f.description} invalid={!!errors.description} maxLength={400} onChange={e => { setF({ ...f, description: e.target.value }); setErrors(x => ({ ...x, description: '' })) }} placeholder="e.g. Water stain appearing on the bathroom ceiling" />
        </Field>
        <Field label="Preferred visit date" required error={errors.preferredDate}>
          <Input type="date" min={localDate(0)} value={f.preferredDate} invalid={!!errors.preferredDate} onChange={e => { setF({ ...f, preferredDate: e.target.value }); setErrors(x => ({ ...x, preferredDate: '' })) }} />
        </Field>
      </form>
    </Modal>
  )
}
