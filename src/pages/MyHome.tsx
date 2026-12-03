import { useState } from 'react'
import { MapPin, Ruler, BedDouble, Bath, CalendarDays, Cpu, ShieldCheck, Blocks, CheckCircle2, Circle, AlertTriangle, ArrowRight, Wifi, WifiOff, Battery, Home as HomeIcon, Layers } from 'lucide-react'
import { useEvora } from '../store/useEvora'
import { HOME, ROOMS, DEVICE_LABEL } from '../data/seed'
import { WARRANTIES, INSPECTION } from '../data/ecosystem'
import { Card, CardHeader, Button, Badge, PageHeader, SimTag, Img, Bar, Segmented } from '../components/ui/primitives'
import { FloorPlan } from '../components/FloorPlan'
import { DEVICE_ICON, ROOM_ICON } from '../components/ui/icons'
import { deviceState } from '../components/devices'
import { navigate } from '../lib/router'
import { cx, formatDate } from '../lib/format'
import type { RoomId } from '../lib/types'

export default function MyHome() {
  const devices = useEvora(s => s.devices.length)
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={<>MY HOME <SimTag /></>} title={HOME.name} description={`${HOME.type} · ${HOME.address}`}
        actions={<Button variant="secondary" icon={<Blocks size={16} />} onClick={() => navigate('expand')}>Plan expansion</Button>} />

      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative h-60 lg:col-span-5 lg:h-auto"><Img src={HOME.image} alt="EVORA Home exterior" className="absolute inset-0 h-full w-full" /></div>
          <div className="p-5 sm:p-6 lg:col-span-7">
            <p className="text-[12px] font-semibold text-gold-700">Property information</p>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <Fact icon={<HomeIcon size={15} />} label="Home type" value={HOME.type} />
              <Fact icon={<MapPin size={15} />} label="Location" value={HOME.location} />
              <Fact icon={<Ruler size={15} />} label="Floor area" value={`${HOME.area} m²`} />
              <Fact icon={<BedDouble size={15} />} label="Bedrooms" value={String(HOME.bedrooms)} />
              <Fact icon={<Bath size={15} />} label="Bathrooms" value={String(HOME.bathrooms)} />
              <Fact icon={<CalendarDays size={15} />} label="Handover" value={formatDate(HOME.handover)} />
              <Fact icon={<Layers size={15} />} label="Growth stage" value={`Stage ${HOME.stage} of 3`} />
              <Fact icon={<Cpu size={15} />} label="Connected devices" value={String(devices)} />
              <Fact icon={<ShieldCheck size={15} />} label="Inspection score" value={`${INSPECTION.score} / 100`} />
            </div>
            <div className="mt-5 rounded-xl bg-cream-100 p-4">
              <p className="text-[13px] font-semibold text-charcoal">Configuration</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {['EVORA BASE 6 × 6 m', 'Tropical Modern finish', 'EVORA LIVING smart kit', 'Utility spine ready for 60 m²', 'Rooftop solar-ready', 'EVORA CARE plan'].map(t => <Badge key={t} tone="neutral">{t}</Badge>)}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Rooms />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Readiness />
        <Warranties />
      </div>

      <Inventory />
    </div>
  )
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-[12px] text-charcoal-500"><span className="text-burgundy">{icon}</span>{label}</p>
      <p className="mt-0.5 text-[15px] font-semibold text-charcoal">{value}</p>
    </div>
  )
}

