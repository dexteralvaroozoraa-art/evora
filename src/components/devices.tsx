import { Lock, LockOpen, Minus, Plus, WifiOff, Snowflake, Droplet, Fan, Sparkles, Sun, BookOpen, Briefcase, Moon, BatteryMedium, Check, AlertTriangle } from 'lucide-react'
import type { Device, AcMode, FanSpeed, LightPreset } from '../lib/types'
import { useEvora, PRESETS } from '../store/useEvora'
import { useUi } from '../store/useUi'
import { DEVICE_ICON } from './ui/icons'
import { roomName, DEVICE_LABEL } from '../data/seed'
import { cx, formatTemp, timeAgo } from '../lib/format'
import { Toggle, Slider, Segmented, Badge, Button } from './ui/primitives'
import { toast } from '../store/useToast'

export const isSensor = (d: Device) => ['motion', 'door', 'window', 'smoke', 'leak'].includes(d.type)

export function deviceState(d: Device, unit: 'C' | 'F' = 'C'): string {
  if (!d.online) return 'Offline'
  switch (d.type) {
    case 'light': return d.on ? `On · ${d.brightness}%` : 'Off'
    case 'ac': return d.on ? `${(d.mode ?? 'cool').toUpperCase()} · ${formatTemp(d.targetTemp ?? 24, unit)}` : 'Off'
    case 'lock': return d.locked ? 'Locked' : 'Unlocked'
    case 'plug': return d.on ? `On · ${d.watts} W` : 'Off'
    case 'camera': return d.on ? 'Recording' : 'Paused'
    case 'door': case 'window': return `${d.status === 'open' ? 'Open' : 'Closed'}${d.on ? '' : ' · disarmed'}`
    default: return d.status === 'triggered' ? (d.type === 'motion' ? 'Motion detected' : d.type === 'smoke' ? 'Smoke detected' : 'Leak detected') : d.on ? 'Clear · armed' : 'Disarmed'
  }
}

export const isActive = (d: Device) => d.online && (d.type === 'lock' ? !!d.locked : d.on)

/** Hook: lock toggle with confirmation before unlocking. */
export function useLockToggle() {
  const setLock = useEvora(s => s.setLock)
  const confirm = useEvora(s => s.settings.security.confirmUnlock)
  const request = useUi(s => s.requestUnlock)
  return (d: Device) => {
    if (!d.online) return toast(`${d.name} is offline`, 'Reconnect the device to control it.', 'warning')
    if (d.locked) {
      if (confirm) request(d.id)
      else { setLock(d.id, false); toast(`${d.name} unlocked`, undefined, 'warning') }
    } else {
      setLock(d.id, true)
      toast(`${d.name} locked`, undefined, 'success')
    }
  }
}

/** Compact square tile — tap to toggle (Apple-Home-like quick control). */
export function DeviceTile({ device: d, onOpen }: { device: Device; onOpen?: () => void }) {
  const toggle = useEvora(s => s.toggleDevice)
  const unit = useEvora(s => s.settings.tempUnit)
  const lockToggle = useLockToggle()
  const Icon = d.type === 'lock' ? (d.locked ? Lock : LockOpen) : DEVICE_ICON[d.type]
  const active = isActive(d)
  const alert = d.status === 'triggered' || (d.status === 'open' && d.on)

  const onClick = () => {
    if (!d.online) return toast(`${d.name} is offline`, 'Reconnect it in Device Management.', 'warning')
    if (d.type === 'lock') return lockToggle(d)
    if (onOpen && isSensor(d)) return onOpen()
    toggle(d.id)
  }

  return (
    <div className={cx('group relative flex min-h-[132px] flex-col justify-between rounded-2xl p-4 text-left transition-colors duration-200',
      alert ? 'bg-[#FDECEA]' : active ? (d.type === 'lock' ? 'bg-forest-50' : d.type === 'light' ? 'bg-gold-50' : 'bg-burgundy-50') : 'bg-cream-100 hover:bg-cream-200/70')}>
      <button onClick={onClick} className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" aria-label={`${d.name}: ${deviceState(d, unit)}. Tap to ${d.type === 'lock' ? (d.locked ? 'unlock' : 'lock') : 'toggle'}`} />
      <div className="pointer-events-none flex items-start justify-between">
        <span className={cx('grid h-10 w-10 place-items-center rounded-xl transition-colors',
          alert ? 'bg-[#B3261E] text-white' : !d.online ? 'bg-cream-200 text-charcoal-400' : active ? (d.type === 'light' ? 'bg-gold text-white' : d.type === 'lock' ? 'bg-forest text-white' : 'bg-burgundy text-white') : 'bg-cream-200 text-charcoal-500')}>
          {d.online ? <Icon size={19} /> : <WifiOff size={18} />}
        </span>
        {onOpen && (
          <button onClick={e => { e.stopPropagation(); onOpen() }} className="pointer-events-auto relative z-10 rounded-lg px-2 py-1 text-[12px] font-semibold text-charcoal-400 opacity-100 transition hover:bg-cream-100 hover:text-burgundy sm:opacity-0 sm:group-hover:opacity-100">
            Details
          </button>
        )}
      </div>
      <div className="pointer-events-none">
        <p className="truncate text-[14px] font-semibold text-charcoal">{d.name}</p>
        <p className={cx('truncate text-[12.5px]', alert ? 'font-semibold text-[#B3261E]' : active ? 'text-burgundy' : 'text-charcoal-500')}>{deviceState(d, unit)}</p>
      </div>
    </div>
  )
}

