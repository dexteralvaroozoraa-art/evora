import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'
import type {
  Device, Routine, RoutineAction, Notice, ActivityItem, LockEvent, EmergencyContact, Incident, IncidentCategory,
  SavedPlan, Inquiry, ServiceRequest, Booking, Visitor, CommunityReport, Profile, Settings, SecurityArm, LightPreset, AcMode, FanSpeed,
} from '../lib/types'
import {
  SEED_DEVICES, SEED_ROUTINES, SEED_NOTICES, SEED_ACTIVITY, SEED_LOCK_LOG, SEED_CONTACTS, SEED_INCIDENTS, SEED_SERVICE,
  SEED_BOOKINGS, SEED_VISITORS, SEED_REPORTS, SEED_INQUIRIES, SEED_PROFILE, SEED_SETTINGS, DEVICE_LABEL, roomName,
} from '../data/seed'
import { clamp, localDate, uid } from '../lib/format'

/* LocalStorage that never throws (sandboxed frames may block it). */
const safeStorage: StateStorage = {
  getItem: k => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* ignore */ } },
  removeItem: k => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
}

export const PRESETS: Record<LightPreset, { brightness: number; colorTemp: number; label: string }> = {
  relax: { brightness: 55, colorTemp: 2700, label: 'Relax' },
  reading: { brightness: 85, colorTemp: 4000, label: 'Reading' },
  work: { brightness: 100, colorTemp: 5500, label: 'Work' },
  night: { brightness: 8, colorTemp: 2700, label: 'Night' },
}

interface Snapshot { routineId: string; devices: Device[]; securityArm: SecurityArm }

export interface EvoraState {
  devices: Device[]
  routines: Routine[]
  activeRoutineId: string | null
  snapshot: Snapshot | null
  securityArm: SecurityArm
  indoorTemp: number
  humidity: number
  notices: Notice[]
  activity: ActivityItem[]
  lockLog: LockEvent[]
  contacts: EmergencyContact[]
  incidents: Incident[]
  plans: SavedPlan[]
  inquiries: Inquiry[]
  service: ServiceRequest[]
  carePlan: string
  completedTasks: string[]
  bookings: Booking[]
  rsvps: string[]
  visitors: Visitor[]
  reports: CommunityReport[]
  reserved: string[]
  profile: Profile
  settings: Settings
  mobileNavOpen: boolean

  // devices
  updateDevice: (id: string, patch: Partial<Device>, log?: string) => void
  toggleDevice: (id: string) => void
  setBrightness: (id: string, v: number) => void
  setColorTemp: (id: string, v: number) => void
  applyPreset: (id: string, p: LightPreset) => void
  setAcTemp: (id: string, v: number) => void
  setAcMode: (id: string, m: AcMode) => void
  setFan: (id: string, f: FanSpeed) => void
  setLock: (id: string, locked: boolean, by?: string) => void
  addDevice: (d: Omit<Device, 'id' | 'lastChange' | 'online'>) => void
  removeDevice: (id: string) => void
  toggleOnline: (id: string) => void
  allLights: (on: boolean) => void
  setSecurityArm: (a: SecurityArm) => void
  triggerSensor: (id: string) => void
  clearSensor: (id: string) => void
  tickClimate: () => void

  // routines
  activateRoutine: (id: string) => void
  deactivateRoutine: () => void
  saveRoutine: (r: Routine) => void
  deleteRoutine: (id: string) => void

  // feed
  log: (text: string, kind: ActivityItem['kind']) => void
  notify: (n: Omit<Notice, 'id' | 'time' | 'read'>) => void
  markRead: (id?: string) => void
  clearNotices: () => void

  // safety
  saveContact: (c: EmergencyContact) => void
  deleteContact: (id: string) => void
  addIncident: (i: Omit<Incident, 'id' | 'time'>) => string
  updateIncident: (id: string, patch: Partial<Incident>) => void

