import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { HeartPulse, Flame, ShieldAlert, Droplets, Siren, Check, Loader2, MapPin, Phone, X, LockOpen, Lock, Info, type LucideIcon } from 'lucide-react'
import { useUi } from '../store/useUi'
import { useEvora } from '../store/useEvora'
import type { IncidentCategory } from '../lib/types'
import { Modal } from './ui/Modal'
import { Button, Textarea } from './ui/primitives'
import { cx, formatTime } from '../lib/format'
import { HOME } from '../data/seed'
import { navigate } from '../lib/router'

export const SOS_CATEGORIES: { id: IncidentCategory; label: string; icon: LucideIcon; tint: string; advice: string }[] = [
  { id: 'medical', label: 'Medical Emergency', icon: HeartPulse, tint: 'text-[#B3261E] bg-[#FDECEA]', advice: 'Stay with the person, keep them still and breathing freely. Unlock the door for responders.' },
  { id: 'fire', label: 'Fire', icon: Flame, tint: 'text-[#C25400] bg-[#FFF1E5]', advice: 'Leave the home immediately, stay low under smoke and do not go back inside.' },
  { id: 'security', label: 'Security', icon: ShieldAlert, tint: 'text-burgundy bg-burgundy-50', advice: 'Move to a safe room and lock the door. Do not confront an intruder.' },
  { id: 'water', label: 'Water Leakage', icon: Droplets, tint: 'text-[#1F5E8C] bg-[#E8F1F8]', advice: 'Shut off the main water valve under the kitchen sink and switch off nearby sockets.' },
]

type Phase = 'confirm' | 'sending' | 'active'
const STAGES = ['Received', 'Responding', 'Resolved'] as const

