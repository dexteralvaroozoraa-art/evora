import { useState } from 'react'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts'
import {
  Wifi, ShieldCheck, ShieldAlert, Thermometer, Droplets, Zap, Gauge, Cpu, ArrowRight, Lightbulb, MapPin, BedDouble, Bath, Ruler,
  Activity as ActivityIcon, Bell, Workflow, Wrench, Users, Blocks, Info, CheckCircle2, CalendarClock, AlertTriangle, Play, Square,
} from 'lucide-react'
import { useEvora, useLivePower, useSecurity } from '../store/useEvora'
import { Card, CardHeader, Button, Badge, SimTag, Segmented, Img, Bar as ProgressBar } from '../components/ui/primitives'
import { DeviceTile, isSensor } from '../components/devices'
import { ChartTip, CHART } from '../components/charts'
import { routineIcon } from '../components/ui/icons'
import { Avatar } from '../components/layout/Header'
import { HOURLY, WEEK, DAILY_KWH, DAILY_WATER, TARIFF_KWH, TARIFF_M3, LAST_WEEK_TOTAL, WEEK_TOTAL } from '../data/energy'
import { HOME } from '../data/seed'
import { navigate } from '../lib/router'
import { useT, greetingKey } from '../lib/i18n'
import { cx, formatIDR, formatTemp, formatNumber, timeAgo } from '../lib/format'
import type { SecurityArm } from '../lib/types'
import { toast } from '../store/useToast'

