export type RoomId = 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'workspace' | 'outdoor'

export type DeviceType =
  | 'light'
  | 'ac'
  | 'lock'
  | 'motion'
  | 'door'
  | 'window'
  | 'camera'
  | 'smoke'
  | 'leak'
  | 'plug'

export type DeviceCategory = 'lighting' | 'climate' | 'security' | 'safety' | 'power'

export type AcMode = 'cool' | 'dry' | 'fan' | 'auto'
export type FanSpeed = 'low' | 'medium' | 'high' | 'auto'
export type LightPreset = 'relax' | 'reading' | 'work' | 'night'

export interface Device {
  id: string
  name: string
  type: DeviceType
  room: RoomId
  online: boolean
  /** power state for lights / AC / plug; armed state for sensors; recording for cameras */
  on: boolean
  brightness?: number // 1–100
  colorTemp?: number // 2700–6500 K
  preset?: LightPreset | null
  targetTemp?: number // 16–30 °C
  mode?: AcMode
  fan?: FanSpeed
  locked?: boolean
  /** sensor reading: 'clear' | 'triggered' (motion/smoke/leak) or 'closed' | 'open' (door/window) */
  status?: 'clear' | 'triggered' | 'open' | 'closed'
  battery?: number
  watts?: number // nominal draw for plugs
  addedByUser?: boolean
  lastChange: number
}

export type HomeMode = 'home' | 'away' | 'sleep'
export type SecurityArm = 'disarmed' | 'home' | 'away'

export type ActionOp = 'on' | 'off' | 'lock' | 'unlock' | 'arm' | 'disarm' | 'temp' | 'brightness' | 'mode'

export interface RoutineAction {
  deviceId: string
  op: ActionOp
  value?: number | string
}

export interface Routine {
  id: string
  name: string
  description: string
  icon: string
  builtIn: boolean
  trigger: string
  securityArm?: SecurityArm
  actions: RoutineAction[]
  lastRun?: number
}

export interface ActivityItem {
  id: string
  text: string
  kind: 'device' | 'routine' | 'security' | 'energy' | 'service' | 'system' | 'community'
  time: number
}

export interface Notice {
  id: string
  title: string
  body: string
  kind: 'info' | 'success' | 'warning' | 'alert' | 'reminder'
  time: number
  read: boolean
  route?: string
}

export interface LockEvent {
  id: string
  action: 'Locked' | 'Unlocked' | 'Auto-locked' | 'Failed attempt'
  by: string
  time: number
}

export interface EmergencyContact {
  id: string
  name: string
  relation: string
  phone: string
  primary?: boolean
}

export type IncidentCategory = 'medical' | 'fire' | 'security' | 'water'

export interface Incident {
  id: string
  category: IncidentCategory | 'sensor'
  title: string
  detail: string
  time: number
  status: 'Resolved' | 'Active' | 'Cancelled'
  source: 'SOS' | 'Sensor' | 'Manual'
}

export interface SavedPlan {
  id: string
  name: string
  size: 36 | 45 | 60
  budget: number
  household: number
  bedrooms: number
  lifestyle: string[]
  style: string
  estimate: number
  createdAt: number
}

export interface Inquiry {
  id: string
  type: 'consultation' | 'expansion' | 'reuse' | 'trade-in'
  summary: string
  name: string
  phone: string
  email?: string
  date?: string
  notes?: string
  amount?: number
  status: 'Submitted' | 'Under review' | 'Consultant assigned' | 'Proposal sent'
  createdAt: number
}

export type ServiceStatus = 'Submitted' | 'Scheduled' | 'In progress' | 'Completed'

export interface ServiceRequest {
  id: string
  ref: string
  category: string
  room: string
  priority: 'Low' | 'Normal' | 'Urgent'
  description: string
  preferredDate: string
  status: ServiceStatus
  technician?: string
  createdAt: number
  updatedAt: number
}

export interface Booking {
  id: string
  facility: string
  date: string
  slot: string
  mine: boolean
}

export interface Visitor {
  id: string
  name: string
  date: string
  time: string
  plate?: string
  purpose: string
  code: string
  status: 'Expected' | 'Arrived' | 'Departed'
}

export interface CommunityReport {
  id: string
  location: string
  issue: string
  status: 'Reported' | 'Acknowledged' | 'Fixed'
  time: number
}

export interface Profile {
  name: string
  email: string
  phone: string
  memberSince: string
}

export interface Settings {
  language: 'en' | 'id'
  tempUnit: 'C' | 'F'
  notifications: { security: boolean; energy: boolean; maintenance: boolean; community: boolean; routines: boolean; email: boolean; push: boolean }
  privacy: { shareEnergy: boolean; cameraPrivacy: boolean; analytics: boolean; locationAutomation: boolean }
  security: { twoFactor: boolean; confirmUnlock: boolean; autoLockMinutes: number; biometric: boolean }
  app: { reduceMotion: boolean; compactSidebar: boolean; showSimulationBadges: boolean }
}
