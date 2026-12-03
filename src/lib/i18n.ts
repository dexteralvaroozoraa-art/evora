import { useEvora } from '../store/useEvora'
import type { Route } from './router'

const en = {
  main: 'Main', ecosystem: 'EVORA Ecosystem', account: 'Account',
  overview: 'Overview', 'smart-control': 'Smart Control', automation: 'Automation', energy: 'Energy & Utilities', safety: 'Safety Center',
  planner: 'Home Planner', expand: 'Home Expansion', care: 'Maintenance', community: 'Community', reuse: 'Circular Living',
  'my-home': 'My Home', preferences: 'Settings',
  online: 'Online', offline: 'Offline', secured: 'Secured', indoor: 'Indoor', humidity: 'Humidity', notifications: 'Notifications',
  markAll: 'Mark all read', simulated: 'Simulated', sos: 'SOS', welcomeBack: 'Welcome back', prototype: 'Prototype · all devices and data are simulated',
  morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', night: 'Good night',
}
type Dict = typeof en
const id: Dict = {
  main: 'Utama', ecosystem: 'Ekosistem EVORA', account: 'Akun',
  overview: 'Ringkasan', 'smart-control': 'Kontrol Pintar', automation: 'Otomasi', energy: 'Energi & Utilitas', safety: 'Pusat Keamanan',
  planner: 'Perencana Rumah', expand: 'Perluasan Rumah', care: 'Perawatan', community: 'Komunitas', reuse: 'Hidup Sirkular',
  'my-home': 'Rumah Saya', preferences: 'Pengaturan',
  online: 'Daring', offline: 'Luring', secured: 'Aman', indoor: 'Dalam ruang', humidity: 'Kelembapan', notifications: 'Notifikasi',
  markAll: 'Tandai semua dibaca', simulated: 'Simulasi', sos: 'SOS', welcomeBack: 'Selamat datang kembali', prototype: 'Prototipe · semua perangkat dan data disimulasikan',
  morning: 'Selamat pagi', afternoon: 'Selamat siang', evening: 'Selamat sore', night: 'Selamat malam',
}

export type TKey = keyof Dict
export function useT() {
  const lang = useEvora(s => s.settings.language)
  const dict = lang === 'id' ? id : en
  return (k: TKey | Route) => dict[k as TKey] ?? k
}

export function greetingKey(): TKey {
  const h = new Date().getHours()
  return h < 11 ? 'morning' : h < 15 ? 'afternoon' : h < 19 ? 'evening' : 'night'
}
