import { useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area } from 'recharts'
import { Zap, Droplets, Wallet, TrendingDown, TrendingUp, Gauge, Leaf, Check, Lightbulb, Table2, BarChart3 } from 'lucide-react'
import { useEvora, useLivePower, powerDraw } from '../store/useEvora'
import { Card, CardHeader, Button, PageHeader, SimTag, Segmented, Badge, Bar as Meter } from '../components/ui/primitives'
import { ChartTip, CHART, Legend } from '../components/charts'
import { DEVICE_ICON } from '../components/ui/icons'
import {
  HOURLY, WEEK, MONTHS, BREAKDOWN, DAILY_KWH, DAILY_WATER, TARIFF_KWH, TARIFF_M3, WEEK_TOTAL, LAST_WEEK_TOTAL, WEEK_WATER,
  MONTH_KWH, MONTH_WATER, NEIGHBOUR_AVG_KWH, EFFICIENCY_SCORE, SAVING_TIPS,
} from '../data/energy'
import { roomName } from '../data/seed'
import { cx, formatIDR, formatIDRCompact, formatNumber, formatTemp } from '../lib/format'
import { toast } from '../store/useToast'

export default function Energy() {
  const weekChange = ((WEEK_TOTAL - LAST_WEEK_TOTAL) / LAST_WEEK_TOTAL) * 100
  const monthBill = MONTH_KWH * TARIFF_KWH + MONTH_WATER * TARIFF_M3
  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        eyebrow={<>EVORA LIVING <SimTag label="Sample data" /></>}
        title="Energy & Utilities"
        description={<>You're using <b className="text-charcoal">{Math.abs(weekChange).toFixed(0)}% less electricity</b> than last week and {Math.round((1 - DAILY_KWH / NEIGHBOUR_AVG_KWH) * 100)}% less than similar homes nearby. Figures are illustrative demo data, costs use indicative tariffs.</>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        <Kpi icon={<Zap size={17} />} label="Electricity today" value={formatNumber(DAILY_KWH)} unit="kWh" sub={formatIDR(DAILY_KWH * TARIFF_KWH)} tone="burgundy" />
        <Kpi icon={<BarChart3 size={17} />} label="This week" value={formatNumber(WEEK_TOTAL)} unit="kWh" sub={<span className="inline-flex items-center gap-1 text-forest-500">{weekChange < 0 ? <TrendingDown size={13} /> : <TrendingUp size={13} />}{weekChange.toFixed(1)}% vs last week</span>} tone="burgundy" />
        <Kpi icon={<Droplets size={17} />} label="Water today" value={formatNumber(DAILY_WATER, 2)} unit="m³" sub={`${formatNumber(WEEK_WATER, 2)} m³ this week`} tone="green" />
        <Kpi icon={<Wallet size={17} />} label="Est. utilities this month" value={formatIDRCompact(monthBill).replace('Rp ', '')} unit="IDR" sub={`${MONTH_KWH} kWh · ${MONTH_WATER} m³`} tone="gold" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <ElectricityHistory />
        <LiveLoad />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <Breakdown />
        <Efficiency />
        <WaterCard />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <CostTable />
        <Tips />
      </div>
    </div>
  )
}

function Kpi({ icon, label, value, unit, sub, tone }: { icon: React.ReactNode; label: string; value: string; unit: string; sub: React.ReactNode; tone: 'burgundy' | 'green' | 'gold' }) {
  const t = { burgundy: 'bg-burgundy-50 text-burgundy', green: 'bg-forest-50 text-forest', gold: 'bg-gold-50 text-gold-700' }[tone]
  return (
    <Card className="p-4 sm:p-5">
      <span className={cx('grid h-9 w-9 place-items-center rounded-xl', t)}>{icon}</span>
      <p className="mt-3 text-[13px] font-medium text-charcoal-500">{label}</p>
      <p className="mt-1 flex items-baseline gap-1"><span className="text-[26px] font-bold leading-none tracking-tight tabular-nums text-charcoal">{value}</span><span className="text-[13px] font-semibold text-charcoal-500">{unit}</span></p>
      <p className="mt-1.5 text-[12.5px] text-charcoal-500">{sub}</p>
    </Card>
  )
}

