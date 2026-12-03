import { useState } from 'react'
import { Megaphone, ShieldAlert, CalendarCheck, PartyPopper, UserPlus, Wrench, Pin, Users, MapPin, Check, X, LogIn, LogOut, Trash2, Info, CloudRain } from 'lucide-react'
import { useEvora } from '../store/useEvora'
import { ANNOUNCEMENTS, SAFETY_UPDATES, FACILITIES, SLOTS, EVENTS } from '../data/ecosystem'
import type { Visitor } from '../lib/types'
import { Card, CardHeader, Button, Badge, PageHeader, SimTag, Field, Input, Select, Textarea, Empty, Img } from '../components/ui/primitives'
import { Modal, ConfirmDialog } from '../components/ui/Modal'
import { cx, formatDate, localDate, timeAgo } from '../lib/format'
import { toast } from '../store/useToast'

/** Deterministic "booked by another resident" slots so the demo has realistic availability. */
function takenByOthers(facility: string, date: string, slot: string) {
  let h = 0
  for (const ch of facility + date + slot) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % 5 === 0
}

export default function Community() {
  const [visitorOpen, setVisitorOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<>EVORA COMMUNITY <SimTag label="Demo community" /></>}
        title="Community"
        description="Stay connected with EVORA Residence: estate news, safety updates, shared facilities, events and visitor access."
        actions={<>
          <Button variant="secondary" icon={<Wrench size={16} />} onClick={() => setReportOpen(true)}>Report an issue</Button>
          <Button icon={<UserPlus size={16} />} onClick={() => setVisitorOpen(true)}>Register visitor</Button>
        </>}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Announcements />
        <SafetyUpdates />
      </div>

      <FacilityBooking />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Events />
        <Visitors onAdd={() => setVisitorOpen(true)} />
      </div>

      <Reports onAdd={() => setReportOpen(true)} />

      <VisitorModal open={visitorOpen} onClose={() => setVisitorOpen(false)} />
      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  )
}

