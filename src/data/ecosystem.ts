import { img } from './seed'

/* ───────────── EVORA STUDIO ───────────── */

export type PlanSize = 36 | 45 | 60

export const CONFIGS: { size: PlanSize; name: string; tagline: string; stage: number; bedrooms: number; bathrooms: number; base: number; image: string; rooms: string[] }[] = [
  { size: 36, name: 'EVORA BASE', tagline: 'Starter Home', stage: 1, bedrooms: 1, bathrooms: 1, base: 245_000_000, image: img('home-hero'), rooms: ['Living & dining', 'Kitchen', '1 bedroom', '1 bathroom', 'Study nook'] },
  { size: 45, name: 'EVORA PLUS', tagline: 'Growing Home', stage: 2, bedrooms: 2, bathrooms: 1, base: 312_000_000, image: img('home-alt'), rooms: ['Living & dining', 'Kitchen', '2 bedrooms', '1 bathroom', 'Study nook'] },
  { size: 60, name: 'EVORA FAMILY', tagline: 'Future Home', stage: 3, bedrooms: 3, bathrooms: 2, base: 418_000_000, image: img('home-brick'), rooms: ['Expanded living', 'Kitchen', '3 bedrooms', '2 bathrooms', 'Home office'] },
]

export const STYLES = [
  { id: 'tropical', name: 'Tropical Modern', factor: 1, note: 'Deep eaves, timber screens, cross-ventilation', swatch: ['#244B35', '#D5C4A4', '#F5EBDD'] },
  { id: 'japandi', name: 'Japandi', factor: 1.04, note: 'Light oak, soft plaster, quiet lines', swatch: ['#D5C4A4', '#F5EBDD', '#292326'] },
  { id: 'scandi', name: 'Scandinavian', factor: 1.02, note: 'White surfaces, pale wood, bright interiors', swatch: ['#FFFFFF', '#E3D6BE', '#8A8184'] },
  { id: 'industrial', name: 'Urban Industrial', factor: 1.06, note: 'Exposed steel frame, concrete, black trims', swatch: ['#292326', '#8A8184', '#D6A84B'] },
]

export const LIFESTYLES = [
  { id: 'wfh', label: 'Work from home', cost: 12_000_000 },
  { id: 'host', label: 'Love hosting', cost: 9_000_000 },
  { id: 'garden', label: 'Garden & greenery', cost: 7_500_000 },
  { id: 'pets', label: 'Pet-friendly', cost: 5_000_000 },
  { id: 'solar', label: 'Rooftop solar', cost: 28_000_000 },
  { id: 'aging', label: 'Accessible living', cost: 11_000_000 },
]

export function estimatePlan(size: PlanSize, styleId: string, lifestyle: string[], bedrooms: number) {
  const cfg = CONFIGS.find(c => c.size === size)!
  const style = STYLES.find(s => s.id === styleId) ?? STYLES[0]
  const extras = lifestyle.reduce((a, id) => a + (LIFESTYLES.find(l => l.id === id)?.cost ?? 0), 0)
  const extraBeds = Math.max(0, bedrooms - cfg.bedrooms) * 34_000_000 // partition / loft adaptation
  const build = cfg.base * style.factor
  const smart = 14_500_000 // EVORA LIVING starter kit
  return { build: Math.round(build), extras, extraBeds, smart, total: Math.round(build + extras + extraBeds + smart) }
}

export function recommendSize(household: number, bedrooms: number): PlanSize {
  if (household >= 4 || bedrooms >= 3) return 60
  if (household >= 3 || bedrooms === 2) return 45
  return 36
}

/* ───────────── EVORA EXPAND ───────────── */

export const MODULES = [
  { id: 'bedroom', name: 'Additional Bedroom', area: 9, price: 68_000_000, days: 10, image: img('bedroom-3'), description: 'A fully finished 3 × 3 m bedroom module with wardrobe niche, window and pre-wired smart lighting.' },
  { id: 'office', name: 'Home Office', area: 6, price: 49_000_000, days: 7, image: img('office'), description: 'Acoustic-lined study with built-in desk, data points and daylight-tuned lighting for focused work.' },
  { id: 'guest', name: 'Guest Room', area: 9, price: 64_000_000, days: 9, image: img('guest'), description: 'Flexible guest suite with fold-away bed wall, ideal for family visits or future rental use.' },
  { id: 'multi', name: 'Multifunctional Room', area: 12, price: 82_000_000, days: 12, image: img('living-3'), description: 'An open module that adapts as a playroom, gym, hobby studio or prayer room as life changes.' },
  { id: 'living', name: 'Expanded Living Area', area: 12, price: 76_000_000, days: 11, image: img('living-green'), description: 'Extends the living room with a glazed garden-facing bay and connects to the terrace.' },
]