  // ecosystem
  savePlan: (p: Omit<SavedPlan, 'id' | 'createdAt'>) => void
  deletePlan: (id: string) => void
  addInquiry: (i: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => Inquiry
  advanceInquiry: (id: string) => void
  addService: (s: Omit<ServiceRequest, 'id' | 'ref' | 'status' | 'createdAt' | 'updatedAt'>) => ServiceRequest
  advanceService: (id: string) => void
  cancelService: (id: string) => void
  setCarePlan: (id: string) => void
  completeTask: (id: string) => void
  book: (b: Omit<Booking, 'id' | 'mine'>) => void
  cancelBooking: (id: string) => void
  toggleRsvp: (id: string) => void
  addVisitor: (v: Omit<Visitor, 'id' | 'code' | 'status'>) => Visitor
  updateVisitor: (id: string, status: Visitor['status']) => void
  removeVisitor: (id: string) => void
  addReport: (r: Omit<CommunityReport, 'id' | 'time' | 'status'>) => void
  toggleReserve: (id: string) => void

  // account
  updateProfile: (p: Partial<Profile>) => void
  updateSettings: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  setMobileNav: (o: boolean) => void
  resetDemo: () => void
}

const seed = () => ({
  devices: SEED_DEVICES,
  routines: SEED_ROUTINES,
  activeRoutineId: null as string | null,
  snapshot: null as Snapshot | null,
  securityArm: 'home' as SecurityArm,
  indoorTemp: 24,
  humidity: 55,
  notices: SEED_NOTICES,
  activity: SEED_ACTIVITY,
  lockLog: SEED_LOCK_LOG,
  contacts: SEED_CONTACTS,
  incidents: SEED_INCIDENTS,
  plans: [] as SavedPlan[],
  inquiries: SEED_INQUIRIES,
  service: SEED_SERVICE,
  carePlan: 'care',
  completedTasks: [] as string[],
  bookings: SEED_BOOKINGS.map(b => ({ ...b, date: localDate(1) })),
  rsvps: ['e2'],
  visitors: SEED_VISITORS.map(v => ({ ...v, date: localDate(0) })),
  reports: SEED_REPORTS,
  reserved: [] as string[],
  profile: SEED_PROFILE,
  settings: SEED_SETTINGS,
  mobileNavOpen: false,
})

function applyAction(d: Device, a: RoutineAction): Device {
  const t = Date.now()
  switch (a.op) {
    case 'on': return { ...d, on: true, lastChange: t }
    case 'off': return { ...d, on: false, lastChange: t }
    case 'lock': return { ...d, locked: true, lastChange: t }
    case 'unlock': return { ...d, locked: false, lastChange: t }
    case 'arm': return { ...d, on: true, lastChange: t }
    case 'disarm': return { ...d, on: false, lastChange: t }
    case 'temp': return { ...d, on: true, targetTemp: Number(a.value), lastChange: t }
    case 'brightness': return { ...d, on: Number(a.value) > 0, brightness: Math.max(1, Number(a.value)), preset: null, lastChange: t }
    case 'mode': return { ...d, on: true, mode: a.value as AcMode, lastChange: t }
  }
}

export const describeAction = (a: RoutineAction, devices: Device[]) => {
  const d = devices.find(x => x.id === a.deviceId)
  const name = d ? `${d.name}` : 'Removed device'
  switch (a.op) {
    case 'on': return `${name} → On`
    case 'off': return `${name} → Off`
    case 'lock': return `${name} → Lock`
    case 'unlock': return `${name} → Unlock`
    case 'arm': return `${name} → Arm`
    case 'disarm': return `${name} → Disarm`
    case 'temp': return `${name} → ${a.value} °C`
    case 'brightness': return `${name} → ${a.value} %`
    case 'mode': return `${name} → ${String(a.value).toUpperCase()} mode`
  }
}

export const useEvora = create<EvoraState>()(
  persist(
    (set, get) => {
      const patchDevice = (id: string, fn: (d: Device) => Device) =>
        set(s => ({ devices: s.devices.map(d => (d.id === id ? { ...fn(d), lastChange: Date.now() } : d)) }))
      const dev = (id: string) => get().devices.find(d => d.id === id)

      return {
        ...seed(),

        log: (text, kind) => set(s => ({ activity: [{ id: uid('a'), text, kind, time: Date.now() }, ...s.activity].slice(0, 60) })),
        notify: n => set(s => ({ notices: [{ ...n, id: uid('n'), time: Date.now(), read: false }, ...s.notices].slice(0, 40) })),
        markRead: id => set(s => ({ notices: s.notices.map(n => (!id || n.id === id ? { ...n, read: true } : n)) })),
        clearNotices: () => set({ notices: [] }),

        updateDevice: (id, patch, log) => {
          patchDevice(id, d => ({ ...d, ...patch }))
          if (log) get().log(log, 'device')
        },
        toggleDevice: id => {
          const d = dev(id)
          if (!d || !d.online) return
          const on = !d.on
          patchDevice(id, x => ({ ...x, on }))
          const room = roomName(d.room)
          const verb = ['motion', 'door', 'window', 'smoke', 'leak'].includes(d.type) ? (on ? 'armed' : 'disarmed') : d.type === 'camera' ? (on ? 'recording' : 'paused') : on ? 'turned on' : 'turned off'
          get().log(`${room} ${d.name.toLowerCase()} ${verb}`, 'device')
        },
        setBrightness: (id, v) => patchDevice(id, d => ({ ...d, brightness: clamp(Math.round(v), 1, 100), on: true, preset: null })),
        setColorTemp: (id, v) => patchDevice(id, d => ({ ...d, colorTemp: clamp(Math.round(v), 2700, 6500), on: true, preset: null })),
        applyPreset: (id, p) => {
          const d = dev(id)
          patchDevice(id, x => ({ ...x, on: true, preset: p, brightness: PRESETS[p].brightness, colorTemp: PRESETS[p].colorTemp }))
          if (d) get().log(`${roomName(d.room)} ${d.name.toLowerCase()} set to ${PRESETS[p].label}`, 'device')
        },
        setAcTemp: (id, v) => patchDevice(id, d => ({ ...d, targetTemp: clamp(v, 16, 30) })),
        setAcMode: (id, m) => {
          patchDevice(id, d => ({ ...d, mode: m, on: true }))
          get().log(`AC mode set to ${m.toUpperCase()}`, 'device')
        },
        setFan: (id, f) => patchDevice(id, d => ({ ...d, fan: f })),
        setLock: (id, locked, by = 'Alex · App') => {
          const d = dev(id)
          if (!d || !d.online) return
          patchDevice(id, x => ({ ...x, locked }))
          set(s => ({ lockLog: [{ id: uid('l'), action: (locked ? 'Locked' : 'Unlocked') as LockEvent['action'], by, time: Date.now() }, ...s.lockLog].slice(0, 30) }))
          get().log(`${d.name} ${locked ? 'locked' : 'unlocked'} (${by.split('·')[1]?.trim() ?? by})`, 'security')
          if (!locked) get().notify({ title: `${d.name} unlocked`, body: `Unlocked by ${by}. It will auto-lock in ${get().settings.security.autoLockMinutes} min.`, kind: 'info', route: 'safety' })
        },
        addDevice: d => {
          const nd: Device = { ...d, id: uid('dev'), online: true, lastChange: Date.now(), addedByUser: true }
          set(s => ({ devices: [...s.devices, nd] }))
          get().log(`${DEVICE_LABEL[d.type]} “${d.name}” added to ${roomName(d.room)}`, 'device')
        },
        removeDevice: id => {
          const d = dev(id)
          set(s => ({
            devices: s.devices.filter(x => x.id !== id),
            routines: s.routines.map(r => ({ ...r, actions: r.actions.filter(a => a.deviceId !== id) })),
          }))
          if (d) get().log(`${d.name} removed from ${roomName(d.room)}`, 'device')
        },
        toggleOnline: id => {
          const d = dev(id)
          patchDevice(id, x => ({ ...x, online: !x.online }))
          if (d) get().log(`${d.name} ${d.online ? 'went offline (simulated)' : 'reconnected'}`, 'system')
        },
        allLights: on => {
          set(s => ({ devices: s.devices.map(d => (d.type === 'light' && d.online ? { ...d, on, lastChange: Date.now() } : d)) }))
          get().log(`All lights turned ${on ? 'on' : 'off'}`, 'device')
        },
        setSecurityArm: a => {
          set(s => ({
            securityArm: a,
            devices: s.devices.map(d => (['motion', 'door', 'window'].includes(d.type) ? { ...d, on: a !== 'disarmed' } : d)),
          }))
          get().log(a === 'disarmed' ? 'Security disarmed' : `Security armed (${a === 'away' ? 'Away' : 'Home'})`, 'security')
        },
        triggerSensor: id => {
          const d = dev(id)
          if (!d) return
          const status = d.type === 'door' || d.type === 'window' ? 'open' : 'triggered'
          patchDevice(id, x => ({ ...x, status }))
          const what = { motion: 'Motion detected', door: 'Door opened', window: 'Window opened', smoke: 'Smoke detected', leak: 'Water leak detected' }[d.type as 'motion'] ?? 'Sensor triggered'
          const title = `${what} · ${roomName(d.room)}`
          get().addIncident({ category: d.type === 'smoke' ? 'fire' : d.type === 'leak' ? 'water' : 'security', title, detail: `${d.name} (simulated test event)`, status: 'Active', source: 'Sensor' })
          get().notify({ title, body: `${d.name} reported an event. Review it in EVORA ALERT.`, kind: 'alert', route: 'safety' })
          get().log(`${title} (simulated)`, 'security')
        },
        clearSensor: id => {
          const d = dev(id)
          if (!d) return
          patchDevice(id, x => ({ ...x, status: x.type === 'door' || x.type === 'window' ? 'closed' : 'clear' }))
          set(s => ({ incidents: s.incidents.map(i => (i.status === 'Active' && i.source === 'Sensor' && i.detail.startsWith(d.name) ? { ...i, status: 'Resolved' } : i)) }))
          get().log(`${d.name} cleared`, 'security')
        },
        tickClimate: () => {
          const s = get()
          const ac = s.devices.find(d => d.type === 'ac' && d.room === 'living')
          let target = 24
          let hum = 55
          if (ac && ac.on && ac.online) {
            if (ac.mode === 'cool' || ac.mode === 'auto') target = ac.targetTemp ?? 24
            if (ac.mode === 'dry') { target = Math.min(25, ac.targetTemp ?? 24); hum = 47 }
            if (ac.mode === 'fan') target = 24.5
          }
          const t = s.indoorTemp + clamp(target - s.indoorTemp, -0.1, 0.1)
          const h = s.humidity + clamp(hum - s.humidity, -0.5, 0.5)
          if (Math.abs(t - s.indoorTemp) > 0.001 || Math.abs(h - s.humidity) > 0.001) set({ indoorTemp: +t.toFixed(2), humidity: +h.toFixed(1) })
        },

        activateRoutine: id => {
          const s = get()
          const r = s.routines.find(x => x.id === id)
          if (!r) return
          const touched = new Set(r.actions.map(a => a.deviceId))
          const snapshot: Snapshot = { routineId: id, devices: s.devices.filter(d => touched.has(d.id)), securityArm: s.securityArm }
          let devices = s.devices
          for (const a of r.actions) devices = devices.map(d => (d.id === a.deviceId && d.online ? applyAction(d, a) : d))
          const lockAction = r.actions.find(a => a.op === 'lock' || a.op === 'unlock')
          set({
            devices,
            snapshot,
            activeRoutineId: id,
            securityArm: r.securityArm ?? s.securityArm,
            routines: s.routines.map(x => (x.id === id ? { ...x, lastRun: Date.now() } : x)),
            lockLog: lockAction ? [{ id: uid('l'), action: lockAction.op === 'lock' ? 'Locked' : 'Unlocked', by: `Routine · ${r.name}`, time: Date.now() }, ...s.lockLog] : s.lockLog,
          })
          if (r.securityArm) set(st => ({ devices: st.devices.map(d => (['motion', 'door', 'window'].includes(d.type) ? { ...d, on: r.securityArm !== 'disarmed' } : d)) }))
          get().log(`${r.name} activated · ${r.actions.length} actions`, 'routine')
          if (s.settings.notifications.routines) get().notify({ title: `${r.name} is active`, body: r.description, kind: 'success', route: 'automation' })
        },
        deactivateRoutine: () => {
          const s = get()
          const snap = s.snapshot
          const r = s.routines.find(x => x.id === s.activeRoutineId)
          if (snap) {
            const map = new Map(snap.devices.map(d => [d.id, d]))
            set({ devices: s.devices.map(d => (map.has(d.id) ? { ...map.get(d.id)!, lastChange: Date.now() } : d)), securityArm: snap.securityArm })
          }
          set({ activeRoutineId: null, snapshot: null })
          if (r) get().log(`${r.name} deactivated · previous settings restored`, 'routine')
        },
        saveRoutine: r => {
          const exists = get().routines.some(x => x.id === r.id)
          set(s => ({ routines: exists ? s.routines.map(x => (x.id === r.id ? r : x)) : [...s.routines, r] }))
          get().log(`Routine “${r.name}” ${exists ? 'updated' : 'created'}`, 'routine')
        },
        deleteRoutine: id => {
          const r = get().routines.find(x => x.id === id)
          set(s => ({ routines: s.routines.filter(x => x.id !== id), activeRoutineId: s.activeRoutineId === id ? null : s.activeRoutineId, snapshot: s.activeRoutineId === id ? null : s.snapshot }))
          if (r) get().log(`Routine “${r.name}” deleted`, 'routine')
        },

        saveContact: c => set(s => {
          let contacts = s.contacts.some(x => x.id === c.id) ? s.contacts.map(x => (x.id === c.id ? c : x)) : [...s.contacts, c]
          if (c.primary) contacts = contacts.map(x => ({ ...x, primary: x.id === c.id }))
          return { contacts }
        }),
        deleteContact: id => set(s => ({ contacts: s.contacts.filter(c => c.id !== id) })),
        addIncident: i => {
          const id = uid('i')
          set(s => ({ incidents: [{ ...i, id, time: Date.now() }, ...s.incidents] }))
          return id
        },
        updateIncident: (id, patch) => set(s => ({ incidents: s.incidents.map(i => (i.id === id ? { ...i, ...patch } : i)) })),

        savePlan: p => {
          set(s => ({ plans: [{ ...p, id: uid('p'), createdAt: Date.now() }, ...s.plans] }))
          get().log(`Home plan “${p.name}” saved in EVORA STUDIO`, 'system')
        },
        deletePlan: id => set(s => ({ plans: s.plans.filter(p => p.id !== id) })),
        addInquiry: i => {
          const inq: Inquiry = { ...i, id: uid('q'), createdAt: Date.now(), status: 'Submitted' }
          set(s => ({ inquiries: [inq, ...s.inquiries] }))
          const label = { consultation: 'Consultation request', expansion: 'Expansion inquiry', reuse: 'Component recovery inquiry', 'trade-in': 'Trade-in request' }[i.type]
          get().notify({ title: `${label} received`, body: `${i.summary}. An EVORA consultant will contact you within 1 business day (demo).`, kind: 'success', route: i.type === 'consultation' ? 'planner' : i.type === 'expansion' ? 'expand' : 'reuse' })
          get().log(`${label} submitted`, 'service')
          return inq
        },
        advanceInquiry: id => set(s => {
          const order: Inquiry['status'][] = ['Submitted', 'Under review', 'Consultant assigned', 'Proposal sent']
          return { inquiries: s.inquiries.map(q => (q.id === id ? { ...q, status: order[Math.min(order.length - 1, order.indexOf(q.status) + 1)] } : q)) }
        }),
        addService: r => {
          const n = 2800 + Math.floor(Math.random() * 900)
          const req: ServiceRequest = { ...r, id: uid('s'), ref: `CARE-${n}`, status: 'Submitted', createdAt: Date.now(), updatedAt: Date.now() }
          set(s => ({ service: [req, ...s.service] }))
          get().notify({ title: `Service request ${req.ref} submitted`, body: `${r.category} · ${r.room}. We'll confirm a technician shortly (demo).`, kind: 'success', route: 'care' })
          get().log(`EVORA CARE request ${req.ref} submitted`, 'service')
          return req
        },
        advanceService: id => {
          const order: ServiceRequest['status'][] = ['Submitted', 'Scheduled', 'In progress', 'Completed']
          const techs = ['Rina Wijaya', 'Budi Santoso', 'Agus Pratama']
          const r = get().service.find(x => x.id === id)
          if (!r) return
          const next = order[Math.min(order.length - 1, order.indexOf(r.status) + 1)]
          set(s => ({ service: s.service.map(x => (x.id === id ? { ...x, status: next, technician: x.technician ?? techs[Math.floor(Math.random() * techs.length)], updatedAt: Date.now() } : x)) }))
          get().notify({ title: `${r.ref}: ${next}`, body: `${r.category} request is now ${next.toLowerCase()}.`, kind: next === 'Completed' ? 'success' : 'info', route: 'care' })
        },
        cancelService: id => set(s => ({ service: s.service.filter(x => x.id !== id) })),
        setCarePlan: id => {
          set({ carePlan: id })
          get().log(`EVORA CARE plan changed to ${id === 'careplus' ? 'Care+' : id === 'care' ? 'Care' : 'Basic'}`, 'service')
        },
        completeTask: id => set(s => ({ completedTasks: s.completedTasks.includes(id) ? s.completedTasks.filter(x => x !== id) : [...s.completedTasks, id] })),
        book: b => {
          set(s => ({ bookings: [...s.bookings, { ...b, id: uid('b'), mine: true }] }))
          get().log(`Facility booked · ${b.slot}`, 'community')
        },
        cancelBooking: id => set(s => ({ bookings: s.bookings.filter(b => b.id !== id) })),
        toggleRsvp: id => set(s => ({ rsvps: s.rsvps.includes(id) ? s.rsvps.filter(x => x !== id) : [...s.rsvps, id] })),
        addVisitor: v => {
          const vis: Visitor = { ...v, id: uid('v'), code: `EV-${1000 + Math.floor(Math.random() * 9000)}`, status: 'Expected' }
          set(s => ({ visitors: [vis, ...s.visitors] }))
          get().log(`Visitor pass issued for ${v.name}`, 'community')
          return vis
        },
        updateVisitor: (id, status) => {
          const v = get().visitors.find(x => x.id === id)
          set(s => ({ visitors: s.visitors.map(x => (x.id === id ? { ...x, status } : x)) }))
          if (v && status === 'Arrived') get().notify({ title: `${v.name} has arrived`, body: `Checked in at the main gate with pass ${v.code} (simulated).`, kind: 'info', route: 'community' })
        },
        removeVisitor: id => set(s => ({ visitors: s.visitors.filter(v => v.id !== id) })),
        addReport: r => {
          set(s => ({ reports: [{ ...r, id: uid('cr'), time: Date.now(), status: 'Reported' }, ...s.reports] }))
          get().log('Community maintenance issue reported', 'community')
        },
        toggleReserve: id => set(s => ({ reserved: s.reserved.includes(id) ? s.reserved.filter(x => x !== id) : [...s.reserved, id] })),

        updateProfile: p => set(s => ({ profile: { ...s.profile, ...p } })),
        updateSettings: (key, value) => set(s => ({ settings: { ...s.settings, [key]: value } })),
        setMobileNav: o => set({ mobileNavOpen: o }),
        resetDemo: () => set({ ...seed() }),
      }
    },
    {
      name: 'evora-app-v1',
      storage: createJSONStorage(() => safeStorage),
      partialize: s => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { mobileNavOpen, ...rest } = s
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')) as Partial<EvoraState>
      },
    },
  ),
)