function Announcements() {
  const [open, setOpen] = useState<string | null>('an1')
  return (
    <Card className="lg:col-span-7">
      <CardHeader title="Announcements" subtitle="From EVORA Residence management" icon={<Megaphone size={18} />} />
      <ul className="space-y-2 p-5 pt-4 sm:p-6 sm:pt-4">
        {ANNOUNCEMENTS.map(a => {
          const isOpen = open === a.id
          return (
            <li key={a.id}>
              <button onClick={() => setOpen(isOpen ? null : a.id)} aria-expanded={isOpen} className={cx('w-full rounded-xl border p-4 text-left transition', isOpen ? 'border-burgundy/25 bg-burgundy-50/60' : 'border-cream-300 hover:bg-cream-50')}>
                <div className="flex items-center gap-2">
                  {a.pinned && <Pin size={13} className="text-burgundy" />}
                  <p className="flex-1 text-[14px] font-semibold text-charcoal">{a.title}</p>
                  <Badge tone="neutral">{a.tag}</Badge>
                </div>
                {isOpen && <p className="mt-1.5 text-[13.5px] leading-relaxed text-charcoal-600">{a.body}</p>}
                <p className="mt-1 text-[12px] text-charcoal-400">{a.time}</p>
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function SafetyUpdates() {
  return (
    <Card className="lg:col-span-5">
      <CardHeader title="Safety updates" subtitle="Estate security & weather" icon={<ShieldAlert size={18} />} />
      <ul className="space-y-3 p-5 pt-4 sm:p-6 sm:pt-4">
        {SAFETY_UPDATES.map(u => (
          <li key={u.id} className={cx('flex gap-3 rounded-xl p-4', u.level === 'warning' ? 'bg-gold-50' : 'bg-cream-100')}>
            <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg', u.level === 'warning' ? 'bg-gold/20 text-gold-700' : 'bg-white text-forest')}>
              {u.level === 'warning' ? <CloudRain size={17} /> : <Info size={17} />}
            </span>
            <div>
              <p className="text-[14px] font-semibold text-charcoal">{u.title}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-charcoal-600">{u.body}</p>
              <p className="mt-1 text-[12px] text-charcoal-400">{u.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function FacilityBooking() {
  const bookings = useEvora(s => s.bookings)
  const book = useEvora(s => s.book)
  const cancel = useEvora(s => s.cancelBooking)
  const [facility, setFacility] = useState(FACILITIES[0].id)
  const [date, setDate] = useState(localDate(1))
  const [slot, setSlot] = useState<string | null>(null)
  const fac = FACILITIES.find(f => f.id === facility)!
  const mine = [...bookings].filter(b => b.mine && b.date >= localDate(0)).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot))

  const state = (s: string) => {
    if (bookings.some(b => b.facility === facility && b.date === date && b.slot === s)) return 'mine'
    if (takenByOthers(facility, date, s)) return 'taken'
    if (date === localDate(0) && Number(s.slice(0, 2)) <= new Date().getHours()) return 'past'
    return 'free'
  }
  const confirm = () => {
    if (!slot) return
    if (state(slot) !== 'free') { toast('That slot is no longer available', 'Please choose another time', 'danger'); return }
    book({ facility, date, slot })
    toast(`${fac.name} booked`, `${formatDate(date)} · ${slot}`, 'success')
    setSlot(null)
  }

  return (
    <Card>
      <CardHeader title="Facility booking" subtitle="Reserve shared spaces for free · residents only" icon={<CalendarCheck size={18} />} />
      <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {FACILITIES.map(f => (
              <button key={f.id} onClick={() => { setFacility(f.id); setSlot(null) }} aria-pressed={facility === f.id}
                className={cx('overflow-hidden rounded-xl border-2 text-left transition', facility === f.id ? 'border-burgundy shadow-card' : 'border-transparent ring-1 ring-cream-300 hover:ring-beige')}>
                <Img src={f.image} alt="" className="h-20 w-full" />
                <div className="p-2.5">
                  <p className="text-[13px] font-semibold text-charcoal">{f.name}</p>
                  <p className="flex items-center gap-1 text-[12px] text-charcoal-500"><Users size={11} /> up to {f.capacity}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <Field label="Date" className="w-48"><Input type="date" min={localDate(0)} max={localDate(30)} value={date} onChange={e => { setDate(e.target.value || localDate(0)); setSlot(null) }} /></Field>
            <div className="flex flex-wrap gap-3 pb-2 text-[12px] text-charcoal-500">
              <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded border border-cream-300 bg-white" /> Available</span>
              <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-cream-200" /> Taken</span>
              <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-forest-500" /> Your booking</span>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 2xl:grid-cols-7">
            {SLOTS.map(s => {
              const st = state(s)
              const sel = slot === s
              return (
                <button key={s} disabled={st !== 'free'} onClick={() => setSlot(sel ? null : s)} aria-pressed={sel}
                  className={cx('whitespace-nowrap rounded-xl px-1 py-2.5 text-[12px] font-semibold tabular-nums transition',
                    st === 'mine' && 'bg-forest-500 text-white',
                    (st === 'taken' || st === 'past') && 'cursor-not-allowed bg-cream-200 text-charcoal-400 line-through',
                    st === 'free' && (sel ? 'bg-burgundy text-white' : 'border border-cream-300 bg-white text-charcoal hover:border-burgundy'))}>
                  {s}
                </button>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream-100 px-4 py-3">
            <p className="text-[13.5px] text-charcoal-600">{slot ? <><b className="text-charcoal">{fac.name}</b> · {formatDate(date)} · {slot}</> : 'Select an available time slot.'}</p>
            <Button disabled={!slot} onClick={confirm} icon={<Check size={15} />}>Confirm booking</Button>
          </div>
        </div>
        <div className="xl:col-span-4">
          <p className="mb-2 text-[13px] font-semibold text-charcoal-600">My upcoming bookings</p>
          {mine.length === 0 ? <Empty icon={<CalendarCheck size={18} />} title="No bookings yet" body="Your reservations appear here." /> : (
            <ul className="space-y-2">
              {mine.map(b => (
                <li key={b.id} className="flex items-center gap-3 rounded-xl bg-cream-100 p-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-forest-50 text-forest"><CalendarCheck size={17} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-charcoal">{FACILITIES.find(f => f.id === b.facility)?.name}</p>
                    <p className="text-[12px] text-charcoal-500">{formatDate(b.date)} · {b.slot}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => { cancel(b.id); toast('Booking cancelled') }}>Cancel</Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  )
}

function Events() {
  const rsvps = useEvora(s => s.rsvps)
  const toggle = useEvora(s => s.toggleRsvp)
  return (
    <Card className="lg:col-span-5">
      <CardHeader title="Community events" subtitle="This weekend at EVORA Residence" icon={<PartyPopper size={18} />} />
      <ul className="divide-y divide-cream-200 px-5 pb-2 sm:px-6">
        {EVENTS.map(e => {
          const going = rsvps.includes(e.id)
          return (
            <li key={e.id} className="flex items-center gap-3 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-charcoal">{e.title}</p>
                <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-charcoal-500"><span>{e.date}</span><span className="inline-flex items-center gap-0.5"><MapPin size={11} />{e.place}</span></p>
                <p className="text-[12px] text-charcoal-400">{e.going + (going ? 1 : 0)} going</p>
              </div>
              <Button size="sm" variant={going ? 'green' : 'secondary'} icon={going ? <Check size={14} /> : undefined}
                onClick={() => { toggle(e.id); toast(going ? 'RSVP removed' : "You're going!", e.title, going ? 'default' : 'success') }}>
                {going ? 'Going' : 'RSVP'}
              </Button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Visitors({ onAdd }: { onAdd: () => void }) {
  const visitors = useEvora(s => s.visitors)
  const update = useEvora(s => s.updateVisitor)
  const remove = useEvora(s => s.removeVisitor)
  const [removing, setRemoving] = useState<Visitor | null>(null)
  return (
    <Card className="lg:col-span-7">
      <CardHeader title="Visitor notifications" subtitle="Gate passes for guests and deliveries · gate events simulated" icon={<UserPlus size={18} />}
        action={<Button size="sm" variant="secondary" icon={<UserPlus size={14} />} onClick={onAdd}>Add</Button>} />
      <div className="p-5 pt-4 sm:p-6 sm:pt-4">
        {visitors.length === 0 ? <Empty icon={<UserPlus size={18} />} title="No visitors registered" body="Register a guest to issue a gate code." /> : (
          <ul className="space-y-2">
            {visitors.map(v => (
              <li key={v.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-cream-100 p-3 sm:flex-nowrap">
                <span className="rounded-lg bg-burgundy-50 px-2.5 py-2 font-mono text-[13px] font-bold tracking-wider text-burgundy">{v.code}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-charcoal">{v.name} <span className="font-normal text-charcoal-500">· {v.purpose}</span></p>
                  <p className="text-[12px] text-charcoal-500">{formatDate(v.date)} · {v.time}{v.plate && ` · ${v.plate}`}</p>
                </div>
                <Badge tone={v.status === 'Arrived' ? 'green' : v.status === 'Departed' ? 'neutral' : 'gold'}>{v.status}</Badge>
                <div className="flex gap-1">
                  {v.status === 'Expected' && <Button size="sm" variant="ghost" icon={<LogIn size={14} />} onClick={() => { update(v.id, 'Arrived'); toast(`${v.name} has arrived`, 'Gate check-in (simulated)', 'success') }}>Arrived</Button>}
                  {v.status === 'Arrived' && <Button size="sm" variant="ghost" icon={<LogOut size={14} />} onClick={() => { update(v.id, 'Departed'); toast(`${v.name} has left`) }}>Departed</Button>}
                  <Button size="sm" variant="ghost" aria-label={`Remove ${v.name}`} onClick={() => setRemoving(v)}><Trash2 size={14} /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ConfirmDialog open={!!removing} onClose={() => setRemoving(null)} tone="danger" icon={<X size={24} />} confirmLabel="Revoke pass"
        title={`Revoke pass for ${removing?.name}?`} body={`Gate code ${removing?.code} will stop working.`} onConfirm={() => { if (removing) { remove(removing.id); toast('Visitor pass revoked') } }} />
    </Card>
  )
}

function Reports({ onAdd }: { onAdd: () => void }) {
  const reports = useEvora(s => s.reports)
  return (
    <Card>
      <CardHeader title="Maintenance reports" subtitle="Shared-area issues you reported to estate management" icon={<Wrench size={18} />}
        action={<Button size="sm" variant="secondary" icon={<Wrench size={14} />} onClick={onAdd}>Report</Button>} />
      <div className="p-5 pt-4 sm:p-6 sm:pt-4">
        {reports.length === 0 ? <Empty icon={<Wrench size={18} />} title="No reports" /> : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {reports.map(r => (
              <li key={r.id} className="rounded-xl bg-cream-100 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="flex items-center gap-1 text-[12.5px] font-semibold text-gold-700"><MapPin size={12} />{r.location}</p>
                  <Badge tone={r.status === 'Fixed' ? 'green' : r.status === 'Acknowledged' ? 'gold' : 'neutral'}>{r.status}</Badge>
                </div>
                <p className="mt-1 text-[14px] text-charcoal">{r.issue}</p>
                <p className="mt-1 text-[12px] text-charcoal-400">Reported {timeAgo(r.time)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

function VisitorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const add = useEvora(s => s.addVisitor)
  const blank = { name: '', date: localDate(0), time: '18:00', plate: '', purpose: 'Family visit' }
  const [f, setF] = useState(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const close = () => { setF(blank); setErrors({}); onClose() }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.name.trim().length < 2) errs.name = 'Enter the visitor’s full name.'
    if (!f.date || f.date < localDate(0)) errs.date = 'Choose today or a future date.'
    if (!f.time) errs.time = 'Choose an arrival time.'
    if (f.plate && !/^[A-Za-z]{1,2}\s?\d{1,4}\s?[A-Za-z]{0,3}$/.test(f.plate.trim())) errs.plate = 'Use an Indonesian plate format, e.g. B 1234 XYZ.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const v = add({ name: f.name.trim(), date: f.date, time: f.time, plate: f.plate.trim().toUpperCase() || undefined, purpose: f.purpose })
    toast(`Gate pass ${v.code} issued`, `Share it with ${v.name}`, 'success')
    close()
  }
  return (
    <Modal open={open} onClose={close} title="Register a visitor" subtitle="Security will be notified (simulated)" size="md"
      footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button type="submit" form="visitor-form">Issue gate pass</Button></>}>
      <form id="visitor-form" onSubmit={submit} noValidate className="space-y-4">
        <Field label="Visitor name" required error={errors.name}><Input value={f.name} invalid={!!errors.name} maxLength={60} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Sari Putri" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date" required error={errors.date}><Input type="date" min={localDate(0)} value={f.date} invalid={!!errors.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Arrival time" required error={errors.time}><Input type="time" value={f.time} invalid={!!errors.time} onChange={e => setF({ ...f, time: e.target.value })} /></Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Purpose"><Select value={f.purpose} onChange={e => setF({ ...f, purpose: e.target.value })}>{['Family visit', 'Friend', 'Delivery', 'Contractor', 'Domestic help', 'Other'].map(p => <option key={p}>{p}</option>)}</Select></Field>
          <Field label="Vehicle plate (optional)" error={errors.plate}><Input value={f.plate} invalid={!!errors.plate} maxLength={12} onChange={e => setF({ ...f, plate: e.target.value })} placeholder="B 1234 XYZ" /></Field>
        </div>
      </form>
    </Modal>
  )
}

function ReportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const add = useEvora(s => s.addReport)
  const [f, setF] = useState({ location: '', issue: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const close = () => { setF({ location: '', issue: '' }); setErrors({}); onClose() }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (f.location.trim().length < 3) errs.location = 'Where is the issue?'
    if (f.issue.trim().length < 10) errs.issue = 'Describe the issue in at least 10 characters.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    add({ location: f.location.trim(), issue: f.issue.trim() })
    toast('Report sent to estate management', undefined, 'success')
    close()
  }
  return (
    <Modal open={open} onClose={close} title="Report a shared-area issue" subtitle="Streetlights, drainage, landscaping, facilities…" size="md"
      footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button type="submit" form="report-form">Send report</Button></>}>
      <form id="report-form" onSubmit={submit} noValidate className="space-y-4">
        <Field label="Location" required error={errors.location}><Input value={f.location} invalid={!!errors.location} maxLength={80} onChange={e => setF({ ...f, location: e.target.value })} placeholder="e.g. Playground near Cluster C" /></Field>
        <Field label="What's the issue?" required error={errors.issue}><Textarea value={f.issue} invalid={!!errors.issue} maxLength={400} onChange={e => setF({ ...f, issue: e.target.value })} placeholder="e.g. Drain cover is broken and poses a tripping hazard" /></Field>
      </form>
    </Modal>
  )
}
