import { useMemo, useState } from 'react'
import { Plus, Trash2, Search, Wifi, WifiOff, LayoutGrid, List, ShieldCheck, Lightbulb, Power, Thermometer } from 'lucide-react'
import { useEvora } from '../store/useEvora'
import { ROOMS, DEVICE_CATALOG, DEVICE_LABEL, CATEGORY_OF, roomName } from '../data/seed'
import type { Device, DeviceCategory, DeviceType, RoomId } from '../lib/types'
import { Card, CardHeader, Button, Badge, PageHeader, SimTag, Segmented, Img, Empty, Field, Input, Select } from '../components/ui/primitives'
import { Modal, ConfirmDialog } from '../components/ui/Modal'
import { DeviceControl, SensorRow, isSensor, deviceState } from '../components/devices'
import { DEVICE_ICON, ROOM_ICON } from '../components/ui/icons'
import { cx, formatTemp, timeAgo } from '../lib/format'
import { toast } from '../store/useToast'

export default function SmartControl() {
  const [tab, setTab] = useState<'rooms' | 'devices'>('rooms')
  const [room, setRoom] = useState<RoomId>('living')
  const [addOpen, setAddOpen] = useState<{ type?: DeviceType; room?: RoomId } | null>(null)

  return (
    <div>
      <PageHeader
        eyebrow={<>EVORA LIVING <SimTag label="Simulated devices" /></>}
        title="Smart Control"
        description="Control every light, climate unit, lock and sensor in your home. All interactions are simulated and update instantly across the app."
        actions={
          <>
            <Segmented value={tab} onChange={setTab} options={[{ value: 'rooms', label: 'Rooms', icon: <LayoutGrid size={14} /> }, { value: 'devices', label: 'Device management', icon: <List size={14} /> }]} />
            <Button icon={<Plus size={16} />} onClick={() => setAddOpen({ room: tab === 'rooms' ? room : undefined })}>Add device</Button>
          </>
        }
      />
      {tab === 'rooms' ? <RoomsView room={room} setRoom={setRoom} onAdd={(type, r) => setAddOpen({ type, room: r })} /> : <DevicesView />}
      <AddDeviceModal open={!!addOpen} preset={addOpen ?? {}} onClose={() => setAddOpen(null)} />
    </div>
  )
}

/* ───────────── Rooms view ───────────── */

