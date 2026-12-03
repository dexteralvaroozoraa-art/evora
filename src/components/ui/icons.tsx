import {
  Lightbulb, AirVent, Lock, Activity, DoorClosed, AppWindow, Cctv, Flame, Droplets, Plug, Moon, ShieldCheck, Home, Leaf,
  Sun, Coffee, Tv, Sparkles, Bed, Sofa, CookingPot, Bath, Laptop, Trees, type LucideIcon,
} from 'lucide-react'
import type { DeviceType, RoomId } from '../../lib/types'

export const DEVICE_ICON: Record<DeviceType, LucideIcon> = {
  light: Lightbulb, ac: AirVent, lock: Lock, motion: Activity, door: DoorClosed, window: AppWindow,
  camera: Cctv, smoke: Flame, leak: Droplets, plug: Plug,
}

export const ROOM_ICON: Record<RoomId, LucideIcon> = {
  living: Sofa, bedroom: Bed, kitchen: CookingPot, bathroom: Bath, workspace: Laptop, outdoor: Trees,
}

export const ROUTINE_ICONS: Record<string, LucideIcon> = {
  moon: Moon, shield: ShieldCheck, home: Home, leaf: Leaf, sun: Sun, coffee: Coffee, tv: Tv, sparkles: Sparkles,
}
export const routineIcon = (k: string) => ROUTINE_ICONS[k] ?? Sparkles