export default function Overview() {
  const t = useT()
  const profile = useEvora(s => s.profile)
  const devices = useEvora(s => s.devices)
  const indoor = useEvora(s => s.indoorTemp)
  const humidity = useEvora(s => s.humidity)
  const unit = useEvora(s => s.settings.tempUnit)
  const allLights = useEvora(s => s.allLights)
  const sec = useSecurity()
  const power = useLivePower()
  const online = devices.filter(d => d.online).length
  const ac = devices.find(d => d.type === 'ac')
  const quick = devices.filter(d => !isSensor(d) && d.type !== 'camera')
  const lightsOn = devices.filter(d => d.type === 'light' && d.on && d.online).length
  const firstName = profile.name.split(' ')[0]

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* ── Hero ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Card className="relative overflow-hidden lg:col-span-8">
          <Img src={HOME.image} alt="Alex's EVORA BASE modular home" className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-charcoal/65 to-charcoal/15" />
          <div className="relative flex min-h-[300px] flex-col justify-between p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={profile.name} size={44} />
                <div>
                  <p className="text-[13px] font-medium text-white/70">{t(greetingKey())},</p>
                  <p className="text-[15px] font-semibold text-white">{profile.name} <span className="font-normal text-white/85">· Homeowner since {profile.memberSince}</span></p>
                </div>
              </div>
              <span className="hidden items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur sm:inline-flex">
                <span className="h-2 w-2 rounded-full bg-[#7FD39B]" /> Home {t('online').toLowerCase()}
              </span>
            </div>
            <div className="mt-8">
              <p className="text-[13px] font-semibold text-gold">{HOME.type} · Stage {HOME.stage} Starter Home</p>
              <h1 className="mt-1 text-[34px] font-bold leading-[1.05] tracking-tight text-white sm:text-[44px]">Welcome home, {firstName}.</h1>
              <p className="mt-2 max-w-md text-[15px] text-white/75">{HOME.name} is {sec.level === 'secured' ? 'secure and running smoothly' : sec.detail.toLowerCase()}. {lightsOn} light{lightsOn === 1 ? '' : 's'} on, {formatTemp(indoor, unit)} inside.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  { icon: <MapPin size={14} />, text: HOME.location },
                  { icon: <Ruler size={14} />, text: `${HOME.area} m²` },
                  { icon: <BedDouble size={14} />, text: `${HOME.bedrooms} bedroom` },
                  { icon: <Bath size={14} />, text: `${HOME.bathrooms} bathroom` },
                ].map(c => (
                  <span key={c.text} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur">{c.icon}{c.text}</span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Status column */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1 lg:gap-5">
          <Card className="col-span-2 p-5 lg:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-charcoal-500">Indoor climate</p>
              <SimTag label="Live sim" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-charcoal-500"><Thermometer size={15} className="text-wine" /><span className="text-[12.5px]">Temperature</span></div>
                <p className="mt-1 text-[32px] font-bold leading-none tabular-nums tracking-tight text-charcoal">{formatTemp(indoor, unit, 1)}</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-charcoal-500"><Droplets size={15} className="text-forest-500" /><span className="text-[12.5px]">Humidity</span></div>
                <p className="mt-1 text-[32px] font-bold leading-none tabular-nums tracking-tight text-charcoal">{Math.round(humidity)}<span className="text-[18px] text-charcoal-500">%</span></p>
              </div>
            </div>
            <p className="mt-3 text-[12.5px] text-charcoal-500">
              AC {ac?.on ? `${ac.mode?.toUpperCase()} to ${formatTemp(ac.targetTemp ?? 24, unit)}` : 'off'} · comfort range 23–26 °C
            </p>
          </Card>
          <StatusPill
            icon={sec.level === 'secured' ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
            label="Security"
            value={sec.label}
            detail={sec.detail}
            tone={sec.level === 'secured' ? 'green' : sec.level === 'alert' ? 'red' : 'gold'}
            onClick={() => navigate('safety')}
          />
          <StatusPill icon={<Wifi size={20} />} label="Connection" value={`${online}/${devices.length} online`} detail="EVORA Hub · 5 GHz" tone={online === devices.length ? 'green' : 'gold'} onClick={() => navigate('smart-control')} />
        </div>
      </div>

      {/* ── Key figures ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        <Figure icon={<Zap size={17} />} label="Electricity today" value={formatNumber(DAILY_KWH)} unit="kWh" hint={`≈ ${formatIDR(DAILY_KWH * TARIFF_KWH)}`} tone="burgundy" />
        <Figure icon={<Droplets size={17} />} label="Water today" value={formatNumber(DAILY_WATER, 2)} unit="m³" hint={`≈ ${formatIDR(DAILY_WATER * TARIFF_M3)}`} tone="green" />
        <Figure icon={<Gauge size={17} />} label="Live power draw" value={Math.round(power).toLocaleString('en-US')} unit="W" hint="Updates as you control devices" tone="gold" live />
        <Figure icon={<Cpu size={17} />} label="Smart devices" value={`${devices.filter(d => d.online && (d.on || d.locked)).length}`} unit={`of ${devices.length} active`} hint={`${devices.filter(d => !d.online).length} offline`} tone="charcoal" />
      </div>

      {/* ── Quick controls + security ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Card className="lg:col-span-8">
          <CardHeader
            title="Quick controls"
            subtitle="Tap a tile to switch it — changes sync everywhere in the app"
            action={
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" icon={<Lightbulb size={14} />} onClick={() => { allLights(lightsOn === 0); toast(lightsOn === 0 ? 'All lights on' : 'All lights off', undefined, 'success') }}>
                  {lightsOn === 0 ? 'All on' : 'All off'}
                </Button>
                <Button size="sm" variant="ghost" className="hidden sm:inline-flex" onClick={() => navigate('smart-control')}>All controls <ArrowRight size={14} /></Button>
              </div>
            }
          />
          <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 sm:p-6 xl:grid-cols-4">
            {quick.map(d => <DeviceTile key={d.id} device={d} />)}
          </div>
        </Card>
        <SecurityCard />
      </div>

      {/* ── Energy chart + notifications ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <EnergyCard />
        <RemindersCard />
      </div>

      {/* ── Activity + routines + ecosystem ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <ActivityCard />
        <RoutinesCard />
        <EcosystemCard />
      </div>
    </div>
  )
}

function StatusPill({ icon, label, value, detail, tone, onClick }: { icon: React.ReactNode; label: string; value: string; detail: string; tone: 'green' | 'red' | 'gold'; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group flex w-full items-center gap-3 rounded-2xl border border-cream-300/70 bg-white p-4 text-left shadow-card transition hover:shadow-lift sm:p-5">
      <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl', tone === 'green' ? 'bg-forest-50 text-forest' : tone === 'red' ? 'bg-[#FDECEA] text-[#B3261E]' : 'bg-gold-50 text-gold-700')}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] text-charcoal-500">{label}</span>
        <span className="block truncate text-[16px] font-bold text-charcoal">{value}</span>
        <span className="hidden truncate text-[12px] text-charcoal-500 sm:block">{detail}</span>
      </span>
      <ArrowRight size={16} className="hidden shrink-0 text-charcoal-400 transition group-hover:translate-x-0.5 group-hover:text-burgundy sm:block" />
    </button>
  )
}

function Figure({ icon, label, value, unit, hint, tone, live }: { icon: React.ReactNode; label: string; value: string; unit: string; hint: string; tone: 'burgundy' | 'green' | 'gold' | 'charcoal'; live?: boolean }) {
  const toneCls = { burgundy: 'bg-burgundy-50 text-burgundy', green: 'bg-forest-50 text-forest', gold: 'bg-gold-50 text-gold-700', charcoal: 'bg-cream-100 text-charcoal' }[tone]
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className={cx('grid h-9 w-9 place-items-center rounded-xl', toneCls)}>{icon}</span>
        {live ? <Badge tone="green" dot>Live</Badge> : <SimTag label="Sample" />}
      </div>
      <p className="mt-3 text-[13px] font-medium text-charcoal-500">{label}</p>
      <p className="mt-1 flex items-baseline gap-1">
        <span className="text-[26px] font-bold leading-none tracking-tight tabular-nums text-charcoal">{value}</span>
        <span className="text-[13px] font-semibold text-charcoal-500">{unit}</span>
      </p>
      <p className="mt-1.5 truncate text-[12.5px] text-charcoal-500">{hint}</p>
    </Card>
  )
}

function SecurityCard() {
  const sec = useSecurity()
  const arm = useEvora(s => s.securityArm)
  const setArm = useEvora(s => s.setSecurityArm)
  const devices = useEvora(s => s.devices)
  const sensors = devices.filter(d => isSensor(d) || d.type === 'camera' || d.type === 'lock')
  return (
    <Card className="flex flex-col lg:col-span-4">
      <CardHeader title="Home security" subtitle="EVORA ALERT" icon={<ShieldCheck size={18} />} action={<Button size="sm" variant="ghost" onClick={() => navigate('safety')}>Open <ArrowRight size={14} /></Button>} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className={cx('flex items-center gap-3 rounded-2xl p-4', sec.level === 'secured' ? 'bg-forest text-white' : sec.level === 'alert' ? 'bg-[#B3261E] text-white' : 'bg-gold-50 text-gold-700')}>
          {sec.level === 'secured' ? <ShieldCheck size={28} /> : <ShieldAlert size={28} />}
          <div>
            <p className="text-[18px] font-bold leading-tight">{sec.label}</p>
            <p className={cx('text-[12.5px]', sec.level === 'attention' || sec.level === 'disarmed' ? 'text-gold-700' : 'text-white/80')}>{sec.detail}</p>
          </div>
        </div>
        <p className="mb-2 mt-4 text-[13px] font-semibold text-charcoal-600">Monitoring mode</p>
        <Segmented<SecurityArm> value={arm} onChange={a => { setArm(a); toast(a === 'disarmed' ? 'Security disarmed' : `Security armed · ${a === 'away' ? 'Away' : 'Home'}`, undefined, a === 'disarmed' ? 'warning' : 'success') }} full
          options={[{ value: 'disarmed', label: 'Off' }, { value: 'home', label: 'Home' }, { value: 'away', label: 'Away' }]} />
        <ul className="mt-4 space-y-2">
          {sensors.map(d => {
            const alert = d.status === 'triggered' || (d.status === 'open' && d.on)
            return (
              <li key={d.id} className="flex items-center justify-between text-[13px]">
                <span className="text-charcoal-600">{d.name}</span>
                <span className={cx('inline-flex items-center gap-1.5 font-semibold', !d.online ? 'text-charcoal-400' : alert || (d.type === 'lock' && !d.locked) ? 'text-[#B3261E]' : 'text-forest-500')}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {!d.online ? 'Offline' : d.type === 'lock' ? (d.locked ? 'Locked' : 'Unlocked') : alert ? 'Alert' : d.on ? 'Armed' : 'Disarmed'}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </Card>
  )
}

function EnergyCard() {
  const [view, setView] = useState<'today' | 'week'>('today')
  const change = ((WEEK_TOTAL - LAST_WEEK_TOTAL) / LAST_WEEK_TOTAL) * 100
  return (
    <Card className="flex flex-col lg:col-span-8">
      <CardHeader
        title={<span className="flex items-center gap-2">Energy consumption <SimTag label="Sample data" /></span>}
        subtitle={view === 'today' ? `Hourly electricity · ${DAILY_KWH} kWh today` : `${WEEK_TOTAL} kWh this week · ${change.toFixed(0)}% vs last week`}
        action={<Segmented size="sm" value={view} onChange={setView} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'Week' }]} />}
      />
      <div className="h-[260px] flex-1 px-2 pb-4 pt-4 sm:px-4 lg:h-auto lg:min-h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          {view === 'today' ? (
            <AreaChart data={HOURLY} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="ovElec" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART.elec} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={CHART.elec} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="hour" tickLine={false} axisLine={false} interval={3} />
              <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={v => `${v}`} unit="" />
              <Tooltip content={<ChartTip fmt={v => `${v.toFixed(2)} kWh`} />} />
              <Area type="monotone" dataKey="kwh" name="Electricity" stroke={CHART.elec} strokeWidth={2} fill="url(#ovElec)" activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          ) : (
            <BarChart data={WEEK} margin={{ top: 8, right: 12, left: -12, bottom: 0 }} barGap={2}>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={44} />
              <Tooltip content={<ChartTip fmt={v => `${v} kWh`} />} />
              <Bar dataKey="lastWeek" name="Last week" fill={CHART.prev} radius={[4, 4, 0, 0]} maxBarSize={18} />
              <Bar dataKey="kwh" name="This week" fill={CHART.elec} radius={[4, 4, 0, 0]} maxBarSize={18} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-300/70 px-5 py-3.5 sm:px-6">
        <p className="text-[13px] text-charcoal-500">Estimated cost this week: <b className="text-charcoal">{formatIDR(WEEK_TOTAL * TARIFF_KWH)}</b></p>
        <Button size="sm" variant="ghost" onClick={() => navigate('energy')}>Energy & Utilities <ArrowRight size={14} /></Button>
      </div>
    </Card>
  )
}

function RemindersCard() {
  const notices = useEvora(s => s.notices)
  const markRead = useEvora(s => s.markRead)
  const icon = (k: string) =>
    k === 'success' ? <CheckCircle2 size={16} /> : k === 'alert' ? <ShieldAlert size={16} /> : k === 'warning' ? <AlertTriangle size={16} /> : k === 'reminder' ? <CalendarClock size={16} /> : <Info size={16} />
  return (
    <Card className="flex flex-col lg:col-span-4">
      <CardHeader title="Notifications & reminders" icon={<Bell size={18} />} action={<Button size="sm" variant="ghost" disabled={!notices.some(n => !n.read)} onClick={() => markRead()}>Mark read</Button>} />
      <ul className="flex-1 space-y-2 p-5 sm:p-6">
        {notices.slice(0, 4).map(n => (
          <li key={n.id}>
            <button onClick={() => { markRead(n.id); if (n.route) navigate(n.route) }} className={cx('flex w-full gap-3 rounded-xl p-2.5 text-left transition hover:bg-cream-50', !n.read && 'bg-burgundy-50/50')}>
              <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg', n.kind === 'success' ? 'bg-forest-50 text-forest-500' : n.kind === 'alert' ? 'bg-[#FDECEA] text-[#B3261E]' : n.kind === 'reminder' ? 'bg-gold-50 text-gold-700' : 'bg-cream-100 text-charcoal-500')}>{icon(n.kind)}</span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold text-charcoal">{n.title}</span>
                <span className="line-clamp-2 block text-[12.5px] text-charcoal-500">{n.body}</span>
                <span className="text-[12px] text-charcoal-400">{timeAgo(n.time)}</span>
              </span>
            </button>
          </li>
        ))}
        {!notices.length && <li className="py-8 text-center text-[13px] text-charcoal-500">You're all caught up.</li>}
      </ul>
    </Card>
  )
}

function ActivityCard() {
  const activity = useEvora(s => s.activity)
  const color: Record<string, string> = { device: 'bg-gold', routine: 'bg-burgundy', security: 'bg-forest-500', energy: 'bg-[#C08A2E]', service: 'bg-wine', system: 'bg-charcoal-400', community: 'bg-forest' }
  return (
    <Card className="lg:col-span-5">
      <CardHeader title="Recent home activity" icon={<ActivityIcon size={18} />} />
      <ol className="relative p-5 sm:p-6">
        {activity.slice(0, 7).map((a, i) => (
          <li key={a.id} className="relative flex gap-3 pb-4 last:pb-0">
            {i < Math.min(6, activity.length - 1) && <span className="absolute left-[5px] top-4 h-full w-px bg-cream-300" />}
            <span className={cx('relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full ring-4 ring-white', color[a.kind] ?? 'bg-charcoal-400')} />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] text-charcoal">{a.text}</p>
              <p className="text-[12px] text-charcoal-400">{timeAgo(a.time)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}

function RoutinesCard() {
  const routines = useEvora(s => s.routines)
  const active = useEvora(s => s.activeRoutineId)
  const activate = useEvora(s => s.activateRoutine)
  const deactivate = useEvora(s => s.deactivateRoutine)
  return (
    <Card className="lg:col-span-4">
      <CardHeader title="Routines" subtitle="One tap sets the whole home" icon={<Workflow size={18} />} action={<Button size="sm" variant="ghost" onClick={() => navigate('automation')}>Manage</Button>} />
      <div className="grid grid-cols-2 gap-2.5 p-5 sm:p-6">
        {routines.slice(0, 4).map(r => {
          const I = routineIcon(r.icon)
          const on = active === r.id
          return (
            <button key={r.id} onClick={() => { if (on) { deactivate(); toast(`${r.name} deactivated`, 'Previous settings restored') } else { activate(r.id); toast(`${r.name} activated`, `${r.actions.length} actions applied`, 'success') } }}
              className={cx('flex flex-col items-start gap-3 rounded-2xl border p-3.5 text-left transition', on ? 'border-burgundy bg-burgundy text-white shadow-lift' : 'border-cream-300 bg-cream-50 hover:bg-white')}>
              <span className="flex w-full items-center justify-between">
                <span className={cx('grid h-9 w-9 place-items-center rounded-xl', on ? 'bg-white/15 text-gold' : 'bg-white text-burgundy')}><I size={18} /></span>
                {on ? <Square size={13} className="text-white/70" /> : <Play size={13} className="text-charcoal-400" />}
              </span>
              <span>
                <span className="block text-[13.5px] font-semibold">{r.name}</span>
                <span className={cx('block text-[12px]', on ? 'text-white/70' : 'text-charcoal-500')}>{on ? 'Active · tap to stop' : r.trigger}</span>
              </span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}

function EcosystemCard() {
  const openService = useEvora(s => s.service.filter(x => x.status !== 'Completed').length)
  return (
    <Card className="overflow-hidden lg:col-span-3">
      <div className="bg-forest p-5 text-white sm:p-6">
        <p className="text-[12px] font-semibold text-[#E8C77F]">EVORA EXPAND</p>
        <p className="mt-1 text-[17px] font-bold leading-snug">Your home is ready to grow</p>
        <p className="mt-1 text-[12.5px] text-white/75">{HOME.area} of {HOME.maxArea} m² used on your current foundation.</p>
        <ProgressBar value={HOME.area} max={HOME.maxArea} tone="gold" className="mt-3 bg-white/15" />
        <Button size="sm" variant="secondary" className="mt-4 border-0" onClick={() => navigate('expand')} icon={<Blocks size={14} />}>Explore modules</Button>
      </div>
      <div className="space-y-1 p-3">
        <button onClick={() => navigate('care')} className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-cream-50">
          <Wrench size={16} className="text-burgundy" /><span className="flex-1 text-[13px] font-semibold text-charcoal">EVORA CARE</span>
          <span className="text-[12px] text-charcoal-500">{openService} open</span>
        </button>
        <button onClick={() => navigate('community')} className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-cream-50">
          <Users size={16} className="text-burgundy" /><span className="flex-1 text-[13px] font-semibold text-charcoal">Community</span>
          <span className="text-[12px] text-charcoal-500">3 events</span>
        </button>
      </div>
    </Card>
  )
}