/* ───────── Detailed controls ───────── */

const PRESET_ICON: Record<LightPreset, typeof Sun> = { relax: Sparkles, reading: BookOpen, work: Briefcase, night: Moon }

export function LightControl({ d }: { d: Device }) {
  const { toggleDevice, setBrightness, setColorTemp, applyPreset } = useEvora()
  const off = !d.on || !d.online
  const warmth = ((d.colorTemp ?? 3000) - 2700) / (6500 - 2700)
  const glow = `rgba(${Math.round(255 - warmth * 40)}, ${Math.round(196 + warmth * 40)}, ${Math.round(120 + warmth * 130)}, ${off ? 0 : 0.18 + (d.brightness ?? 0) / 260})`
  return (
    <ControlShell d={d} right={<Toggle checked={d.on} disabled={!d.online} onChange={() => toggleDevice(d.id)} label={`${d.name} power`} />} glow={glow}>
      <div className="space-y-5">
        <div>
          <div className="mb-1 flex items-center justify-between text-[13px]"><span className="font-semibold text-charcoal-600">Brightness</span><span className="font-bold tabular-nums text-charcoal">{d.brightness}%</span></div>
          <Slider label="Brightness" value={d.brightness ?? 50} min={1} max={100} onChange={v => setBrightness(d.id, v)} disabled={!d.online} />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-[13px]"><span className="font-semibold text-charcoal-600">Colour temperature</span><span className="font-bold tabular-nums text-charcoal">{d.colorTemp} K</span></div>
          <Slider label="Colour temperature" value={d.colorTemp ?? 3000} min={2700} max={6500} step={100} onChange={v => setColorTemp(d.id, v)} disabled={!d.online} track="linear-gradient(90deg,#F7B267 0%,#FBE3B8 40%,#F4F1EA 65%,#CFE3F7 100%)" />
          <div className="mt-0.5 flex justify-between text-[12px] text-charcoal-400"><span>Warm</span><span>Daylight</span></div>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Lighting presets</p>
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(PRESETS) as LightPreset[]).map(p => {
              const I = PRESET_ICON[p]
              const sel = d.preset === p && d.on
              return (
                <button key={p} disabled={!d.online} onClick={() => applyPreset(d.id, p)} aria-pressed={sel}
                  className={cx('flex h-[68px] flex-col items-center justify-center gap-1 rounded-xl border text-[12px] font-semibold transition disabled:opacity-40', sel ? 'border-burgundy bg-burgundy text-white' : 'border-cream-300 bg-white text-charcoal-600 hover:border-beige')}>
                  <I size={17} /> {PRESETS[p].label}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </ControlShell>
  )
}

export function AcControl({ d }: { d: Device }) {
  const { toggleDevice, setAcTemp, setAcMode, setFan } = useEvora()
  const indoor = useEvora(s => s.indoorTemp)
  const unit = useEvora(s => s.settings.tempUnit)
  const t = d.targetTemp ?? 24
  const off = !d.on || !d.online
  return (
    <ControlShell d={d} right={<Toggle checked={d.on} disabled={!d.online} onChange={() => toggleDevice(d.id)} label="AC power" />}>
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-cream-50 to-cream-200 p-4">
        <div>
          <p className="text-[12.5px] font-semibold text-charcoal-500">Room now</p>
          <p className="text-[22px] font-bold tabular-nums text-charcoal">{formatTemp(indoor, unit, 1)}</p>
          <p className="text-[12px] text-charcoal-500">{off ? 'AC off' : indoor > t + 0.2 ? 'Cooling to target' : 'At target'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button aria-label="Decrease temperature" disabled={!d.online || t <= 16} onClick={() => setAcTemp(d.id, t - 0.5)} className="grid h-11 w-11 place-items-center rounded-full border border-cream-300 bg-white text-charcoal transition hover:border-burgundy hover:text-burgundy disabled:opacity-40"><Minus size={18} /></button>
          <div className="w-[92px] text-center">
            <p className={cx('text-[38px] font-bold leading-none tabular-nums tracking-tight transition-colors', off ? 'text-charcoal-400' : 'text-burgundy')}>{(unit === 'F' ? t * 9 / 5 + 32 : t).toFixed(unit === 'F' ? 0 : 1)}<span className="text-[18px] align-top">°</span></p>
            <p className="mt-1 text-[12px] font-semibold text-charcoal-500">Target</p>
          </div>
          <button aria-label="Increase temperature" disabled={!d.online || t >= 30} onClick={() => setAcTemp(d.id, t + 0.5)} className="grid h-11 w-11 place-items-center rounded-full border border-cream-300 bg-white text-charcoal transition hover:border-burgundy hover:text-burgundy disabled:opacity-40"><Plus size={18} /></button>
        </div>
      </div>
      <div className="mt-4 space-y-4">
        <div>
          <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Mode</p>
          <Segmented<AcMode> value={d.mode ?? 'cool'} onChange={m => setAcMode(d.id, m)} disabled={!d.online} full
            options={[{ value: 'cool', label: 'Cool', icon: <Snowflake size={14} /> }, { value: 'dry', label: 'Dry', icon: <Droplet size={14} /> }, { value: 'fan', label: 'Fan', icon: <Fan size={14} /> }, { value: 'auto', label: 'Auto', icon: <Sparkles size={14} /> }]} />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Fan speed</p>
          <Segmented<FanSpeed> value={d.fan ?? 'auto'} onChange={f => setFan(d.id, f)} disabled={!d.online} size="sm" full
            options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }, { value: 'auto', label: 'Auto' }]} />
        </div>
      </div>
    </ControlShell>
  )
}