/* ───────── derived selectors ───────── */

export function powerDraw(d: Device): number {
  if (!d.online) return 0
  switch (d.type) {
    case 'light': return d.on ? 2 + 7 * ((d.brightness ?? 100) / 100) : 0.3
    case 'ac': return d.on ? ({ cool: 720, auto: 600, dry: 420, fan: 55 }[d.mode ?? 'cool'] * ({ low: 0.8, medium: 1, high: 1.15, auto: 1 }[d.fan ?? 'auto'])) * (1 - Math.max(0, (d.targetTemp ?? 24) - 24) * 0.06) : 1.5
    case 'plug': return d.on ? d.watts ?? 40 : 0.2
    case 'camera': return d.on ? 4.5 : 1
    case 'lock': return 0.8
    default: return 0.3
  }
}

export const useLivePower = () => useEvora(s => s.devices.reduce((a, d) => a + powerDraw(d), 0))

export type SecurityLevel = 'secured' | 'attention' | 'alert' | 'disarmed'
export function securityStatus(devices: Device[], arm: SecurityArm): { level: SecurityLevel; label: string; detail: string } {
  const triggered = devices.filter(d => d.status === 'triggered' || (d.status === 'open' && d.on))
  if (triggered.length) return { level: 'alert', label: 'Alert', detail: `${triggered.length} sensor${triggered.length > 1 ? 's' : ''} need attention` }
  const unlocked = devices.filter(d => d.type === 'lock' && !d.locked)
  if (arm === 'disarmed') return { level: 'disarmed', label: 'Disarmed', detail: 'Security monitoring is off' }
  if (unlocked.length) return { level: 'attention', label: 'Attention', detail: `${unlocked[0].name} is unlocked` }
  const offline = devices.filter(d => !d.online && ['lock', 'motion', 'door', 'window', 'camera', 'smoke', 'leak'].includes(d.type))
  if (offline.length) return { level: 'attention', label: 'Attention', detail: `${offline.length} security device offline` }
  return { level: 'secured', label: 'Secured', detail: arm === 'away' ? 'Away mode · all doors locked' : 'Home mode · all doors locked' }
}

export const useSecurity = () => {
  const devices = useEvora(s => s.devices)
  const arm = useEvora(s => s.securityArm)
  return securityStatus(devices, arm)
}

export { type IncidentCategory }
