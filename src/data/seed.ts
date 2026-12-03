import type {
  Device, DeviceCategory, Routine, Notice, ActivityItem, LockEvent, EmergencyContact, Incident, ServiceRequest,
  Booking, Visitor, CommunityReport, Profile, Settings, RoomId, Inquiry,
} from '../lib/types'

const now = Date.now()
const min = 60_000
const hr = 60 * min
const day = 24 * hr

export const img = (name: string) => `./img/${name}.jpg`

export const ROOMS: { id: RoomId; name: string; image: string; area: number; note: string }[] = [
  { id: 'living', name: 'Living Room', image: img('living'), area: 13, note: 'Living & dining' },
  { id: 'bedroom', name: 'Bedroom', image: img('bedroom'), area: 10, note: 'Primary bedroom' },
  { id: 'kitchen', name: 'Kitchen', image: img('kitchen'), area: 5, note: 'Galley kitchen' },
  { id: 'bathroom', name: 'Bathroom', image: img('bathroom'), area: 4, note: 'Shower room' },
  { id: 'workspace', name: 'Workspace', image: img('office'), area: 4, note: 'Study nook' },
  { id: 'outdoor', name: 'Outdoor Area', image: img('outdoor'), area: 6, note: 'Terrace (not in floor area)' },
]

export const roomName = (id: RoomId) => ROOMS.find(r => r.id === id)?.name ?? id

/** The eight connected devices of Alex's EVORA BASE home. */
export const SEED_DEVICES: Device[] = [
  { id: 'light-living', name: 'Ceiling Light', type: 'light', room: 'living', online: true, on: true, brightness: 72, colorTemp: 3200, preset: 'relax', lastChange: now - 42 * min },
  { id: 'light-bedroom', name: 'Bedside Lamp', type: 'light', room: 'bedroom', online: true, on: false, brightness: 40, colorTemp: 2700, preset: null, lastChange: now - 9 * hr },
  { id: 'light-kitchen', name: 'Pendant Light', type: 'light', room: 'kitchen', online: true, on: true, brightness: 85, colorTemp: 4000, preset: null, lastChange: now - 25 * min },
  { id: 'ac-living', name: 'Smart AC', type: 'ac', room: 'living', online: true, on: false, targetTemp: 24, mode: 'cool', fan: 'auto', lastChange: now - 3 * hr },
  { id: 'lock-front', name: 'Front Door Lock', type: 'lock', room: 'living', online: true, on: true, locked: true, battery: 86, lastChange: now - 2 * hr },
  { id: 'motion-living', name: 'Motion Sensor', type: 'motion', room: 'living', online: true, on: true, status: 'clear', battery: 92, lastChange: now - 18 * min },
  { id: 'door-front', name: 'Front Door Sensor', type: 'door', room: 'living', online: true, on: true, status: 'closed', battery: 78, lastChange: now - 2 * hr },
  { id: 'plug-workspace', name: 'Smart Plug · Desk', type: 'plug', room: 'workspace', online: true, on: true, watts: 65, lastChange: now - 5 * hr },
]

/** Demo devices users can add from the catalogue. */
export const DEVICE_CATALOG: { type: Device['type']; label: string; defaults: Partial<Device>; blurb: string }[] = [
  { type: 'light', label: 'Smart Light', defaults: { on: false, brightness: 60, colorTemp: 3500, preset: null }, blurb: 'Dimmable, tunable white' },
  { type: 'ac', label: 'Smart AC', defaults: { on: false, targetTemp: 24, mode: 'cool', fan: 'auto' }, blurb: 'Inverter split unit' },
  { type: 'plug', label: 'Smart Plug', defaults: { on: false, watts: 40 }, blurb: 'Energy-metering outlet' },
  { type: 'lock', label: 'Smart Door Lock', defaults: { on: true, locked: true, battery: 100 }, blurb: 'Keypad + app access' },
  { type: 'motion', label: 'Motion Sensor', defaults: { on: true, status: 'clear', battery: 100 }, blurb: 'PIR presence sensing' },
  { type: 'door', label: 'Door Sensor', defaults: { on: true, status: 'closed', battery: 100 }, blurb: 'Magnetic contact' },
  { type: 'window', label: 'Window Sensor', defaults: { on: true, status: 'closed', battery: 100 }, blurb: 'Magnetic contact' },
  { type: 'camera', label: 'Security Camera', defaults: { on: true }, blurb: '2K indoor / outdoor' },
  { type: 'smoke', label: 'Smoke Detector', defaults: { on: true, status: 'clear', battery: 100 }, blurb: 'Photoelectric + heat' },
  { type: 'leak', label: 'Water Leak Sensor', defaults: { on: true, status: 'clear', battery: 100 }, blurb: 'Floor-level probe' },
]

