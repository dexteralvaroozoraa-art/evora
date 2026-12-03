import { useState } from 'react'
import { ShieldCheck, ShieldAlert, Siren, Plus, Pencil, Trash2, Phone, Star, Radar, History, BellRing, Activity, Info } from 'lucide-react'
import { useEvora, useSecurity } from '../store/useEvora'
import { useUi } from '../store/useUi'
import type { EmergencyContact, SecurityArm } from '../lib/types'
import { Card, CardHeader, Button, Badge, PageHeader, SimTag, Segmented, Field, Input, Empty, Toggle } from '../components/ui/primitives'
import { Modal, ConfirmDialog } from '../components/ui/Modal'
import { LockControl, SensorRow, isSensor } from '../components/devices'
import { SOS_CATEGORIES } from '../components/SosModal'
import { cx, formatDateTime, isValidPhone, timeAgo, uid } from '../lib/format'
import { navigate } from '../lib/router'
import { toast } from '../store/useToast'

export default function Safety() {
  const sec = useSecurity()
  const arm = useEvora(s => s.securityArm)
  const setArm = useEvora(s => s.setSecurityArm)
  const devices = useEvora(s => s.devices)
  const openSos = useUi(s => s.openSos)
  const lock = devices.find(d => d.type === 'lock')
  const sensors = devices.filter(d => isSensor(d) || d.type === 'camera')
  const alerts = sensors.filter(d => d.status === 'triggered' || (d.status === 'open' && d.on)).length
  const armed = sensors.filter(d => d.on && d.online).length

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        eyebrow={<>EVORA ALERT <SimTag label="Simulated safety system" /></>}
        title="Safety Center"
        description="Monitor locks and sensors, manage emergency contacts and raise an SOS. Alerts here are simulations — no real emergency services are contacted."
        actions={<Button variant="danger" size="lg" icon={<Siren size={18} />} onClick={() => openSos()}>SOS emergency</Button>}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Status */}
        <Card className={cx('relative overflow-hidden p-6 text-white lg:col-span-5', sec.level === 'secured' ? 'bg-forest' : sec.level === 'alert' ? 'bg-[#B3261E]' : 'bg-charcoal')}>
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full border-[28px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -right-2 -top-2 h-36 w-36 rounded-full border-[20px] border-white/[0.06]" />
          <div className="relative">
            <p className="text-[13px] font-semibold text-white/70">Overall security status</p>
            <div className="mt-3 flex items-center gap-3">
              {sec.level === 'secured' ? <ShieldCheck size={40} className="text-gold" /> : <ShieldAlert size={40} className="text-gold" />}
              <div>
                <p className="text-[32px] font-bold leading-none tracking-tight">{sec.label}</p>
                <p className="mt-1 text-[14px] text-white/75">{sec.detail}</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 text-center">
              <MiniFig label="Sensors armed" value={`${armed}/${sensors.length}`} />
              <MiniFig label="Active alerts" value={alerts} />
              <MiniFig label="Door lock" value={lock ? (lock.locked ? 'Locked' : 'Open') : '—'} />
            </div>
            <p className="mb-2 mt-6 text-[13px] font-semibold text-white/70">Monitoring mode</p>
            <Segmented<SecurityArm> value={arm} full className="bg-white/10 [&>button]:text-white/80 [&>button[aria-checked=true]]:text-burgundy"
              onChange={a => { setArm(a); toast(a === 'disarmed' ? 'Security disarmed' : `Armed · ${a === 'away' ? 'Away' : 'Home'}`, undefined, a === 'disarmed' ? 'warning' : 'success') }}
              options={[{ value: 'disarmed', label: 'Disarmed' }, { value: 'home', label: 'Home' }, { value: 'away', label: 'Away' }]} />
          </div>
        </Card>

        {/* SOS */}
        <Card className="flex flex-col items-center justify-center p-6 text-center lg:col-span-3">
          <button onClick={() => openSos()} aria-label="Raise an SOS emergency alert" className="group relative grid h-36 w-36 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/50">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#B3261E]/15 [animation-duration:2.4s]" />
            <span className="absolute inset-3 rounded-full bg-[#B3261E]/15" />
            <span className="relative grid h-28 w-28 place-items-center rounded-full bg-gradient-to-b from-[#D23A2E] to-[#A3221B] text-white shadow-lift transition group-hover:scale-105 group-active:scale-95">
              <span className="flex flex-col items-center"><Siren size={30} /><span className="mt-1 text-[18px] font-extrabold tracking-wider">SOS</span></span>
            </span>
          </button>
          <p className="mt-4 text-[15px] font-bold text-charcoal">Emergency alert</p>
          <p className="mt-1 text-[12.5px] text-charcoal-500">Notifies your contacts and the EVORA response desk with your location.</p>
          <div className="mt-4 grid w-full grid-cols-2 gap-2">
            {SOS_CATEGORIES.map(c => (
              <button key={c.id} onClick={() => openSos(c.id)} className="flex items-center gap-2 rounded-xl border border-cream-300 px-2.5 py-2 text-left text-[12px] font-semibold text-charcoal-600 transition hover:border-[#F6C9C4] hover:bg-[#FFF7F6]">
                <c.icon size={14} className="shrink-0 text-[#B3261E]" /> <span className="truncate">{c.label.replace(' Emergency', '')}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Lock */}
        <div className="lg:col-span-4">
          {lock ? <LockControl d={lock} /> : <Empty icon={<ShieldCheck size={20} />} title="No smart lock installed" action={<Button onClick={() => navigate('smart-control')}>Add a lock</Button>} />}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Card className="lg:col-span-7">
          <CardHeader title="Sensor monitoring" subtitle="Press “Test” to simulate an event and see how EVORA ALERT responds" icon={<Radar size={18} />}
            action={<Button size="sm" variant="ghost" onClick={() => navigate('smart-control')}>Add sensors</Button>} />
          <div className="space-y-2.5 p-5 sm:p-6">
            {sensors.length ? sensors.map(d => <SensorRow key={d.id} d={d} />) : <Empty icon={<Radar size={20} />} title="No sensors installed" />}
          </div>
        </Card>
        <Contacts />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Incidents />
        <SafetyNotifications />
      </div>
    </div>
  )
}

function MiniFig({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-white/10 px-2 py-2.5">
      <p className="text-[17px] font-bold tabular-nums">{value}</p>
      <p className="text-[12px] text-white/80">{label}</p>
    </div>
  )
}

function Contacts() {
  const contacts = useEvora(s => s.contacts)
  const save = useEvora(s => s.saveContact)
  const del = useEvora(s => s.deleteContact)
  const [edit, setEdit] = useState<EmergencyContact | null>(null)
  const [removing, setRemoving] = useState<EmergencyContact | null>(null)
  return (
    <Card className="lg:col-span-5">
      <CardHeader title="Emergency contacts" subtitle="Notified when you raise an SOS" icon={<Phone size={18} />}
        action={<Button size="sm" variant="gold" icon={<Plus size={14} />} onClick={() => setEdit({ id: uid('c'), name: '', relation: '', phone: '' })}>Add</Button>} />
      <ul className="space-y-2 p-5 sm:p-6">
        {contacts.map(c => (
          <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-cream-100 p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream-100 text-[13px] font-bold text-burgundy">{c.name.split(' ').map(p => p[0]).slice(0, 2).join('')}</span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-[14px] font-semibold text-charcoal">{c.name} {c.primary && <Badge tone="gold"><Star size={10} /> Primary</Badge>}</p>
              <p className="truncate text-[12.5px] text-charcoal-500">{c.relation} · <span className="whitespace-nowrap">{c.phone}</span></p>
            </div>
            <button aria-label={`Edit ${c.name}`} onClick={() => setEdit(c)} className="grid h-9 w-9 place-items-center rounded-lg text-charcoal-500 hover:bg-cream-100"><Pencil size={15} /></button>
            <button aria-label={`Delete ${c.name}`} onClick={() => setRemoving(c)} className="grid h-9 w-9 place-items-center rounded-lg text-charcoal-500 hover:bg-[#FDECEA] hover:text-[#B3261E]"><Trash2 size={15} /></button>
          </li>
        ))}
        {!contacts.length && <Empty icon={<Phone size={20} />} title="No emergency contacts" body="Add at least one person to notify in an emergency." />}
      </ul>
      <ContactModal contact={edit} onClose={() => setEdit(null)} onSave={c => { save(c); toast('Contact saved', c.name, 'success'); setEdit(null) }} isNew={!!edit && !contacts.some(c => c.id === edit.id)} />
      <ConfirmDialog open={!!removing} onClose={() => setRemoving(null)} tone="danger" icon={<Trash2 size={24} />} confirmLabel="Remove"
        title={`Remove ${removing?.name}?`} body="They will no longer be notified when you raise an SOS alert." onConfirm={() => { if (removing) { del(removing.id); toast('Contact removed') } }} />
    </Card>
  )
}

function ContactModal({ contact, onClose, onSave, isNew }: { contact: EmergencyContact | null; onClose: () => void; onSave: (c: EmergencyContact) => void; isNew: boolean }) {
  const [draft, setDraft] = useState<EmergencyContact | null>(null)
  const [src, setSrc] = useState<EmergencyContact | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  if (contact !== src) { setSrc(contact); setDraft(contact); setErrors({}) }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft) return
    const errs: Record<string, string> = {}
    if (draft.name.trim().length < 2) errs.name = 'Enter the contact’s full name.'
    if (!draft.relation.trim()) errs.relation = 'Describe how they’re related (e.g. Sibling).'
    if (!isValidPhone(draft.phone)) errs.phone = 'Enter a valid phone number, e.g. +62 812 3456 7890.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    onSave({ ...draft, name: draft.name.trim(), relation: draft.relation.trim(), phone: draft.phone.trim() })
  }

  return (
    <Modal open={!!contact} onClose={onClose} title={isNew ? 'Add emergency contact' : 'Edit contact'} size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="contact-form">Save contact</Button></>}>
      {draft && (
        <form id="contact-form" onSubmit={submit} noValidate className="space-y-4">
          <Field label="Full name" required error={errors.name}><Input value={draft.name} invalid={!!errors.name} onChange={e => setDraft({ ...draft, name: e.target.value })} autoComplete="off" /></Field>
          <Field label="Relationship" required error={errors.relation}><Input value={draft.relation} invalid={!!errors.relation} onChange={e => setDraft({ ...draft, relation: e.target.value })} placeholder="e.g. Sibling, Neighbour" /></Field>
          <Field label="Phone number" required error={errors.phone}><Input type="tel" inputMode="tel" value={draft.phone} invalid={!!errors.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} placeholder="+62 812 3456 7890" /></Field>
          <div className="flex items-center justify-between rounded-xl bg-cream-100 px-4 py-3">
            <span className="text-[13.5px] font-semibold text-charcoal">Primary contact <span className="block text-[12px] font-normal text-charcoal-500">Called first during an SOS</span></span>
            <Toggle checked={!!draft.primary} onChange={v => setDraft({ ...draft, primary: v })} label="Primary contact" />
          </div>
        </form>
      )}
    </Modal>
  )
}

