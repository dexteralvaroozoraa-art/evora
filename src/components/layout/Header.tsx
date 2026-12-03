import { useEffect, useRef, useState } from 'react'
import { Bell, Menu, Wifi, Thermometer, ShieldCheck, ShieldAlert, Siren, CheckCheck, Trash2, Info, CheckCircle2, AlertTriangle, CalendarClock } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEvora, useSecurity } from '../../store/useEvora'
import { useUi } from '../../store/useUi'
import { navigate, useRoute } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { cx, formatTemp, timeAgo } from '../../lib/format'
import { Logo } from '../ui/Logo'
import { NAV } from './Sidebar'

export function Header() {
  const route = useRoute()
  const t = useT()
  const setNav = useEvora(s => s.setMobileNav)
  const temp = useEvora(s => s.indoorTemp)
  const unit = useEvora(s => s.settings.tempUnit)
  const profile = useEvora(s => s.profile)
  const sec = useSecurity()
  const openSos = useUi(s => s.openSos)
  const product = NAV.flatMap(g => g.items).find(i => i.route === route)?.product

  return (
    <header className="sticky top-0 z-40 border-b border-cream-300/60 bg-cream-100/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:h-[76px] lg:px-10">
        <button aria-label="Open menu" onClick={() => setNav(true)} className="-ml-1 grid h-10 w-10 place-items-center rounded-xl text-charcoal hover:bg-cream-200 lg:hidden">
          <Menu size={21} />
        </button>
        <button onClick={() => navigate('overview')} aria-label="EVORA home overview" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold lg:hidden"><Logo compact className="h-11 px-1 ring-1 ring-cream-300/70" /></button>

        <div className="hidden min-w-0 lg:block">
          <p className="text-[12px] font-semibold text-gold-700">{product ?? 'EVORA'}</p>
          <p className="truncate text-[15px] font-semibold text-charcoal">{t(route)}</p>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <div className="hidden items-center gap-1.5 md:flex">
            <Chip icon={<Wifi size={14} />} tone="green">{t('online')}</Chip>
            <Chip icon={<Thermometer size={14} />}>{formatTemp(temp, unit)}</Chip>
            <button onClick={() => navigate('safety')} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
              <Chip icon={sec.level === 'secured' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />} tone={sec.level === 'secured' ? 'green' : sec.level === 'alert' ? 'red' : 'gold'}>
                {sec.label}
              </Chip>
            </button>
          </div>

          <Notifications />

          <button
            onClick={() => openSos()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#B3261E] px-3 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#981F19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
            aria-label="Open SOS emergency alert"
          >
            <Siren size={16} /> <span className="hidden sm:inline">{t('sos')}</span>
          </button>

          <button onClick={() => navigate('preferences')} className="ml-1 hidden items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition hover:bg-cream-200 sm:flex" aria-label="Account settings">
            <Avatar name={profile.name} />
            <span className="hidden text-left leading-tight xl:block">
              <span className="block text-[13px] font-semibold text-charcoal">{profile.name}</span>
              <span className="block text-[12px] text-charcoal-500">Homeowner</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold to-[#B98A34] font-bold text-burgundy-900 ring-2 ring-white" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials}
    </span>
  )
}

function Chip({ children, icon, tone = 'neutral' }: { children: React.ReactNode; icon?: React.ReactNode; tone?: 'neutral' | 'green' | 'red' | 'gold' }) {
  return (
    <span className={cx(
      'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold',
      tone === 'green' && 'border-forest-100 bg-white text-forest',
      tone === 'red' && 'border-[#F6C9C4] bg-[#FDECEA] text-[#A3221B]',
      tone === 'gold' && 'border-gold-100 bg-gold-50 text-gold-700',
      tone === 'neutral' && 'border-cream-300 bg-white text-charcoal-600',
    )}>
      {icon}{children}
    </span>
  )
}

function Notifications() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const t = useT()
  const notices = useEvora(s => s.notices)
  const markRead = useEvora(s => s.markRead)
  const clear = useEvora(s => s.clearNotices)
  const unread = notices.filter(n => !n.read).length

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])

  const iconFor = (k: string) =>
    k === 'success' ? <CheckCircle2 size={16} className="text-forest-500" /> :
    k === 'alert' ? <ShieldAlert size={16} className="text-[#B3261E]" /> :
    k === 'warning' ? <AlertTriangle size={16} className="text-gold-600" /> :
    k === 'reminder' ? <CalendarClock size={16} className="text-wine" /> : <Info size={16} className="text-charcoal-500" />

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(o => !o)} aria-label={`${t('notifications')} (${unread} unread)`} className="relative grid h-10 w-10 place-items-center rounded-xl text-charcoal-600 transition hover:bg-cream-200 hover:text-charcoal">
        <Bell size={19} />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-wine px-1 text-[12px] font-bold text-white ring-2 ring-cream-100">{unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.15 }}
            className="fixed inset-x-3 top-[68px] z-50 overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[380px]"
          >
            <div className="flex items-center justify-between border-b border-cream-300/70 px-4 py-3">
              <p className="text-[14px] font-bold text-charcoal">{t('notifications')}</p>
              <div className="flex gap-1">
                <button onClick={() => markRead()} disabled={!unread} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[12px] font-semibold text-burgundy hover:bg-burgundy-50 disabled:opacity-40"><CheckCheck size={14} /> {t('markAll')}</button>
                <button onClick={clear} disabled={!notices.length} aria-label="Clear all notifications" className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-cream-100 disabled:opacity-40"><Trash2 size={14} /></button>
              </div>
            </div>
            <ul className="max-h-[60vh] overflow-y-auto">
              {notices.length === 0 && <li className="px-4 py-10 text-center text-[13px] text-charcoal-500">You're all caught up.</li>}
              {notices.map(n => (
                <li key={n.id}>
                  <button
                    onClick={() => { markRead(n.id); if (n.route) navigate(n.route); setOpen(false) }}
                    className={cx('flex w-full gap-3 border-b border-cream-200 px-4 py-3 text-left transition last:border-0 hover:bg-cream-50', !n.read && 'bg-burgundy-50/40')}
                  >
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cream-100">{iconFor(n.kind)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-[13.5px] font-semibold text-charcoal">{n.title}</span>
                        {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-wine" />}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-charcoal-500">{n.body}</span>
                      <span className="mt-1 block text-[12px] text-charcoal-400">{timeAgo(n.time)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
