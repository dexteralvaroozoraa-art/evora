/** Illustrative sample data for EVORA LIVING energy monitoring. Not real measurements. */

export const TARIFF_KWH = 1444.7 // Rp per kWh — PLN R-1 / 1,300 VA household tariff (indicative)
export const TARIFF_M3 = 7450 // Rp per m³ — indicative household water tariff
export const DAILY_KWH = 8.4
export const DAILY_WATER = 0.35

// Hourly profile shape for a 36 m² home in Jakarta, normalised so the day sums to 8.4 kWh.
const shape = [0.22, 0.2, 0.19, 0.18, 0.18, 0.2, 0.28, 0.35, 0.3, 0.24, 0.22, 0.26, 0.34, 0.38, 0.42, 0.4, 0.36, 0.42, 0.55, 0.62, 0.6, 0.52, 0.42, 0.3]
const coolingShare = [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.15, 0.2, 0.25, 0.35, 0.45, 0.55, 0.6, 0.62, 0.6, 0.5, 0.45, 0.45, 0.48, 0.5, 0.45, 0.3, 0.15]
const lightShare = [0.05, 0.03, 0.03, 0.03, 0.03, 0.06, 0.2, 0.15, 0.05, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.05, 0.15, 0.28, 0.3, 0.3, 0.28, 0.2, 0.12]
const total = shape.reduce((a, b) => a + b, 0)

export const HOURLY = shape.map((v, h) => {
  const kwh = (v / total) * DAILY_KWH
  const cooling = kwh * coolingShare[h]
  const lighting = kwh * lightShare[h]
  return {
    hour: `${String(h).padStart(2, '0')}:00`,
    kwh: +kwh.toFixed(3),
    cooling: +cooling.toFixed(3),
    lighting: +lighting.toFixed(3),
    appliances: +(kwh - cooling - lighting).toFixed(3),
  }
})

export const BREAKDOWN = (() => {
  const c = HOURLY.reduce((a, h) => a + h.cooling, 0)
  const l = HOURLY.reduce((a, h) => a + h.lighting, 0)
  const ap = HOURLY.reduce((a, h) => a + h.appliances, 0)
  return [
    { key: 'cooling', name: 'Cooling (AC)', kwh: +c.toFixed(2), color: '#A3283A' },
    { key: 'lighting', name: 'Lighting', kwh: +l.toFixed(2), color: '#C08A2E' },
    { key: 'appliances', name: 'Appliances & standby', kwh: +ap.toFixed(2), color: '#2F8059' },
  ]
})()

const dayLabel = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toLocaleDateString('en-GB', { weekday: 'short' })
}

const thisWeek = [7.9, 8.6, 8.1, 9.2, 8.8, 7.6, 8.4]
const lastWeek = [8.5, 9.1, 8.7, 9.6, 9.0, 8.3, 8.9]
const water = [0.33, 0.37, 0.34, 0.39, 0.36, 0.31, 0.35]

export const WEEK = thisWeek.map((kwh, i) => ({
  day: i === 6 ? 'Today' : dayLabel(i - 6),
  kwh,
  lastWeek: lastWeek[i],
  water: water[i],
  cost: Math.round(kwh * TARIFF_KWH),
}))

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthlyKwh = [0, 0, 198, 241, 262, 255, 248, 251, 266, 271, 258, 252] // moved in mid-March
const monthlyWater = [0, 0, 6.1, 10.4, 10.9, 10.6, 10.2, 10.5, 11.1, 11.3, 10.8, 10.5]
const curMonth = new Date().getMonth()

export const MONTHS = months
  .map((m, i) => ({ month: m, kwh: monthlyKwh[i], water: monthlyWater[i], idx: i }))
  .filter(r => r.kwh > 0 && r.idx <= curMonth)
  .map(r => ({
    ...r,
    elecCost: Math.round(r.kwh * TARIFF_KWH),
    waterCost: Math.round(r.water * TARIFF_M3),
    projected: r.idx === curMonth,
  }))

export const WEEK_TOTAL = +thisWeek.reduce((a, b) => a + b, 0).toFixed(1)
export const LAST_WEEK_TOTAL = +lastWeek.reduce((a, b) => a + b, 0).toFixed(1)
export const WEEK_WATER = +water.reduce((a, b) => a + b, 0).toFixed(2)
export const MONTH_KWH = monthlyKwh[curMonth] || 252
export const MONTH_WATER = monthlyWater[curMonth] || 10.5
export const NEIGHBOUR_AVG_KWH = 9.6 // similar 36 m² homes in the community (sample)
export const EFFICIENCY_SCORE = 82

export const SAVING_TIPS = [
  { id: 't1', title: 'Raise the AC set-point by 1 °C', saving: 0.6, detail: 'Each degree above 24 °C cuts cooling energy by roughly 6–8 % in a well-insulated module.', action: 'ac-temp' },
  { id: 't2', title: 'Schedule Energy Saving on weekday afternoons', saving: 0.4, detail: 'The 13:00–16:00 peak is your highest cooling window. Let the routine manage it.', action: 'eco-routine' },
  { id: 't3', title: 'Cut desk standby overnight', saving: 0.25, detail: 'The workspace smart plug draws standby power after 23:00. Switch it off with Sleep Mode.', action: 'plug-off' },
  { id: 't4', title: 'Use daylight in the living room', saving: 0.15, detail: 'Your module faces north-east: daylight is sufficient until 17:00 most days.', action: 'light-off' },
]