function Rooms() {
  const devices = useEvora(s => s.devices)
  const [sel, setSel] = useState<RoomId>('living')
  const room = ROOMS.find(r => r.id === sel)!
  const inRoom = devices.filter(d => d.room === sel)
  return (
    <Card>
      <CardHeader title="Floor plan & room details" subtitle={`${HOME.area} m² across ${ROOMS.length - 1} indoor spaces + terrace`} icon={<Ruler size={18} />} />
      <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12">
        <div className="rounded-2xl bg-cream-50 p-4 lg:col-span-5">
          <FloorPlan className="mx-auto h-[300px] w-full" />
          <p className="mt-2 text-center text-[12px] text-charcoal-400">Indicative layout · not to scale</p>
        </div>
        <div className="lg:col-span-7">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ROOMS.map(r => {
              const Icon = ROOM_ICON[r.id]
              const n = devices.filter(d => d.room === r.id).length
              return (
                <button key={r.id} onClick={() => setSel(r.id)} aria-pressed={sel === r.id}
                  className={cx('flex items-center gap-2.5 rounded-xl border p-3 text-left transition', sel === r.id ? 'border-burgundy bg-burgundy-50/60' : 'border-cream-300 hover:bg-cream-50')}>
                  <Icon size={17} className={sel === r.id ? 'text-burgundy' : 'text-charcoal-500'} />
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-charcoal">{r.name}</p>
                    <p className="text-[12px] text-charcoal-500">{r.area} m² · {n} device{n === 1 ? '' : 's'}</p>
                  </div>
                </button>
              )
            })}
          </div>
          <div className="mt-4 flex flex-col gap-4 overflow-hidden rounded-2xl bg-cream-100 sm:flex-row">
            <div className="relative h-40 sm:h-auto sm:w-48 sm:shrink-0"><Img src={room.image} alt={room.name} className="absolute inset-0 h-full w-full" /></div>
            <div className="flex-1 p-4 sm:pl-0">
              <p className="text-[16px] font-bold text-charcoal">{room.name}</p>
              <p className="text-[13px] text-charcoal-500">{room.note} · {room.area} m²{room.id !== 'outdoor' && ` · ${Math.round((room.area / HOME.area) * 100)}% of floor area`}</p>
              <ul className="mt-3 space-y-1.5">
                {inRoom.length === 0 && <li className="text-[13px] text-charcoal-400">No devices in this room yet.</li>}
                {inRoom.map(d => {
                  const Icon = DEVICE_ICON[d.type]
                  return <li key={d.id} className="flex items-center gap-2 text-[13px]"><Icon size={14} className="text-burgundy" /><span className="flex-1 text-charcoal">{d.name}</span><span className="text-charcoal-500">{deviceState(d)}</span></li>
                })}
              </ul>
              <Button size="sm" variant="secondary" className="mt-3" iconRight={<ArrowRight size={14} />} onClick={() => navigate('smart-control')}>Control this room</Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

function Readiness() {
  const devices = useEvora(s => s.devices.length)
  const carePlan = useEvora(s => s.carePlan)
  const inquiries = useEvora(s => s.inquiries.filter(i => i.type === 'expansion').length)
  const items = [
    { label: 'Foundation capacity', detail: `${HOME.maxArea - HOME.area} m² available of ${HOME.maxArea} m²`, ok: true },
    { label: 'Utility spine pre-installed', detail: 'Water, power & data stubs at module joints', ok: true },
    { label: 'Structural inspection', detail: `Scored ${INSPECTION.score}/100 on ${formatDate(INSPECTION.last)}`, ok: INSPECTION.score >= 80 },
    { label: 'Smart hub capacity', detail: `${devices} of 32 device slots used`, ok: devices < 32 },
    { label: 'EVORA CARE active', detail: carePlan === 'basic' ? 'Basic plan: upgrade for priority install slots' : 'Priority installation scheduling', ok: carePlan !== 'basic', warn: carePlan === 'basic' },
    { label: 'Building permit (PBG) amendment', detail: 'Prepared by EVORA once a design is confirmed', ok: false },
    { label: 'Expansion inquiry submitted', detail: inquiries ? `${inquiries} inquiry in progress` : 'Choose modules on EVORA EXPAND', ok: inquiries > 0, action: inquiries ? undefined : () => navigate('expand') },
  ]
  const score = Math.round((items.filter(i => i.ok).length / items.length) * 100)
  return (
    <Card className="lg:col-span-7">
      <CardHeader title="Expansion readiness" subtitle="How prepared your home is for Stage 2" icon={<Blocks size={18} />}
        action={<span className="text-[22px] font-bold tabular-nums text-forest">{score}%</span>} />
      <div className="p-5 sm:p-6">
        <Bar value={score} max={100} tone="green" />
        <ul className="mt-4 divide-y divide-cream-200">
          {items.map(i => (
            <li key={i.label} className="flex items-center gap-3 py-2.5">
              {i.ok ? <CheckCircle2 size={18} className="shrink-0 text-forest-500" /> : i.warn ? <AlertTriangle size={17} className="shrink-0 text-gold-600" /> : <Circle size={18} className="shrink-0 text-cream-300" />}
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-charcoal">{i.label}</p>
                <p className="text-[12.5px] text-charcoal-500">{i.detail}</p>
              </div>
              {i.action && <Button size="sm" variant="ghost" iconRight={<ArrowRight size={13} />} onClick={i.action}>Start</Button>}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

function Warranties() {
  return (
    <Card className="lg:col-span-5">
      <CardHeader title="Warranty records" subtitle="Certificates issued at handover" icon={<ShieldCheck size={18} />}
        action={<Button size="sm" variant="ghost" onClick={() => navigate('care')}>Details</Button>} />
      <ul className="space-y-2 p-5 sm:p-6">
        {WARRANTIES.map(w => {
          const end = new Date(w.start + 'T00:00:00'); end.setFullYear(end.getFullYear() + w.years)
          const active = end.getTime() > Date.now()
          return (
            <li key={w.id} className="flex items-center gap-3 rounded-xl bg-cream-50 p-3">
              <ShieldCheck size={17} className={active ? 'text-forest-500' : 'text-charcoal-400'} />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-charcoal">{w.item}</p>
                <p className="text-[12px] text-charcoal-500">Cert. EV-W-{w.id.slice(1).padStart(4, '0')} · {w.years} yr · expires {formatDate(end.getTime())}</p>
              </div>
              <Badge tone={active ? 'green' : 'neutral'}>{active ? 'Active' : 'Expired'}</Badge>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Inventory() {
  const devices = useEvora(s => s.devices)
  const unit = useEvora(s => s.settings.tempUnit)
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all')
  const list = devices.filter(d => filter === 'all' || (filter === 'online' ? d.online : !d.online))
  return (
    <Card>
      <CardHeader title="Device inventory" subtitle={`${devices.length} devices · ${devices.filter(d => d.online).length} online`} icon={<Cpu size={18} />}
        action={<Segmented size="sm" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'online', label: 'Online' }, { value: 'offline', label: 'Offline' }]} />} />
      <div className="overflow-x-auto p-5 sm:p-6">
        <table className="w-full min-w-[640px] text-[13.5px]">
          <thead className="text-left text-[12.5px] text-charcoal-500">
            <tr className="border-b border-cream-300"><th className="pb-2 font-semibold">Device</th><th className="pb-2 font-semibold">Type</th><th className="pb-2 font-semibold">Room</th><th className="pb-2 font-semibold">State</th><th className="pb-2 font-semibold">Battery</th><th className="pb-2 font-semibold">Connection</th></tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {list.map(d => {
              const Icon = DEVICE_ICON[d.type]
              return (
                <tr key={d.id}>
                  <td className="py-2.5"><span className="flex items-center gap-2 font-semibold text-charcoal"><Icon size={15} className="text-burgundy" />{d.name}{d.addedByUser && <Badge tone="neutral">Added</Badge>}</span></td>
                  <td className="py-2.5 text-charcoal-600">{DEVICE_LABEL[d.type]}</td>
                  <td className="py-2.5 text-charcoal-600">{ROOMS.find(r => r.id === d.room)?.name}</td>
                  <td className="py-2.5 text-charcoal-600">{deviceState(d, unit)}</td>
                  <td className="py-2.5 text-charcoal-600">{d.battery != null ? <span className="inline-flex items-center gap-1"><Battery size={14} className={d.battery < 25 ? 'text-[#C0392B]' : 'text-forest-500'} />{d.battery}%</span> : <span className="text-charcoal-400">Mains</span>}</td>
                  <td className="py-2.5">{d.online ? <span className="inline-flex items-center gap-1 text-forest-500"><Wifi size={14} />Online</span> : <span className="inline-flex items-center gap-1 text-charcoal-400"><WifiOff size={14} />Offline</span>}</td>
                </tr>
              )
            })}
            {list.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-charcoal-400">No devices match this filter.</td></tr>}
          </tbody>
        </table>
        <div className="mt-4 flex justify-end"><Button size="sm" variant="secondary" iconRight={<ArrowRight size={14} />} onClick={() => navigate('smart-control')}>Manage devices</Button></div>
      </div>
    </Card>
  )
}