export const DEVICE_LABEL: Record<Device['type'], string> = {
  light: 'Smart Light', ac: 'Smart AC', lock: 'Door Lock', motion: 'Motion Sensor', door: 'Door Sensor',
  window: 'Window Sensor', camera: 'Security Camera', smoke: 'Smoke Detector', leak: 'Leak Sensor', plug: 'Smart Plug',
}

export const CATEGORY_OF: Record<Device['type'], DeviceCategory> = {
  light: 'lighting', ac: 'climate', lock: 'security', motion: 'security', door: 'security', window: 'security',
  camera: 'security', smoke: 'safety', leak: 'safety', plug: 'power',
}

export const SEED_ROUTINES: Routine[] = [
  {
    id: 'r-sleep', name: 'Sleep Mode', icon: 'moon', builtIn: true, trigger: 'Daily at 22:30',
    description: 'Lights off, AC eased to 26 °C on dry mode, front door locked and night security armed.',
    securityArm: 'home',
    actions: [
      { deviceId: 'light-living', op: 'off' }, { deviceId: 'light-kitchen', op: 'off' },
      { deviceId: 'light-bedroom', op: 'brightness', value: 10 },
      { deviceId: 'ac-living', op: 'temp', value: 26 }, { deviceId: 'ac-living', op: 'mode', value: 'dry' },
      { deviceId: 'lock-front', op: 'lock' }, { deviceId: 'motion-living', op: 'arm' }, { deviceId: 'door-front', op: 'arm' },
    ],
  },
  {
    id: 'r-away', name: 'Away Mode', icon: 'shield', builtIn: true, trigger: 'When the last person leaves',
    description: 'Switches off non-essential devices, locks up and arms full security monitoring.',
    securityArm: 'away',
    actions: [
      { deviceId: 'light-living', op: 'off' }, { deviceId: 'light-kitchen', op: 'off' }, { deviceId: 'light-bedroom', op: 'off' },
      { deviceId: 'ac-living', op: 'off' }, { deviceId: 'plug-workspace', op: 'off' },
      { deviceId: 'lock-front', op: 'lock' }, { deviceId: 'motion-living', op: 'arm' }, { deviceId: 'door-front', op: 'arm' },
    ],
  },
  {
    id: 'r-welcome', name: 'Welcome Home', icon: 'home', builtIn: true, trigger: 'When you arrive home',
    description: 'Warm living and kitchen lights on, AC to a comfortable 24 °C, security set to home.',
    securityArm: 'home',
    actions: [
      { deviceId: 'light-living', op: 'brightness', value: 80 }, { deviceId: 'light-kitchen', op: 'brightness', value: 70 },
      { deviceId: 'ac-living', op: 'temp', value: 24 }, { deviceId: 'ac-living', op: 'mode', value: 'cool' },
      { deviceId: 'plug-workspace', op: 'on' },
    ],
  },
  {
    id: 'r-eco', name: 'Energy Saving', icon: 'leaf', builtIn: true, trigger: 'Weekdays 13:00–16:00',
    description: 'Dims lights to 50 %, raises the AC set-point to 26 °C and cuts standby power at the desk.',
    actions: [
      { deviceId: 'light-living', op: 'brightness', value: 50 }, { deviceId: 'light-kitchen', op: 'brightness', value: 50 },
      { deviceId: 'ac-living', op: 'temp', value: 26 }, { deviceId: 'ac-living', op: 'mode', value: 'auto' },
      { deviceId: 'plug-workspace', op: 'off' },
    ],
  },
]

export const SEED_NOTICES: Notice[] = [
  { id: 'n1', title: 'AC filter cleaning due', body: 'EVORA CARE recommends cleaning the living room AC filter within 5 days.', kind: 'reminder', time: now - 50 * min, read: false, route: 'care' },
  { id: 'n2', title: 'Energy goal on track', body: 'You used 6% less electricity than last week.', kind: 'success', time: now - 3 * hr, read: false, route: 'energy' },
  { id: 'n3', title: 'Community: water maintenance', body: 'Cluster B water supply pause on Saturday 09:00–11:00.', kind: 'info', time: now - 7 * hr, read: false, route: 'community' },
  { id: 'n4', title: 'Front door auto-locked', body: 'The front door locked automatically after 5 minutes.', kind: 'info', time: now - 2 * hr, read: true, route: 'safety' },
  { id: 'n5', title: 'Expansion ready', body: 'Your home is pre-wired for a Stage 2 module. Explore EVORA EXPAND.', kind: 'info', time: now - 2 * day, read: true, route: 'expand' },
]