function ElectricityHistory() {
  const [range, setRange] = useState<'day' | 'week' | 'year'>('day')
  const [table, setTable] = useState(false)
  const kwh = (v: number) => `${v.toFixed(range === 'day' ? 2 : 1)} kWh`
  return (
    <Card className="flex flex-col lg:col-span-8">
      <CardHeader
        title="Electricity consumption"
        subtitle={range === 'day' ? 'Hourly, by end use · today' : range === 'week' ? 'Daily · this week vs last week' : 'Monthly since move-in · March 2026'}
        action={
          <div className="flex items-center gap-1.5">
            <Segmented size="sm" value={range} onChange={setRange} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'year', label: 'Month' }]} />
            <button onClick={() => setTable(t => !t)} aria-pressed={table} aria-label="Toggle table view" title="Table view" className={cx('grid h-9 w-9 place-items-center rounded-lg transition', table ? 'bg-burgundy text-white' : 'text-charcoal-500 hover:bg-cream-100')}><Table2 size={15} /></button>
          </div>
        }
      />
      <div className="px-5 pt-3 sm:px-6">
        {range === 'day' && <Legend items={BREAKDOWN.map(b => ({ label: b.name, color: b.color }))} />}
        {range === 'week' && <Legend items={[{ label: 'This week', color: CHART.elec }, { label: 'Last week', color: CHART.prev }]} />}
      </div>
      {table ? (
        <div className="max-h-[420px] flex-1 overflow-auto px-5 pb-5 pt-3 sm:px-6">
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-white text-left text-charcoal-500">
              <tr><th className="py-2 font-semibold">{range === 'day' ? 'Hour' : range === 'week' ? 'Day' : 'Month'}</th><th className="py-2 text-right font-semibold">kWh</th><th className="py-2 text-right font-semibold">Cost</th></tr>
            </thead>
            <tbody className="divide-y divide-cream-200 tabular-nums">
              {(range === 'day' ? HOURLY.map(h => [h.hour, h.kwh]) : range === 'week' ? WEEK.map(w => [w.day, w.kwh]) : MONTHS.map(m => [m.month + (m.projected ? ' (proj.)' : ''), m.kwh])).map(([l, v]) => (
                <tr key={l as string}><td className="py-1.5 text-charcoal">{l}</td><td className="py-1.5 text-right">{(v as number).toFixed(2)}</td><td className="py-1.5 text-right whitespace-nowrap">{formatIDR((v as number) * TARIFF_KWH)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="h-[300px] flex-1 px-2 pb-4 pt-3 sm:px-4 lg:h-auto lg:min-h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            {range === 'day' ? (
              <BarChart data={HOURLY} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="hour" tickLine={false} axisLine={false} interval={3} />
                <YAxis tickLine={false} axisLine={false} width={44} />
                <Tooltip content={<ChartTip fmt={kwh} />} />
                <Bar dataKey="appliances" name="Appliances & standby" stackId="a" fill={BREAKDOWN[2].color} stroke="#fff" strokeWidth={1} maxBarSize={22} />
                <Bar dataKey="lighting" name="Lighting" stackId="a" fill={BREAKDOWN[1].color} stroke="#fff" strokeWidth={1} maxBarSize={22} />
                <Bar dataKey="cooling" name="Cooling (AC)" stackId="a" fill={BREAKDOWN[0].color} stroke="#fff" strokeWidth={1} radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            ) : range === 'week' ? (
              <BarChart data={WEEK} margin={{ top: 8, right: 12, left: -12, bottom: 0 }} barGap={2}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={44} />
                <Tooltip content={<ChartTip fmt={kwh} />} />
                <Bar dataKey="lastWeek" name="Last week" fill={CHART.prev} radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="kwh" name="This week" fill={CHART.elec} radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            ) : (
              <AreaChart data={MONTHS} margin={{ top: 8, right: 12, left: -6, bottom: 0 }}>
                <defs><linearGradient id="enMonth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={CHART.elec} stopOpacity={0.25} /><stop offset="100%" stopColor={CHART.elec} stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={44} domain={[150, 300]} />
                <Tooltip content={<ChartTip fmt={kwh} />} />
                <Area dataKey="kwh" name="Electricity" stroke={CHART.elec} strokeWidth={2} fill="url(#enMonth)" dot={{ r: 3, fill: CHART.elec, strokeWidth: 0 }} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}

function LiveLoad() {
  const devices = useEvora(s => s.devices)
  const total = useLivePower()
  const rows = devices.map(d => ({ d, w: powerDraw(d) })).sort((a, b) => b.w - a.w)
  const max = Math.max(...rows.map(r => r.w), 1)
  return (
    <Card className="flex flex-col lg:col-span-4">
      <CardHeader title="Live power draw" subtitle="Simulated from current device states" icon={<Gauge size={18} />} action={<Badge tone="green" dot>Live</Badge>} />
      <div className="px-5 pt-4 sm:px-6">
        <p className="flex items-baseline gap-1.5"><span className="text-[40px] font-bold leading-none tracking-tight tabular-nums text-charcoal">{Math.round(total).toLocaleString('en-US')}</span><span className="text-[15px] font-semibold text-charcoal-500">W</span></p>
        <p className="mt-1 text-[12.5px] text-charcoal-500">≈ {formatIDR((total / 1000) * TARIFF_KWH)} per hour at this load</p>
      </div>
      <ul className="flex-1 space-y-3 p-5 sm:p-6">
        {rows.slice(0, 8).map(({ d, w }) => {
          const I = DEVICE_ICON[d.type]
          return (
            <li key={d.id}>
              <div className="mb-1 flex items-center justify-between gap-2 text-[13px]">
                <span className="flex min-w-0 items-center gap-2 text-charcoal-600"><I size={14} className="shrink-0 text-burgundy" /><span className="truncate">{d.name}</span><span className="hidden text-charcoal-400 sm:inline">· {roomName(d.room)}</span></span>
                <span className="shrink-0 font-semibold tabular-nums text-charcoal">{w < 10 ? w.toFixed(1) : Math.round(w)} W</span>
              </div>
              <Meter value={w} max={max} tone={w > 100 ? 'burgundy' : 'gold'} className="h-1.5" />
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Breakdown() {
  const total = BREAKDOWN.reduce((a, b) => a + b.kwh, 0)
  return (
    <Card className="lg:col-span-4">
      <CardHeader title="Where your energy goes" subtitle={`Today · ${DAILY_KWH} kWh`} />
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full">
          {BREAKDOWN.map(b => <div key={b.key} style={{ width: `${(b.kwh / total) * 100}%`, background: b.color }} title={`${b.name}: ${b.kwh} kWh`} />)}
        </div>
        <ul className="space-y-3">
          {BREAKDOWN.map(b => (
            <li key={b.key} className="flex items-center justify-between gap-3 text-[13.5px]">
              <span className="flex items-center gap-2 text-charcoal-600"><span className="h-3 w-3 rounded-sm" style={{ background: b.color }} />{b.name}</span>
              <span className="tabular-nums"><b className="text-charcoal">{b.kwh.toFixed(1)} kWh</b> <span className="text-charcoal-400">· {Math.round((b.kwh / total) * 100)}%</span></span>
            </li>
          ))}
        </ul>
        <p className="rounded-xl bg-cream-100 p-3 text-[12.5px] text-charcoal-600">Cooling is the largest share, as is typical in Jakarta. A 1 °C higher AC set-point is the single biggest saving.</p>
      </div>
    </Card>
  )
}

function Efficiency() {
  const r = 52, c = 2 * Math.PI * r
  return (
    <Card className="lg:col-span-4">
      <CardHeader title="Energy efficiency" subtitle="EVORA efficiency index (sample)" icon={<Leaf size={18} />} />
      <div className="flex items-center gap-5 p-5 sm:p-6">
        <div className="relative h-[124px] w-[124px] shrink-0">
          <svg viewBox="0 0 124 124" className="h-full w-full -rotate-90">
            <circle cx="62" cy="62" r={r} fill="none" stroke="#EFE6D8" strokeWidth="11" />
            <circle cx="62" cy="62" r={r} fill="none" stroke="#2F8059" strokeWidth="11" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - EFFICIENCY_SCORE / 100)} />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div><p className="text-[30px] font-bold leading-none text-charcoal">{EFFICIENCY_SCORE}</p><p className="text-[12px] font-semibold text-forest-500">Grade A</p></div>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <Compare label="Your home" value={DAILY_KWH} max={11} tone="green" />
          <Compare label="Similar homes nearby" value={NEIGHBOUR_AVG_KWH} max={11} tone="gold" />
          <Compare label="Jakarta 36 m² typical" value={10.8} max={11} tone="burgundy" />
          <p className="text-[12px] text-charcoal-400">kWh per day · illustrative benchmarks</p>
        </div>
      </div>
    </Card>
  )
}

function Compare({ label, value, max, tone }: { label: string; value: number; max: number; tone: 'green' | 'gold' | 'burgundy' }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[12.5px]"><span className="text-charcoal-600">{label}</span><b className="tabular-nums text-charcoal">{value.toFixed(1)}</b></div>
      <Meter value={value} max={max} tone={tone} className="h-1.5" />
    </div>
  )
}

function WaterCard() {
  return (
    <Card className="lg:col-span-4">
      <CardHeader title="Water consumption" subtitle={`${WEEK_WATER} m³ this week · ${formatIDR(WEEK_WATER * TARIFF_M3)}`} icon={<Droplets size={18} />} />
      <div className="h-[200px] px-2 pb-3 pt-3 sm:px-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={WEEK} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={CHART.grid} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={44} domain={[0, 0.5]} />
            <Tooltip content={<ChartTip fmt={v => `${v.toFixed(2)} m³ · ${formatIDR(v * TARIFF_M3)}`} />} />
            <Bar dataKey="water" name="Water" fill={CHART.water} radius={[4, 4, 0, 0]} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="px-5 pb-5 text-[12.5px] text-charcoal-500 sm:px-6">Average {formatNumber(WEEK_WATER / 7 * 1000, 0)} litres/day · Jakarta household benchmark ≈ 450 L/day</p>
    </Card>
  )
}

function CostTable() {
  const rows = [...MONTHS].reverse()
  return (
    <Card className="lg:col-span-7">
      <CardHeader title="Estimated utility costs" subtitle={`Indicative tariffs: ${formatIDR(TARIFF_KWH)}/kWh (PLN R-1 1,300 VA) · ${formatIDR(TARIFF_M3)}/m³ water`} icon={<Wallet size={18} />} />
      <div className="overflow-x-auto p-5 sm:p-6">
        <table className="w-full min-w-[460px] text-[13.5px]">
          <thead className="text-left text-[12.5px] text-charcoal-500">
            <tr className="border-b border-cream-300"><th className="pb-2 font-semibold">Month</th><th className="pb-2 text-right font-semibold">Electricity</th><th className="pb-2 text-right font-semibold">Water</th><th className="pb-2 text-right font-semibold">Total</th></tr>
          </thead>
          <tbody className="divide-y divide-cream-200 tabular-nums">
            {rows.map(m => (
              <tr key={m.month}>
                <td className="py-2.5 font-semibold text-charcoal">{m.month} 2026 {m.projected && <Badge tone="gold" className="ml-1">Projected</Badge>}</td>
                <td className="whitespace-nowrap py-2.5 text-right"><span className="text-charcoal">{formatIDR(m.elecCost)}</span><span className="block text-[12px] text-charcoal-400">{m.kwh} kWh</span></td>
                <td className="whitespace-nowrap py-2.5 text-right"><span className="text-charcoal">{formatIDR(m.waterCost)}</span><span className="block text-[12px] text-charcoal-400">{m.water} m³</span></td>
                <td className="whitespace-nowrap py-2.5 text-right font-bold text-charcoal">{formatIDR(m.elecCost + m.waterCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Tips() {
  const [applied, setApplied] = useState<string[]>([])
  const devices = useEvora(s => s.devices)
  const setAcTemp = useEvora(s => s.setAcTemp)
  const activate = useEvora(s => s.activateRoutine)
  const update = useEvora(s => s.updateDevice)
  const unit = useEvora(s => s.settings.tempUnit)

  const apply = (id: string, action: string) => {
    const ac = devices.find(d => d.type === 'ac')
    if (action === 'ac-temp' && ac) { setAcTemp(ac.id, Math.min(30, (ac.targetTemp ?? 24) + 1)); toast('AC set-point raised by 1 °C', `Target now ${formatTemp(Math.min(30, (ac.targetTemp ?? 24) + 1), unit, 1)}`, 'success') }
    if (action === 'eco-routine') { activate('r-eco'); toast('Energy Saving routine activated', undefined, 'success') }
    if (action === 'plug-off') { const p = devices.find(d => d.type === 'plug'); if (p) update(p.id, { on: false }, `${p.name} switched off to cut standby`); toast('Desk plug switched off', undefined, 'success') }
    if (action === 'light-off') { const l = devices.find(d => d.id === 'light-living') ?? devices.find(d => d.type === 'light'); if (l) update(l.id, { on: false }, `${l.name} off · using daylight`); toast('Living room light off', 'Using daylight instead', 'success') }
    setApplied(a => [...a, id])
  }

  return (
    <Card className="lg:col-span-5">
      <CardHeader title="Energy-saving recommendations" subtitle="Apply instantly to your simulated home" icon={<Lightbulb size={18} />} />
      <ul className="space-y-3 p-5 sm:p-6">
        {SAVING_TIPS.map(t => {
          const done = applied.includes(t.id)
          return (
            <li key={t.id} className={cx('rounded-2xl border p-4 transition', done ? 'border-forest-100 bg-forest-50' : 'border-cream-300 bg-white')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-charcoal">{t.title}</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-charcoal-500">{t.detail}</p>
                  <p className="mt-2 text-[12px] font-semibold text-forest-500">Save ≈ {t.saving} kWh/day · {formatIDR(t.saving * 30 * TARIFF_KWH)}/month</p>
                </div>
                <Button size="sm" variant={done ? 'secondary' : 'green'} disabled={done} onClick={() => apply(t.id, t.action)} icon={done ? <Check size={14} /> : undefined}>{done ? 'Applied' : 'Apply'}</Button>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