export function SosModal() {
  const { sosOpen, sosCategory, closeSos } = useUi()
  const contacts = useEvora(s => s.contacts)
  const addIncident = useEvora(s => s.addIncident)
  const updateIncident = useEvora(s => s.updateIncident)
  const notify = useEvora(s => s.notify)
  const log = useEvora(s => s.log)
  const setLock = useEvora(s => s.setLock)
  const lock = useEvora(s => s.devices.find(d => d.type === 'lock'))

  const [phase, setPhase] = useState<Phase>('confirm')
  const [cat, setCat] = useState<IncidentCategory | null>(null)
  const [note, setNote] = useState('')
  const [notified, setNotified] = useState(0)
  const [stage, setStage] = useState(-1)
  const [stageTimes, setStageTimes] = useState<number[]>([])
  const [incidentId, setIncidentId] = useState<string | null>(null)
  const timers = useRef<number[]>([])

  const recipients = [{ id: 'erc', name: 'EVORA Response Center', relation: 'Simulated 24/7 desk', phone: 'In-app' }, ...contacts]

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => () => clearTimers(), [])

  useEffect(() => {
    if (sosOpen) {
      setPhase('confirm'); setCat(sosCategory); setNote(''); setNotified(0); setStage(-1); setStageTimes([]); setIncidentId(null)
    } else clearTimers()
  }, [sosOpen, sosCategory])

  const advance = (to: number) => {
    setStage(s => Math.max(s, to))
    setStageTimes(t => { const n = [...t]; n[to] = Date.now(); return n })
  }

  const send = () => {
    if (!cat) return
    const c = SOS_CATEGORIES.find(x => x.id === cat)!
    setPhase('sending')
    const id = addIncident({ category: cat, title: `SOS · ${c.label}`, detail: note.trim() || 'Alert raised from the EVORA app', status: 'Active', source: 'SOS' })
    setIncidentId(id)
    log(`SOS alert sent · ${c.label} (simulation)`, 'security')
    timers.current.push(window.setTimeout(() => {
      setPhase('active')
      recipients.forEach((_, i) => timers.current.push(window.setTimeout(() => setNotified(n => Math.max(n, i + 1)), 450 * (i + 1))))
      timers.current.push(window.setTimeout(() => advance(0), 700))
      timers.current.push(window.setTimeout(() => advance(1), 3800))
    }, 1300))
  }

  const resolve = () => {
    clearTimers()
    setNotified(recipients.length)
    advance(0); advance(1); advance(2)
    if (incidentId) updateIncident(incidentId, { status: 'Resolved' })
    const c = SOS_CATEGORIES.find(x => x.id === cat)
    notify({ title: 'SOS alert resolved', body: `${c?.label ?? 'Emergency'} alert closed. Your contacts were told you are safe (simulated).`, kind: 'success', route: 'safety' })
    log('SOS alert resolved', 'security')
  }

  const cancel = () => {
    clearTimers()
    if (incidentId) updateIncident(incidentId, { status: 'Cancelled' })
    log('SOS alert cancelled', 'security')
    closeSos()
  }

  const close = () => {
    if (phase === 'active' && stage < 2) return // keep the active alert visible until resolved or cancelled
    closeSos()
  }

  const c = SOS_CATEGORIES.find(x => x.id === cat)

  return (
    <Modal open={sosOpen} onClose={close} size="lg" tone="danger">
      <div className="-mx-6 -mt-5 mb-5 flex items-center justify-between gap-3 bg-[#B3261E] px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/15">
            <Siren size={20} />
            {phase !== 'confirm' && stage < 2 && <span className="absolute inset-0 animate-ping rounded-xl bg-white/20" />}
          </span>
          <div>
            <p className="text-[12px] font-semibold text-white/75">EVORA ALERT · Emergency simulation</p>
            <h2 className="text-lg font-bold leading-tight">
              {phase === 'confirm' ? 'Send an SOS alert?' : phase === 'sending' ? 'Sending alert…' : stage >= 2 ? 'Alert resolved' : 'Alert Sent'}
            </h2>
          </div>
        </div>
        {(phase === 'confirm' || stage >= 2) && (
          <button aria-label="Close" onClick={closeSos} className="grid h-10 w-10 place-items-center rounded-xl text-white/80 hover:bg-white/15"><X size={18} /></button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {phase === 'confirm' && (
          <motion.div key="confirm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="text-[14px] text-charcoal-600">Choose what's happening. Your emergency contacts and the EVORA response desk will be notified with your home location.</p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {SOS_CATEGORIES.map(o => (
                <button
                  key={o.id}
                  onClick={() => setCat(o.id)}
                  aria-pressed={cat === o.id}
                  className={cx('flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition', cat === o.id ? 'border-[#B3261E] bg-[#FFF7F6]' : 'border-cream-300 hover:border-beige')}
                >
                  <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', o.tint)}><o.icon size={20} /></span>
                  <span className="text-[14px] font-semibold leading-tight text-charcoal">{o.label}</span>
                </button>
              ))}
            </div>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[13px] font-semibold text-charcoal-600">Add a note (optional)</span>
              <Textarea value={note} onChange={e => setNote(e.target.value)} maxLength={200} placeholder="e.g. Fell in the bathroom, conscious" className="min-h-[72px]" />
            </label>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-cream-100 px-3 py-2.5 text-[13px] text-charcoal-600">
              <MapPin size={15} className="shrink-0 text-burgundy" /> Sharing location: {HOME.address}
            </div>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr]">
              <Button variant="secondary" onClick={closeSos}>Cancel</Button>
              <Button variant="danger" size="lg" disabled={!cat} onClick={send} icon={<Siren size={18} />}>
                {cat ? `Confirm · send ${SOS_CATEGORIES.find(x => x.id === cat)!.label} alert` : 'Select an emergency type'}
              </Button>
            </div>
            <Disclaimer />
          </motion.div>
        )}

        {phase === 'sending' && (
          <motion.div key="sending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-10 text-center">
            <Loader2 size={36} className="animate-spin text-[#B3261E]" />
            <p className="mt-4 text-[15px] font-semibold text-charcoal">Broadcasting {c?.label.toLowerCase()} alert…</p>
            <p className="mt-1 text-[13px] text-charcoal-500">Attaching location and home sensor status</p>
          </motion.div>
        )}

        {phase === 'active' && c && (
          <motion.div key="active" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 rounded-2xl border border-[#F6C9C4] bg-[#FFF7F6] p-3.5">
              <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl', c.tint)}><c.icon size={22} /></span>
              <div className="min-w-0">
                <p className="text-[14px] font-bold text-charcoal">{c.label} alert</p>
                <p className="text-[12.5px] text-charcoal-500">{note.trim() || 'Raised from the EVORA app'} · {HOME.address}</p>
              </div>
            </div>

            {/* Response progress */}
            <div className="mt-5">
              <p className="mb-3 text-[13px] font-semibold text-charcoal-600">Response progress</p>
              <ol className="grid grid-cols-3 gap-2">
                {STAGES.map((s, i) => {
                  const done = stage >= i
                  const current = stage + 1 === i && stage < 2
                  return (
                    <li key={s} className="relative">
                      <div className={cx('h-1.5 rounded-full transition-colors duration-500', done ? (i === 2 ? 'bg-forest-500' : 'bg-[#B3261E]') : 'bg-cream-200')} />
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className={cx('grid h-5 w-5 place-items-center rounded-full text-white transition', done ? (i === 2 ? 'bg-forest-500' : 'bg-[#B3261E]') : 'bg-cream-300')}>
                          {done ? <Check size={12} strokeWidth={3} /> : current ? <Loader2 size={11} className="animate-spin" /> : null}
                        </span>
                        <span className={cx('text-[13px] font-semibold', done ? 'text-charcoal' : 'text-charcoal-400')}>{s}</span>
                      </div>
                      <p className="mt-0.5 pl-6 text-[12px] text-charcoal-400">{stageTimes[i] ? formatTime(stageTimes[i]) : current ? 'In progress…' : 'Pending'}</p>
                    </li>
                  )
                })}
              </ol>
            </div>

            {/* Contact notifications */}
            <div className="mt-5">
              <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Contact notifications ({Math.min(notified, recipients.length)}/{recipients.length})</p>
              <ul className="divide-y divide-cream-200 rounded-2xl border border-cream-300">
                {recipients.map((r, i) => (
                  <li key={r.id} className="flex items-center gap-3 px-3.5 py-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cream-100 text-charcoal-600"><Phone size={14} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-charcoal">{r.name}</span>
                      <span className="block truncate text-[12px] text-charcoal-500">{r.relation}</span>
                    </span>
                    {notified > i ? (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-forest-500"><Check size={14} /> {i === 0 ? (stage >= 1 ? 'Responding' : 'Acknowledged') : 'Push + SMS sent'}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[12px] text-charcoal-400"><Loader2 size={13} className="animate-spin" /> Notifying</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 rounded-xl bg-cream-100 p-3 text-[13px] text-charcoal-600"><span className="font-semibold text-charcoal">While you wait: </span>{c.advice}</div>

            {stage < 2 ? (
              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Button variant="secondary" onClick={cancel}>Cancel alert</Button>
                {lock && lock.locked ? (
                  <Button variant="secondary" icon={<LockOpen size={16} />} onClick={() => setLock(lock.id, false, 'SOS · Responder access')}>Unlock for responders</Button>
                ) : (
                  lock && <Button variant="secondary" icon={<Lock size={16} />} onClick={() => setLock(lock.id, true, 'SOS · Re-locked')}>Re-lock door</Button>
                )}
                <Button variant="green" onClick={resolve} icon={<Check size={16} />}>I'm safe · resolve</Button>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button variant="secondary" onClick={() => { closeSos(); navigate('safety') }}>View incident history</Button>
                <Button onClick={closeSos}>Done</Button>
              </div>
            )}
            <Disclaimer />
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  )
}

function Disclaimer() {
  return (
    <p className="mt-4 flex items-start gap-2 text-[12px] leading-snug text-charcoal-500">
      <Info size={14} className="mt-0.5 shrink-0" />
      Prototype simulation: no real emergency services or people are contacted. In a real emergency in Indonesia, call 112.
    </p>
  )
}