export const SEED_ACTIVITY: ActivityItem[] = [
  { id: 'a1', text: 'Kitchen pendant light turned on', kind: 'device', time: now - 25 * min },
  { id: 'a2', text: 'Living room ceiling light set to Relax', kind: 'device', time: now - 42 * min },
  { id: 'a3', text: 'Front door auto-locked', kind: 'security', time: now - 2 * hr },
  { id: 'a4', text: 'Welcome Home routine ran', kind: 'routine', time: now - 2 * hr - 4 * min },
  { id: 'a5', text: 'Daily energy report: 8.4 kWh (sample)', kind: 'energy', time: now - 10 * hr },
  { id: 'a6', text: 'Sleep Mode routine ran', kind: 'routine', time: now - 15 * hr },
]

export const SEED_LOCK_LOG: LockEvent[] = [
  { id: 'l1', action: 'Auto-locked', by: 'Auto-lock (5 min)', time: now - 2 * hr },
  { id: 'l2', action: 'Unlocked', by: 'Alex · Keypad', time: now - 2 * hr - 6 * min },
  { id: 'l3', action: 'Locked', by: 'Alex · App', time: now - 11 * hr },
  { id: 'l4', action: 'Unlocked', by: 'Alex · Fingerprint', time: now - 12 * hr },
]

export const SEED_CONTACTS: EmergencyContact[] = [
  { id: 'c1', name: 'Jordan Morgan', relation: 'Sibling', phone: '+62 812 3456 7890', primary: true },
  { id: 'c2', name: 'EVORA Community Security', relation: 'Estate security desk', phone: '+62 21 5098 7000' },
  { id: 'c3', name: 'Dewi Lestari', relation: 'Neighbour · Unit B-12', phone: '+62 813 9988 1122' },
]

export const SEED_INCIDENTS: Incident[] = [
  { id: 'i1', category: 'sensor', title: 'Motion detected while away', detail: 'Living room motion sensor · confirmed as cleaning service', time: now - 6 * day, status: 'Resolved', source: 'Sensor' },
  { id: 'i2', category: 'security', title: 'Front door left open', detail: 'Door sensor open for 10 minutes · closed by Alex', time: now - 12 * day, status: 'Resolved', source: 'Sensor' },
  { id: 'i3', category: 'medical', title: 'SOS drill (test)', detail: 'Quarterly safety drill with EVORA Community Security', time: now - 34 * day, status: 'Resolved', source: 'SOS' },
]

export const SEED_SERVICE: ServiceRequest[] = [
  { id: 's1', ref: 'CARE-2611', category: 'Plumbing', room: 'Bathroom', priority: 'Normal', description: 'Shower drain is slow to empty.', preferredDate: '2026-11-14', status: 'Completed', technician: 'Budi Santoso', createdAt: now - 21 * day, updatedAt: now - 19 * day },
  { id: 's2', ref: 'CARE-2704', category: 'Smart device', room: 'Living Room', priority: 'Low', description: 'Motion sensor firmware update and re-pairing.', preferredDate: '2026-12-06', status: 'Scheduled', technician: 'Rina Wijaya', createdAt: now - 2 * day, updatedAt: now - 1 * day },
]

export const SEED_BOOKINGS: Booking[] = [
  { id: 'b1', facility: 'co-working', date: '', slot: '09:00–11:00', mine: true },
]

export const SEED_VISITORS: Visitor[] = [
  { id: 'v1', name: 'Jordan Morgan', date: '', time: '19:00', plate: 'B 1234 XYZ', purpose: 'Family visit', code: 'EV-4821', status: 'Expected' },
]

export const SEED_REPORTS: CommunityReport[] = [
  { id: 'cr1', location: 'Jogging track, Cluster B', issue: 'Two lamp posts are not working after 19:00.', status: 'Acknowledged', time: now - 3 * day },
]

export const SEED_INQUIRIES: Inquiry[] = []

export const SEED_PROFILE: Profile = {
  name: 'Alex Morgan', email: 'alex.morgan@example.com', phone: '+62 811 2233 4455', memberSince: 'March 2026',
}

export const SEED_SETTINGS: Settings = {
  language: 'en',
  tempUnit: 'C',
  notifications: { security: true, energy: true, maintenance: true, community: true, routines: false, email: true, push: true },
  privacy: { shareEnergy: true, cameraPrivacy: false, analytics: false, locationAutomation: true },
  security: { twoFactor: true, confirmUnlock: true, autoLockMinutes: 5, biometric: true },
  app: { reduceMotion: false, compactSidebar: false, showSimulationBadges: true },
}

export const HOME = {
  name: 'EVORA Home',
  type: 'EVORA BASE',
  location: 'Jakarta, Indonesia',
  address: 'Cluster B-14, EVORA Residence, South Jakarta',
  area: 36,
  bedrooms: 1,
  bathrooms: 1,
  handover: '2026-03-14',
  stage: 1,
  maxArea: 60,
  image: img('home-hero'),
}
