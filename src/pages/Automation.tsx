import { useState } from 'react'
import { Plus, Pencil, Trash2, Play, Square, Clock, Zap, RotateCcw, X, Workflow } from 'lucide-react'
import { useEvora, describeAction } from '../store/useEvora'
import type { ActionOp, Device, Routine, RoutineAction, SecurityArm } from '../lib/types'
import { Card, Button, Badge, PageHeader, SimTag, Field, Input, Select, Textarea, Empty } from '../components/ui/primitives'
import { Modal, ConfirmDialog } from '../components/ui/Modal'
import { ROUTINE_ICONS, routineIcon } from '../components/ui/icons'
import { roomName } from '../data/seed'
import { cx, formatTime, timeAgo, uid } from '../lib/format'
import { toast } from '../store/useToast'

export default function Automation() {
  const routines = useEvora(s => s.routines)
  const activeId = useEvora(s => s.activeRoutineId)
  const devices = useEvora(s => s.devices)
  const activate = useEvora(s => s.activateRoutine)
  const deactivate = useEvora(s => s.deactivateRoutine)
  const del = useEvora(s => s.deleteRoutine)
  const [editing, setEditing] = useState<Routine | null>(null)
  const [deleting, setDeleting] = useState<Routine | null>(null)
  const active = routines.find(r => r.id === activeId)

  const run = (r: Routine) => {
    if (activeId === r.id) { deactivate(); toast(`${r.name} deactivated`, 'Previous device settings restored') }
    else { activate(r.id); toast(`${r.name} activated`, `${r.actions.length} actions applied to your home`, 'success') }
  }

  return (
    <div>
      <PageHeader
        eyebrow={<>EVORA LIVING <SimTag /></>}
        title="Automation"
        description="Routines set several devices at once. Activate one to apply it instantly; deactivate it to restore the settings you had before."
        actions={<Button icon={<Plus size={16} />} onClick={() => setEditing(blank())}>Create automation</Button>}
      />

      {active && (
        <Card className="mb-6 flex flex-col gap-4 border-burgundy/20 bg-burgundy p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-gold">
              {(() => { const I = routineIcon(active.icon); return <I size={22} /> })()}
              <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[#7FD39B] ring-2 ring-burgundy" />
            </span>
            <div>
              <p className="text-[12.5px] font-semibold text-gold">Active routine</p>
              <p className="text-[18px] font-bold">{active.name}</p>
              <p className="text-[13px] text-white/70">Since {active.lastRun ? formatTime(active.lastRun) : 'now'} · {active.actions.length} device actions applied</p>
            </div>
          </div>
          <Button variant="secondary" className="border-0" icon={<RotateCcw size={16} />} onClick={() => { deactivate(); toast(`${active.name} deactivated`, 'Previous settings restored') }}>Deactivate & restore</Button>
        </Card>
      )}

      {routines.length === 0 ? (
        <Empty icon={<Workflow size={22} />} title="No routines yet" body="Create your first automation to control several devices with one tap." action={<Button icon={<Plus size={16} />} onClick={() => setEditing(blank())}>Create automation</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {routines.map(r => {
            const I = routineIcon(r.icon)
            const on = r.id === activeId
            return (
              <Card key={r.id} className={cx('flex flex-col p-5 transition sm:p-6', on && 'ring-2 ring-burgundy')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', on ? 'bg-burgundy text-gold' : 'bg-cream-100 text-burgundy')}><I size={22} /></span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-[16px] font-bold text-charcoal">{r.name} {on && <Badge tone="burgundy" dot>Active</Badge>} {!r.builtIn && <Badge tone="gold">Custom</Badge>}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-charcoal-500"><Clock size={13} /> {r.trigger}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)} className="grid h-9 w-9 place-items-center rounded-lg text-charcoal-500 hover:bg-cream-100 hover:text-charcoal"><Pencil size={15} /></button>
                    <button aria-label={`Delete ${r.name}`} onClick={() => setDeleting(r)} className="grid h-9 w-9 place-items-center rounded-lg text-charcoal-500 hover:bg-[#FDECEA] hover:text-[#B3261E]"><Trash2 size={15} /></button>
                  </div>
                </div>
                <p className="mt-3 text-[13.5px] leading-relaxed text-charcoal-600">{r.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {r.actions.map((a, i) => (
                    <span key={i} className="rounded-lg bg-cream-100 px-2 py-1 text-[12px] font-medium text-charcoal-600">{describeAction(a, devices)}</span>
                  ))}
                  {r.securityArm && <span className="rounded-lg bg-forest-50 px-2 py-1 text-[12px] font-medium text-forest">Security → {r.securityArm === 'disarmed' ? 'Off' : r.securityArm === 'away' ? 'Away' : 'Home'}</span>}
                  {!r.actions.length && <span className="text-[12.5px] text-charcoal-400">No actions — edit to add devices.</span>}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="text-[12px] text-charcoal-400">{r.lastRun ? `Last run ${timeAgo(r.lastRun)}` : 'Not run yet'}</span>
                  <Button variant={on ? 'secondary' : 'primary'} disabled={!r.actions.length} onClick={() => run(r)} icon={on ? <Square size={14} /> : <Play size={14} />}>
                    {on ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <p className="mt-6 flex items-center gap-2 text-[12.5px] text-charcoal-500">
        <Zap size={14} className="text-gold-600" /> Triggers such as schedules and arrival are shown for illustration; in this prototype routines run when you activate them.
      </p>

      <RoutineEditor routine={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} tone="danger" icon={<Trash2 size={24} />} confirmLabel="Delete routine"
        title={`Delete “${deleting?.name}”?`} body="This removes the routine and its actions. Your devices keep their current settings."
        onConfirm={() => { if (deleting) { del(deleting.id); toast('Routine deleted', deleting.name, 'success') } }} />
    </div>
  )
}

const blank = (): Routine => ({ id: uid('r'), name: '', description: '', icon: 'sparkles', builtIn: false, trigger: 'Manual', actions: [] })

const TRIGGERS = ['Manual', 'Daily at 06:30', 'Daily at 22:30', 'Weekdays 13:00–16:00', 'When I arrive home', 'When the last person leaves', 'At sunset']

const opsFor = (d?: Device): { op: ActionOp; label: string }[] => {
  if (!d) return []
  switch (d.type) {
    case 'light': return [{ op: 'on', label: 'Turn on' }, { op: 'off', label: 'Turn off' }, { op: 'brightness', label: 'Set brightness' }]
    case 'ac': return [{ op: 'on', label: 'Turn on' }, { op: 'off', label: 'Turn off' }, { op: 'temp', label: 'Set temperature' }, { op: 'mode', label: 'Set mode' }]
    case 'lock': return [{ op: 'lock', label: 'Lock' }, { op: 'unlock', label: 'Unlock' }]
    case 'plug': return [{ op: 'on', label: 'Turn on' }, { op: 'off', label: 'Turn off' }]
    case 'camera': return [{ op: 'on', label: 'Start recording' }, { op: 'off', label: 'Stop recording' }]
    default: return [{ op: 'arm', label: 'Arm' }, { op: 'disarm', label: 'Disarm' }]
  }
}
const defaultValue = (op: ActionOp) => (op === 'brightness' ? 60 : op === 'temp' ? 24 : op === 'mode' ? 'cool' : undefined)

function RoutineEditor({ routine, onClose }: { routine: Routine | null; onClose: () => void }) {
  const devices = useEvora(s => s.devices)
  const save = useEvora(s => s.saveRoutine)
  const [draft, setDraft] = useState<Routine | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [src, setSrc] = useState<Routine | null>(null)
  if (routine !== src) { setSrc(routine); setDraft(routine ? structuredClone(routine) : null); setErrors({}) }
  if (!draft) return <Modal open={false} onClose={onClose}>{null}</Modal>

  const isNew = !useEvora.getState().routines.some(r => r.id === draft.id)
  const set = (p: Partial<Routine>) => setDraft(d => (d ? { ...d, ...p } : d))
  const setAction = (i: number, p: Partial<RoutineAction>) => set({ actions: draft.actions.map((a, j) => (j === i ? { ...a, ...p } : a)) })
  const addAction = () => {
    const d = devices.find(x => !draft.actions.some(a => a.deviceId === x.id)) ?? devices[0]
    if (!d) return
    const op = opsFor(d)[0].op
    set({ actions: [...draft.actions, { deviceId: d.id, op, value: defaultValue(op) }] })
    setErrors(e => ({ ...e, actions: '' }))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (draft.name.trim().length < 2) errs.name = 'Name must be at least 2 characters.'
    if (useEvora.getState().routines.some(r => r.id !== draft.id && r.name.trim().toLowerCase() === draft.name.trim().toLowerCase())) errs.name = 'A routine with this name already exists.'
    if (!draft.actions.length) errs.actions = 'Add at least one device action.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    save({ ...draft, name: draft.name.trim(), description: draft.description.trim() || `${draft.actions.length} device action${draft.actions.length > 1 ? 's' : ''}.` })
    toast(isNew ? 'Automation created' : 'Automation updated', draft.name.trim(), 'success')
    onClose()
  }

  return (
    <Modal open={!!routine} onClose={onClose} size="lg" title={isNew ? 'Create automation' : `Edit ${routine?.name}`} subtitle="Choose devices and what each should do"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="routine-form">{isNew ? 'Create routine' : 'Save changes'}</Button></>}>
      <form id="routine-form" onSubmit={submit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Routine name" required error={errors.name}>
            <Input value={draft.name} invalid={!!errors.name} onChange={e => { set({ name: e.target.value }); setErrors(x => ({ ...x, name: '' })) }} placeholder="e.g. Movie Night" maxLength={32} />
          </Field>
          <Field label="Trigger">
            <Select value={draft.trigger} onChange={e => set({ trigger: e.target.value })}>
              {TRIGGERS.map(t => <option key={t}>{t}</option>)}
            </Select>
          </Field>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Icon</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(ROUTINE_ICONS).map(([k, I]) => (
              <button type="button" key={k} aria-label={`Icon ${k}`} aria-pressed={draft.icon === k} onClick={() => set({ icon: k })}
                className={cx('grid h-11 w-11 place-items-center rounded-xl border transition', draft.icon === k ? 'border-burgundy bg-burgundy text-gold' : 'border-cream-300 text-charcoal-500 hover:border-beige')}>
                <I size={18} />
              </button>
            ))}
          </div>
        </div>
        <Field label="Description" hint="Optional — shown on the routine card">
          <Textarea value={draft.description} onChange={e => set({ description: e.target.value })} maxLength={160} className="min-h-[70px]" />
        </Field>
        <Field label="Security mode when run">
          <Select value={draft.securityArm ?? ''} onChange={e => set({ securityArm: (e.target.value || undefined) as SecurityArm | undefined })}>
            <option value="">Leave unchanged</option>
            <option value="disarmed">Disarm</option>
            <option value="home">Arm · Home</option>
            <option value="away">Arm · Away</option>
          </Select>
        </Field>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[13px] font-semibold text-charcoal-600">Device actions <span className="text-wine">*</span></p>
            <Button size="sm" variant="gold" icon={<Plus size={14} />} onClick={addAction} disabled={!devices.length}>Add action</Button>
          </div>
          {errors.actions && <p className="mb-2 text-[12.5px] font-medium text-[#B3261E]">{errors.actions}</p>}
          <div className="space-y-2">
            {draft.actions.map((a, i) => {
              const d = devices.find(x => x.id === a.deviceId)
              const ops = opsFor(d)
              return (
                <div key={i} className="grid grid-cols-1 gap-2 rounded-xl border border-cream-300 bg-cream-50 p-2.5 sm:grid-cols-[1.4fr_1fr_0.9fr_auto]">
                  <Select aria-label="Device" value={a.deviceId} onChange={e => {
                    const nd = devices.find(x => x.id === e.target.value)
                    const op = opsFor(nd)[0]?.op ?? 'on'
                    setAction(i, { deviceId: e.target.value, op, value: defaultValue(op) })
                  }}>
                    {devices.map(x => <option key={x.id} value={x.id}>{x.name} · {roomName(x.room)}</option>)}
                  </Select>
                  <Select aria-label="Action" value={a.op} onChange={e => { const op = e.target.value as ActionOp; setAction(i, { op, value: defaultValue(op) }) }}>
                    {ops.map(o => <option key={o.op} value={o.op}>{o.label}</option>)}
                  </Select>
                  {a.op === 'brightness' ? (
                    <Input aria-label="Brightness %" type="number" min={1} max={100} value={a.value as number} onChange={e => setAction(i, { value: Math.min(100, Math.max(1, Number(e.target.value) || 1)) })} />
                  ) : a.op === 'temp' ? (
                    <Input aria-label="Temperature °C" type="number" min={16} max={30} step={0.5} value={a.value as number} onChange={e => setAction(i, { value: Math.min(30, Math.max(16, Number(e.target.value) || 24)) })} />
                  ) : a.op === 'mode' ? (
                    <Select aria-label="AC mode" value={a.value as string} onChange={e => setAction(i, { value: e.target.value })}>
                      {['cool', 'dry', 'fan', 'auto'].map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
                    </Select>
                  ) : <div className="hidden sm:block" />}
                  <button type="button" aria-label="Remove action" onClick={() => set({ actions: draft.actions.filter((_, j) => j !== i) })} className="grid h-11 w-11 place-items-center justify-self-end rounded-xl text-charcoal-400 hover:bg-[#FDECEA] hover:text-[#B3261E]"><X size={16} /></button>
                </div>
              )
            })}
            {!draft.actions.length && <p className="rounded-xl border border-dashed border-beige px-4 py-6 text-center text-[13px] text-charcoal-500">No actions yet. Add a device and choose what it should do.</p>}
          </div>
        </div>
      </form>
    </Modal>
  )
}