function RoomsView({ room, setRoom, onAdd }: { room: RoomId; setRoom: (r: RoomId) => void; onAdd: (t?: DeviceType, r?: RoomId) => void }) {
  const devices = useEvora(s => s.devices)
  const indoor = useEvora(s => s.indoorTemp)
  const humidity = useEvora(s => s.humidity)
  const unit = useEvora(s => s.settings.tempUnit)
  const updateDevice = useEvora(s => s.updateDevice)
  const log = useEvora(s => s.log)
  const meta = ROOMS.find(r => r.id === room)!
  const inRoom = devices.filter(d => d.room === room)
  const controls = inRoom.filter(d => !isSensor(d) && d.type !== 'camera')
  const sensors = inRoom.filter(d => isSensor(d) || d.type === 'camera')
  const RoomIcon = ROOM_ICON[room]
  const lights = inRoom.filter(d => d.type === 'light' && d.online)
  const powered = inRoom.filter(d => ['light', 'ac', 'plug'].includes(d.type) && d.online)

  const roomOff = () => {
    powered.forEach(d => updateDevice(d.id, { on: false }))
    log(`${meta.name}: all devices switched off`, 'device')
    toast(`${meta.name} switched off`, `${powered.length} devices`, 'success')
  }

  return (
    <div className="space-y-6">
      {/* Room selector */}
      <div className="-mx-4 overflow-x-auto px-4 py-1 no-scrollbar sm:mx-0 sm:overflow-visible sm:p-0" role="tablist" aria-label="Rooms">
        <div className="flex gap-3 sm:grid sm:grid-cols-3 xl:grid-cols-6">
          {ROOMS.map(r => {
            const ds = devices.filter(d => d.room === r.id)
            const active = ds.filter(d => d.online && (d.type === 'lock' ? d.locked : d.on) && !isSensor(d)).length
            const sel = r.id === room
            const I = ROOM_ICON[r.id]
            return (
              <button key={r.id} role="tab" aria-selected={sel} onClick={() => setRoom(r.id)}
                className={cx('flex w-[168px] shrink-0 items-center gap-3 rounded-2xl border p-2.5 text-left transition-all sm:w-auto', sel ? 'border-burgundy bg-burgundy text-white shadow-lift' : 'border-cream-300 bg-white hover:border-beige')}>
                <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl', sel ? 'bg-white/15 text-gold' : 'bg-cream-100 text-burgundy')}><I size={20} /></span>
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-semibold">{r.name}</span>
                  <span className={cx('block text-[12px]', sel ? 'text-white/70' : 'text-charcoal-500')}>{ds.length ? `${ds.length} device${ds.length > 1 ? 's' : ''} · ${active} on` : 'No devices'}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Room banner */}
      <Card className="relative overflow-hidden">
        <Img src={meta.image} alt={meta.name} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/50 to-charcoal/5" />
        <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur"><RoomIcon size={13} /> {meta.note} · {meta.area} m²</span>
            <h2 className="mt-3 text-[30px] font-bold leading-tight tracking-tight text-white">{meta.name}</h2>
            <p className="mt-1 text-[14px] text-white/75">{inRoom.length} connected device{inRoom.length === 1 ? '' : 's'} · {lights.filter(l => l.on).length} of {lights.length} lights on</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(room === 'living' || room === 'bedroom' || room === 'workspace') && (
              <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-[13px] font-semibold text-white backdrop-blur"><Thermometer size={15} /> {formatTemp(indoor, unit, 1)} · {Math.round(humidity)}%</span>
            )}
            <Button variant="secondary" size="sm" className="h-10 border-0" disabled={!powered.some(d => d.on)} onClick={roomOff} icon={<Power size={15} />}>Room off</Button>
          </div>
        </div>
      </Card>

      {/* Controls */}
      {inRoom.length === 0 ? (
        <Empty icon={<Lightbulb size={22} />} title={`No devices in the ${meta.name.toLowerCase()} yet`} body="Your EVORA home is pre-wired for smart devices in every room. Add a demo device to try it." action={<Button icon={<Plus size={16} />} onClick={() => onAdd(undefined, room)}>Add a device here</Button>} />
      ) : (
        <>
          {controls.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {controls.map(d => <DeviceControl key={d.id} d={d} />)}
            </div>
          )}
          {sensors.length > 0 && (
            <p className="flex items-center gap-2 text-[13px] text-charcoal-500">
              <ShieldCheck size={15} className="text-forest-500" />
              {sensors.length} sensor{sensors.length > 1 ? 's' : ''} in this room ({sensors.map(s => s.name).join(', ')}) — manage {sensors.length > 1 ? 'them' : 'it'} under Security devices below.
            </p>
          )}
        </>
      )}

      <SecurityDevices onAdd={onAdd} />
    </div>
  )
}

const SECURITY_TYPES: { type: DeviceType; label: string }[] = [
  { type: 'motion', label: 'Motion sensors' },
  { type: 'door', label: 'Door sensors' },
  { type: 'window', label: 'Window sensors' },
  { type: 'camera', label: 'Security cameras' },
  { type: 'smoke', label: 'Smoke detectors' },
  { type: 'leak', label: 'Water leakage sensors' },
]

function SecurityDevices({ onAdd }: { onAdd: (t?: DeviceType, r?: RoomId) => void }) {
  const devices = useEvora(s => s.devices)
  const arm = useEvora(s => s.securityArm)
  return (
    <Card>
      <CardHeader title="Security devices" subtitle={`Whole-home sensors · monitoring ${arm === 'disarmed' ? 'off' : arm === 'away' ? 'Away' : 'Home'} · use “Test” to simulate an event`} icon={<ShieldCheck size={18} />} />
      <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-2">
        {SECURITY_TYPES.map(({ type, label }) => {
          const list = devices.filter(d => d.type === type)
          const I = DEVICE_ICON[type]
          return (
            <div key={type}>
              <div className="mb-2 flex items-center justify-between">
                <p className="flex items-center gap-2 text-[13px] font-semibold text-charcoal-600"><I size={15} className="text-burgundy" /> {label}</p>
                <span className="text-[12px] text-charcoal-400">{list.length} installed</span>
              </div>
              {list.length ? (
                <div className="space-y-2">{list.map(d => <SensorRow key={d.id} d={d} />)}</div>
              ) : (
                <button onClick={() => onAdd(type, type === 'leak' ? 'bathroom' : type === 'smoke' ? 'kitchen' : type === 'camera' ? 'outdoor' : 'bedroom')}
                  className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-beige bg-cream-50 p-3.5 text-left transition hover:border-burgundy hover:bg-white">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-charcoal-400"><Plus size={18} /></span>
                  <span>
                    <span className="block text-[13.5px] font-semibold text-charcoal">Not installed</span>
                    <span className="block text-[12.5px] text-charcoal-500">Add a demo {DEVICE_LABEL[type].toLowerCase()}</span>
                  </span>
                </button>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/* ───────────── Device management ───────────── */

const CATS: { value: DeviceCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' }, { value: 'lighting', label: 'Lighting' }, { value: 'climate', label: 'Climate' },
  { value: 'security', label: 'Security' }, { value: 'safety', label: 'Safety' }, { value: 'power', label: 'Power' },
]

function DevicesView() {
  const devices = useEvora(s => s.devices)
  const toggleOnline = useEvora(s => s.toggleOnline)
  const removeDevice = useEvora(s => s.removeDevice)
  const unit = useEvora(s => s.settings.tempUnit)
  const [room, setRoom] = useState<RoomId | 'all'>('all')
  const [cat, setCat] = useState<DeviceCategory | 'all'>('all')
  const [q, setQ] = useState('')
  const [remove, setRemove] = useState<Device | null>(null)

  const list = useMemo(() => devices.filter(d =>
    (room === 'all' || d.room === room) && (cat === 'all' || CATEGORY_OF[d.type] === cat) &&
    (!q.trim() || `${d.name} ${DEVICE_LABEL[d.type]} ${roomName(d.room)}`.toLowerCase().includes(q.trim().toLowerCase()))), [devices, room, cat, q])

  const online = devices.filter(d => d.online).length

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MiniStat label="Connected devices" value={devices.length} />
        <MiniStat label="Online" value={online} tone="green" />
        <MiniStat label="Offline" value={devices.length - online} tone={devices.length - online ? 'red' : undefined} />
        <MiniStat label="Rooms covered" value={new Set(devices.map(d => d.room)).size} />
      </div>
      <Card>
        <div className="flex flex-col gap-3 border-b border-cream-300/70 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {CATS.map(c => (
              <button key={c.value} onClick={() => setCat(c.value)} aria-pressed={cat === c.value}
                className={cx('h-9 rounded-full border px-3.5 text-[13px] font-semibold transition', cat === c.value ? 'border-burgundy bg-burgundy text-white' : 'border-cream-300 bg-white text-charcoal-600 hover:border-beige')}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select value={room} onChange={e => setRoom(e.target.value as RoomId | 'all')} aria-label="Filter by room" className="sm:w-48">
              <option value="all">All rooms</option>
              {ROOMS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
            <div className="relative sm:w-60">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" />
              <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search devices" className="pl-10" aria-label="Search devices" />
            </div>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="p-6"><Empty icon={<Search size={20} />} title="No devices match these filters" action={<Button variant="secondary" onClick={() => { setRoom('all'); setCat('all'); setQ('') }}>Clear filters</Button>} /></div>
        ) : (
          <ul className="divide-y divide-cream-200">
            {list.map(d => {
              const I = DEVICE_ICON[d.type]
              return (
                <li key={d.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:flex-nowrap sm:px-5">
                  <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', d.online ? 'bg-burgundy-50 text-burgundy' : 'bg-cream-100 text-charcoal-400')}><I size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-[14px] font-semibold text-charcoal">{d.name} {d.addedByUser && <Badge tone="gold">Demo</Badge>}</p>
                    <p className="truncate text-[12.5px] text-charcoal-500">{DEVICE_LABEL[d.type]} · {roomName(d.room)} · {deviceState(d, unit)}</p>
                  </div>
                  <div className="hidden w-28 text-[12px] text-charcoal-400 md:block">Updated {timeAgo(d.lastChange)}</div>
                  <Badge tone={d.online ? 'green' : 'red'} dot className="w-[78px] justify-center">{d.online ? 'Online' : 'Offline'}</Badge>
                  <div className="ml-auto flex items-center gap-1">
                    <Button size="sm" variant="ghost" onClick={() => { toggleOnline(d.id); toast(d.online ? `${d.name} disconnected` : `${d.name} reconnected`, 'Simulated connectivity change', d.online ? 'warning' : 'success') }} icon={d.online ? <WifiOff size={14} /> : <Wifi size={14} />}>
                      <span className="hidden sm:inline">{d.online ? 'Disconnect' : 'Reconnect'}</span>
                    </Button>
                    <button aria-label={`Remove ${d.name}`} onClick={() => setRemove(d)} className="grid h-9 w-9 place-items-center rounded-lg text-charcoal-400 transition hover:bg-[#FDECEA] hover:text-[#B3261E]"><Trash2 size={15} /></button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
      <ConfirmDialog
        open={!!remove}
        onClose={() => setRemove(null)}
        onConfirm={() => { if (remove) { removeDevice(remove.id); toast(`${remove.name} removed`, undefined, 'success') } }}
        title={`Remove ${remove?.name}?`}
        body="The device is unpaired from your EVORA Hub and removed from any routines that use it. You can add it again any time."
        confirmLabel="Remove device"
        tone="danger"
        icon={<Trash2 size={24} />}
      />
    </div>
  )
}

function MiniStat({ label, value, tone }: { label: string; value: number; tone?: 'green' | 'red' }) {
  return (
    <Card className="p-4">
      <p className="text-[12.5px] text-charcoal-500">{label}</p>
      <p className={cx('mt-1 text-[24px] font-bold tabular-nums', tone === 'green' ? 'text-forest' : tone === 'red' ? 'text-[#B3261E]' : 'text-charcoal')}>{value}</p>
    </Card>
  )
}

/* ───────────── Add device ───────────── */

function AddDeviceModal({ open, onClose, preset }: { open: boolean; onClose: () => void; preset: { type?: DeviceType; room?: RoomId } }) {
  const addDevice = useEvora(s => s.addDevice)
  const devices = useEvora(s => s.devices)
  const [type, setType] = useState<DeviceType>('light')
  const [room, setRoom] = useState<RoomId>('living')
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const [lastOpen, setLastOpen] = useState(false)

  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) {
      const t = preset.type ?? 'light'
      const r = preset.room ?? 'living'
      setType(t); setRoom(r); setErr('')
      setName(`${roomName(r).replace(' Area', '')} ${DEVICE_LABEL[t].replace('Smart ', '')}`)
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (n.length < 2) return setErr('Give the device a name of at least 2 characters.')
    if (n.length > 32) return setErr('Keep the name under 32 characters.')
    if (devices.some(d => d.name.toLowerCase() === n.toLowerCase() && d.room === room)) return setErr('A device with this name already exists in that room.')
    const cat = DEVICE_CATALOG.find(c => c.type === type)!
    addDevice({ ...(cat.defaults as Device), type, room, name: n })
    toast(`${n} added`, `Paired to ${roomName(room)} (simulated)`, 'success')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Add a demo device" subtitle="Simulates pairing a new device with your EVORA Hub" size="lg"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="add-device" icon={<Plus size={16} />}>Add device</Button></>}>
      <form id="add-device" onSubmit={submit} className="space-y-5" noValidate>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Device type</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {DEVICE_CATALOG.map(c => {
              const I = DEVICE_ICON[c.type]
              const sel = c.type === type
              return (
                <button type="button" key={c.type} onClick={() => { setType(c.type); setName(`${roomName(room).replace(' Area', '')} ${DEVICE_LABEL[c.type].replace('Smart ', '')}`) }} aria-pressed={sel}
                  className={cx('flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition', sel ? 'border-burgundy bg-burgundy-50' : 'border-cream-300 hover:border-beige')}>
                  <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg', sel ? 'bg-burgundy text-white' : 'bg-cream-100 text-burgundy')}><I size={17} /></span>
                  <span className="min-w-0"><span className="block truncate text-[13px] font-semibold text-charcoal">{c.label}</span><span className="block truncate text-[12px] text-charcoal-500">{c.blurb}</span></span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Room" required>
            <Select value={room} onChange={e => setRoom(e.target.value as RoomId)}>
              {ROOMS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </Field>
          <Field label="Device name" required error={err}>
            <Input value={name} invalid={!!err} onChange={e => { setName(e.target.value); setErr('') }} maxLength={40} />
          </Field>
        </div>
        <p className="rounded-xl bg-cream-100 px-4 py-3 text-[13px] text-charcoal-600">
          Pairs over the EVORA Hub (simulated). No physical hardware is contacted — the device appears instantly in its room, Overview and routines.
        </p>
      </form>
    </Modal>
  )
}