function Incidents() {
  const incidents = useEvora(s => s.incidents)
  const update = useEvora(s => s.updateIncident)
  const [filter, setFilter] = useState<'all' | 'Active' | 'Resolved'>('all')
  const list = incidents.filter(i => filter === 'all' || i.status === filter || (filter === 'Resolved' && i.status === 'Cancelled'))
  const meta = (c: string) => SOS_CATEGORIES.find(x => x.id === c)
  return (
    <Card className="lg:col-span-7">
      <CardHeader title="Incident history" subtitle={`${incidents.length} recorded · ${incidents.filter(i => i.status === 'Active').length} active`} icon={<History size={18} />}
        action={<Segmented size="sm" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'Active', label: 'Active' }, { value: 'Resolved', label: 'Closed' }]} />} />
      <ul className="divide-y divide-cream-200 px-5 pb-3 pt-2 sm:px-6">
        {list.map(i => {
          const m = meta(i.category)
          const I = m?.icon ?? Activity
          return (
            <li key={i.id} className="flex items-start gap-3 py-3.5">
              <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', m?.tint ?? 'bg-cream-100 text-charcoal-600')}><I size={18} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-charcoal">{i.title}</p>
                <p className="text-[12.5px] text-charcoal-500">{i.detail}</p>
                <p className="mt-0.5 text-[12px] text-charcoal-400">{formatDateTime(i.time)} · {i.source}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <Badge tone={i.status === 'Active' ? 'red' : i.status === 'Cancelled' ? 'neutral' : 'green'} dot>{i.status}</Badge>
                {i.status === 'Active' && <Button size="sm" variant="ghost" className="h-8" onClick={() => { update(i.id, { status: 'Resolved' }); toast('Incident resolved', i.title, 'success') }}>Resolve</Button>}
              </div>
            </li>
          )
        })}
        {!list.length && <li className="py-8 text-center text-[13px] text-charcoal-500">No incidents in this view.</li>}
      </ul>
    </Card>
  )
}