export function LockControl({ d }: { d: Device }) {
  const log = useEvora(s => s.lockLog)
  const doorOpen = useEvora(s => s.devices.some(x => x.type === 'door' && x.status === 'open'))
  const lockToggle = useLockToggle()
  return (
    <ControlShell d={d} right={d.battery !== undefined && <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-charcoal-500"><BatteryMedium size={15} /> {d.battery}%</span>}>
      <div className="flex items-center gap-4">
        <button onClick={() => lockToggle(d)} disabled={!d.online} aria-label={d.locked ? 'Unlock door' : 'Lock door'}
          className={cx('relative grid h-24 w-24 shrink-0 place-items-center rounded-full border-[6px] transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/40 disabled:opacity-40',
            d.locked ? 'border-forest-100 bg-forest text-white' : 'border-gold-100 bg-gold text-white')}>
          {d.locked ? <Lock size={34} /> : <LockOpen size={34} />}
        </button>
        <div className="min-w-0">
          <p className={cx('text-[20px] font-bold', d.locked ? 'text-forest' : 'text-gold-700')}>{d.locked ? 'Locked' : 'Unlocked'}</p>
          <p className="text-[13px] text-charcoal-500">Door {doorOpen ? 'open' : 'closed'} · updated {timeAgo(d.lastChange)}</p>
          <Button size="sm" variant={d.locked ? 'secondary' : 'green'} className="mt-2" disabled={!d.online} onClick={() => lockToggle(d)} icon={d.locked ? <LockOpen size={14} /> : <Lock size={14} />}>
            {d.locked ? 'Unlock…' : 'Lock now'}
          </Button>
        </div>
      </div>
      <div className="mt-5">
        <p className="mb-2 text-[13px] font-semibold text-charcoal-600">Recent activity</p>
        <ul className="space-y-1.5">
          {log.slice(0, 4).map(e => (
            <li key={e.id} className="flex items-center justify-between gap-3 rounded-xl bg-cream-50 px-3 py-2 text-[13px]">
              <span className="flex min-w-0 items-center gap-2">
                {e.action === 'Unlocked' ? <LockOpen size={14} className="shrink-0 text-gold-600" /> : <Lock size={14} className="shrink-0 text-forest-500" />}
                <span className="font-semibold text-charcoal">{e.action}</span>
                <span className="truncate text-charcoal-500">· {e.by}</span>
              </span>
              <span className="shrink-0 text-[12px] text-charcoal-400">{timeAgo(e.time)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ControlShell>
  )
}

export function SensorRow({ d }: { d: Device }) {
  const toggle = useEvora(s => s.toggleDevice)
  const trigger = useEvora(s => s.triggerSensor)
  const clear = useEvora(s => s.clearSensor)
  const Icon = DEVICE_ICON[d.type]
  const alert = d.status === 'triggered' || (d.status === 'open' && d.on)
  return (
    <div className={cx('flex flex-wrap items-center gap-3 rounded-2xl p-3.5 transition-colors sm:flex-nowrap', alert ? 'bg-[#FDECEA]' : 'bg-cream-100')}>
      <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', alert ? 'bg-[#B3261E] text-white' : d.on && d.online ? 'bg-forest-50 text-forest' : 'bg-cream-100 text-charcoal-400')}>
        {d.online ? <Icon size={18} /> : <WifiOff size={17} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-charcoal">{d.name}</p>
        <p className={cx('truncate text-[12.5px]', alert ? 'font-semibold text-[#B3261E]' : 'text-charcoal-500')}>
          {roomName(d.room)} · {deviceState(d)}{d.battery !== undefined && ` · ${d.battery}% battery`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {alert ? (
          <Button size="sm" variant="secondary" onClick={() => clear(d.id)} icon={<Check size={14} />}>Clear</Button>
        ) : (
          <Button size="sm" variant="ghost" disabled={!d.online} onClick={() => trigger(d.id)} title="Simulate an event from this sensor" icon={<AlertTriangle size={14} />}>Test</Button>
        )}
        <Toggle size="sm" checked={d.on} disabled={!d.online} onChange={() => toggle(d.id)} label={`${d.type === 'camera' ? 'Record' : 'Arm'} ${d.name}`} tone="green" />
      </div>
    </div>
  )
}

export function PlugControl({ d }: { d: Device }) {
  const toggle = useEvora(s => s.toggleDevice)
  return (
    <ControlShell d={d} right={<Toggle checked={d.on} disabled={!d.online} onChange={() => toggle(d.id)} label={`${d.name} power`} />}>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-cream-50 p-3"><p className="text-[12px] text-charcoal-500">Live draw</p><p className="text-[20px] font-bold tabular-nums text-charcoal">{d.on && d.online ? d.watts : 0.2} W</p></div>
        <div className="rounded-xl bg-cream-50 p-3"><p className="text-[12px] text-charcoal-500">Today (est.)</p><p className="text-[20px] font-bold tabular-nums text-charcoal">{((d.watts ?? 40) * 6.5 / 1000).toFixed(2)} kWh</p></div>
      </div>
    </ControlShell>
  )
}

export function ControlShell({ d, right, children, glow }: { d: Device; right?: React.ReactNode; children: React.ReactNode; glow?: string }) {
  const Icon = DEVICE_ICON[d.type]
  return (
    <div className="relative overflow-hidden rounded-2xl border border-cream-300/80 bg-white p-5 shadow-card">
      {glow && <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-2xl transition-all duration-500" style={{ background: glow }} />}
      <div className="relative mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', d.online && (d.on || d.locked) ? 'bg-burgundy text-white' : 'bg-cream-100 text-charcoal-500')}>
            {d.online ? <Icon size={19} /> : <WifiOff size={17} />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-charcoal">{d.name}</p>
            <p className="truncate text-[12.5px] text-charcoal-500">{roomName(d.room)} · {DEVICE_LABEL[d.type]}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!d.online && <Badge tone="red" dot>Offline</Badge>}
          {right}
        </div>
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

export function DeviceControl({ d }: { d: Device }) {
  if (d.type === 'light') return <LightControl d={d} />
  if (d.type === 'ac') return <AcControl d={d} />
  if (d.type === 'lock') return <LockControl d={d} />
  if (d.type === 'plug') return <PlugControl d={d} />
  return <SensorRow d={d} />
}