export const GROWTH_STAGES = [
  { stage: 1, size: 36, title: 'Starter Home', year: 'Year 0', desc: 'Move in with 1 bedroom, smart-ready from day one.', modules: [] as string[] },
  { stage: 2, size: 45, title: 'Growing Home', year: 'Year 3', desc: 'Add a bedroom module as the household grows.', modules: ['bedroom'] },
  { stage: 3, size: 60, title: 'Future Home', year: 'Year 6+', desc: 'Add a home office and a guest room for a family of four.', modules: ['bedroom', 'office', 'guest'] },
]

/* ───────────── EVORA CARE ───────────── */

export const CARE_PACKAGES = [
  { id: 'basic', name: 'Basic', price: 0, period: 'Included year 1', features: ['Annual home inspection', 'Structural & waterproofing warranty', 'App-based service requests', 'Business-hours support'] },
  { id: 'care', name: 'Care', price: 149_000, period: 'per month', features: ['Everything in Basic', 'Bi-annual AC & plumbing service', 'Smart device health checks', 'Priority scheduling (48 h)', '10 % off parts'] },
  { id: 'careplus', name: 'Care+', price: 299_000, period: 'per month', features: ['Everything in Care', 'Quarterly preventive maintenance', '24/7 emergency response', 'Same-day urgent repairs', 'Extended device warranty'] },
]

export const SCHEDULE = [
  { id: 'm1', title: 'AC filter cleaning', due: 5, area: 'Living Room', freq: 'Every 3 months' },
  { id: 'm2', title: 'Smart lock battery check', due: 12, area: 'Front door', freq: 'Every 6 months' },
  { id: 'm3', title: 'Module joint & sealant inspection', due: 34, area: 'Exterior', freq: 'Annually' },
  { id: 'm4', title: 'Roof gutter clearing (rainy season)', due: 9, area: 'Roof', freq: 'Every 2 months · Nov–Mar' },
  { id: 'm5', title: 'Water heater descaling', due: 58, area: 'Bathroom', freq: 'Every 6 months' },
]

export const WARRANTIES = [
  { id: 'w1', item: 'Structure & steel frame', years: 10, start: '2026-03-14' },
  { id: 'w2', item: 'Roof & waterproofing', years: 5, start: '2026-03-14' },
  { id: 'w3', item: 'Electrical & plumbing', years: 2, start: '2026-03-14' },
  { id: 'w4', item: 'Smart devices (EVORA LIVING kit)', years: 1, start: '2026-03-14' },
]

export const REPAIR_HISTORY = [
  { id: 'h1', date: '2026-11-14', title: 'Shower drain cleared', by: 'Budi Santoso', cost: 0 },
  { id: 'h2', date: '2026-09-02', title: 'AC service & refrigerant check', by: 'Rina Wijaya', cost: 0 },
  { id: 'h3', date: '2026-06-20', title: 'Kitchen cabinet hinge replaced', by: 'Agus Pratama', cost: 85_000 },
]

export const INSPECTION = { last: '2026-09-02', next: '2027-03-02', score: 94, items: [
  { label: 'Structure', ok: true }, { label: 'Waterproofing', ok: true }, { label: 'Electrical', ok: true },
  { label: 'Plumbing', ok: true }, { label: 'Smart devices', ok: false, note: 'Motion sensor firmware outdated' },
] }

/* ───────────── EVORA COMMUNITY ───────────── */

export const ANNOUNCEMENTS = [
  { id: 'an1', title: 'Cluster B water supply pause', body: 'Scheduled pipe maintenance on Saturday 09:00–11:00. Please store water in advance.', tag: 'Utilities', time: '7 h ago', pinned: true },
  { id: 'an2', title: 'New rooftop garden plots available', body: '12 new planter plots are open for residents. Sign up at the management office or in the app.', tag: 'Facilities', time: '1 d ago' },
  { id: 'an3', title: 'Waste sorting day', body: 'EVORA RE:USE collection for electronics and textiles every first Sunday of the month.', tag: 'Sustainability', time: '3 d ago' },
]