function SafetyNotifications() {
  const notices = useEvora(s => s.notices)
  const prefs = useEvora(s => s.settings.notifications)
  const update = useEvora(s => s.updateSettings)
  const list = notices.filter(n => n.route === 'safety' || n.kind === 'alert').slice(0, 5)
  return (
    <Card className="lg:col-span-5">
      <CardHeader title="Safety notifications" icon={<BellRing size={18} />} />
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between rounded-xl bg-cream-100 px-4 py-3">
          <span className="text-[13.5px] font-semibold text-charcoal">Security alerts <span className="block text-[12px] font-normal text-charcoal-500">Push + email for sensor events</span></span>
          <Toggle checked={prefs.security} onChange={v => update('notifications', { ...prefs, security: v })} label="Security alerts" />
        </div>
        <ul className="mt-4 space-y-2">
          {list.map(n => (
            <li key={n.id} className="rounded-xl bg-cream-100 p-3">
              <p className="text-[13.5px] font-semibold text-charcoal">{n.title}</p>
              <p className="text-[12.5px] text-charcoal-500">{n.body}</p>
              <p className="mt-0.5 text-[12px] text-charcoal-400">{timeAgo(n.time)}</p>
            </li>
          ))}
          {!list.length && <li className="py-6 text-center text-[13px] text-charcoal-500">No recent safety notifications.</li>}
        </ul>
        <p className="mt-4 flex items-start gap-2 text-[12px] text-charcoal-500"><Info size={14} className="mt-0.5 shrink-0" /> In a real emergency in Indonesia, call 112. This prototype does not contact real services.</p>
      </div>
    </Card>
  )
}