export const SAFETY_UPDATES = [
  { id: 'su1', title: 'Heavy rain advisory', body: 'BMKG forecasts heavy rain this week. Drainage around Cluster B has been cleared.', level: 'warning' as const, time: '2 h ago' },
  { id: 'su2', title: 'Night patrol schedule updated', body: 'Security patrols now run every 45 minutes between 22:00 and 05:00.', level: 'info' as const, time: '1 d ago' },
]

export const FACILITIES = [
  { id: 'co-working', name: 'Co-working Lounge', capacity: 12, image: img('office-2') },
  { id: 'hall', name: 'Community Hall', capacity: 80, image: img('living-2') },
  { id: 'garden', name: 'Rooftop Garden', capacity: 20, image: img('outdoor') },
  { id: 'court', name: 'Multi-sport Court', capacity: 16, image: img('home-pool') },
]

export const SLOTS = ['07:00–09:00', '09:00–11:00', '11:00–13:00', '13:00–15:00', '15:00–17:00', '17:00–19:00', '19:00–21:00']

export const EVENTS = [
  { id: 'e1', title: 'Weekend Farmers Market', date: 'Sat · 07:00', place: 'Central Plaza', going: 46 },
  { id: 'e2', title: 'Smart Home 101 Workshop', date: 'Sun · 10:00', place: 'Community Hall', going: 18 },
  { id: 'e3', title: 'Kids Upcycling Class', date: 'Sun · 15:00', place: 'Rooftop Garden', going: 11 },
]

/* ───────────── EVORA RE:USE ───────────── */

export const LIFECYCLE = [
  { id: 'design', label: 'Design', text: 'Every component is designed for disassembly with a digital material passport.' },
  { id: 'build', label: 'Build', text: 'Modules are factory-built with dry joints, reducing site waste by up to 80 % (target).' },
  { id: 'live', label: 'Live', text: 'EVORA LIVING monitors energy and component health throughout occupancy.' },
  { id: 'expand', label: 'Expand', text: 'Homes grow by adding modules instead of demolishing and rebuilding.' },
  { id: 'reuse', label: 'Reuse', text: 'Recovered panels, windows and fixtures are refurbished and graded for new homes.' },
  { id: 'recycle', label: 'Recycle', text: 'Materials at end of life return to certified steel, timber and glass recyclers.' },
]

export const COMPONENTS = [
  { id: 'p1', name: 'Insulated wall panel 1.2 m', grade: 'A', price: 1_850_000, co2: 64, stock: 38 },
  { id: 'p2', name: 'Double-glazed window unit', grade: 'A', price: 2_400_000, co2: 41, stock: 14 },
  { id: 'p3', name: 'Engineered timber floor cassette', grade: 'B', price: 1_250_000, co2: 52, stock: 22 },
  { id: 'p4', name: 'Steel roof truss set', grade: 'A', price: 3_900_000, co2: 120, stock: 6 },
  { id: 'p5', name: 'Bathroom pod fixtures kit', grade: 'B', price: 4_600_000, co2: 35, stock: 4 },
  { id: 'p6', name: 'Smart lighting kit (refurbished)', grade: 'A', price: 950_000, co2: 9, stock: 27 },
]

export const REFURB_MODULES = [
  { id: 'rm1', name: 'Refurbished Bedroom Module', area: 9, price: 51_000_000, saving: 25, image: img('bedroom-2'), origin: 'Recovered from a Stage 3 upgrade, Bekasi' },
  { id: 'rm2', name: 'Refurbished Study Pod', area: 6, price: 36_500_000, saving: 26, image: img('office-2'), origin: 'Recovered from a showroom, Tangerang' },
]

export const TRADE_IN_RATES: Record<string, number> = {
  'Wall panel': 650_000, 'Window unit': 900_000, 'Floor cassette': 420_000, 'Roof truss set': 1_400_000, 'Smart device': 150_000,
}
export const CONDITION_FACTOR: Record<string, number> = { Excellent: 1, Good: 0.75, Fair: 0.45 }
