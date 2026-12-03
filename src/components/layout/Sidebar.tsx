import {
  LayoutDashboard, SlidersHorizontal, Workflow, Zap, ShieldCheck, PencilRuler, Blocks, Wrench, Users, Recycle, House, Settings2, FlaskConical, X,
  type LucideIcon,
} from 'lucide-react'
import { useEvora, useSecurity } from '../../store/useEvora'
import { navigate, useRoute, type Route } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { cx } from '../../lib/format'
import { Logo } from '../ui/Logo'
import { HOME } from '../../data/seed'

export const NAV: { group: 'main' | 'ecosystem' | 'account'; items: { route: Route; icon: LucideIcon; product?: string }[] }[] = [
  { group: 'main', items: [
    { route: 'overview', icon: LayoutDashboard, product: 'EVORA LIVING' },
    { route: 'smart-control', icon: SlidersHorizontal, product: 'EVORA LIVING' },
    { route: 'automation', icon: Workflow, product: 'EVORA LIVING' },
    { route: 'energy', icon: Zap, product: 'EVORA LIVING' },
    { route: 'safety', icon: ShieldCheck, product: 'EVORA ALERT' },
  ] },
  { group: 'ecosystem', items: [
    { route: 'planner', icon: PencilRuler, product: 'EVORA STUDIO' },
    { route: 'expand', icon: Blocks, product: 'EVORA EXPAND' },
    { route: 'care', icon: Wrench, product: 'EVORA CARE' },
    { route: 'community', icon: Users, product: 'EVORA COMMUNITY' },
    { route: 'reuse', icon: Recycle, product: 'EVORA RE:USE' },
  ] },
  { group: 'account', items: [
    { route: 'my-home', icon: House },
    { route: 'preferences', icon: Settings2 },
  ] },
]

export function SidebarContent({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const route = useRoute()
  const t = useT()
  const sec = useSecurity()
  const unread = useEvora(s => s.notices.filter(n => !n.read).length)
  const activeIncidents = useEvora(s => s.incidents.filter(i => i.status === 'Active').length)
  const pendingService = useEvora(s => s.service.filter(x => x.status !== 'Completed').length)
  const online = useEvora(s => s.devices.filter(d => d.online).length)
  const total = useEvora(s => s.devices.length)

  const badgeFor = (r: Route) => (r === 'safety' && activeIncidents ? activeIncidents : r === 'care' && pendingService ? pendingService : r === 'overview' && unread ? unread : 0)

  return (
    <div className="flex h-full flex-col">
      <div className={cx('flex shrink-0 items-center', compact ? 'h-[76px] justify-center px-2' : 'px-4 pb-2 pt-4')}>
        <button onClick={() => { navigate('overview'); onNavigate?.() }} aria-label="EVORA home overview" className={cx('rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold', !compact && 'w-full')}>
          <Logo onDark compact={compact} className={compact ? 'h-9 w-14 px-0.5' : 'h-[92px] w-full px-3'} />
        </button>
      </div>

      <nav className={cx('flex-1 overflow-y-auto pb-4', compact ? 'px-2' : 'px-3.5')} aria-label="Primary">
        {NAV.map(g => (
          <div key={g.group} className="mt-4 first:mt-1">
            {!compact && <p className="mb-1.5 px-3 text-[12px] font-semibold text-white/70">{t(g.group)}</p>}
            {compact && <div className="mx-3 mb-2 h-px bg-white/10" />}
            <ul className="space-y-0.5">
              {g.items.map(({ route: r, icon: Icon, product }) => {
                const active = route === r
                const badge = badgeFor(r)
                return (
                  <li key={r}>
                    <button
                      onClick={() => { navigate(r); onNavigate?.() }}
                      title={compact ? t(r) : product}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'group relative flex w-full items-center gap-3 rounded-xl text-left text-[14px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
                        compact ? 'h-11 justify-center' : 'h-11 px-3',
                        active ? 'bg-white text-burgundy shadow-sm' : 'text-white/75 hover:bg-white/[0.07] hover:text-white',
                      )}
                    >
                      <Icon size={18} className={cx('shrink-0', active ? 'text-wine' : 'text-gold/90 group-hover:text-gold')} strokeWidth={active ? 2.2 : 1.9} />
                      {!compact && <span className="truncate">{t(r)}</span>}
                      {badge > 0 && (
                        <span className={cx('grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[12px] font-bold', active ? 'bg-burgundy text-white' : 'bg-gold text-burgundy-900', compact ? 'absolute right-1 top-1 h-4 min-w-4 text-[12px]' : 'ml-auto')}>
                          {badge}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!compact && (
        <div className="shrink-0 px-3.5 pb-5">
          <button onClick={() => { navigate('my-home'); onNavigate?.() }} className="w-full rounded-2xl bg-white/[0.07] p-3 text-left transition hover:bg-white/[0.11]">
            <div className="flex items-center gap-3">
              <img src={HOME.image} alt="" className="h-11 w-11 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-semibold text-white">{HOME.name}</p>
                <p className="flex items-center gap-1.5 text-[12px] text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7FD39B]" /> {t('online')} · {online}/{total} devices
                </p>
              </div>
            </div>
            <p className={cx('mt-2.5 rounded-lg px-2 py-1 text-[12px] font-semibold', sec.level === 'secured' ? 'bg-forest/60 text-[#BDE5CB]' : sec.level === 'alert' ? 'bg-[#B3261E]/70 text-white' : 'bg-gold/20 text-gold')}>
              Security · {sec.label}
            </p>
          </button>
          <p className="mt-3 flex items-start gap-1.5 px-1 text-[12px] leading-snug text-white/70">
            <FlaskConical size={12} className="mt-px shrink-0" /> {t('prototype')}
          </p>
        </div>
      )}
    </div>
  )
}

export function Sidebar() {
  const compact = useEvora(s => s.settings.app.compactSidebar)
  return (
    <aside className={cx('sticky top-0 hidden h-screen shrink-0 bg-burgundy lg:block', compact ? 'w-[76px]' : 'w-[268px]')}>
      <SidebarContent compact={compact} />
    </aside>
  )
}

export function MobileDrawer() {
  const open = useEvora(s => s.mobileNavOpen)
  const setOpen = useEvora(s => s.setMobileNav)
  return (
    <div className={cx('fixed inset-0 z-[70] lg:hidden', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
      <div className={cx('absolute inset-0 bg-charcoal/50 transition-opacity', open ? 'opacity-100' : 'opacity-0')} onClick={() => setOpen(false)} />
      <div className={cx('absolute inset-y-0 left-0 w-[86%] max-w-[300px] bg-burgundy shadow-lift transition-transform duration-300', open ? 'translate-x-0' : '-translate-x-full')}>
        <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-3 top-5 z-10 grid h-10 w-10 place-items-center rounded-xl text-white/70 hover:bg-white/10">
          <X size={20} />
        </button>
        <SidebarContent onNavigate={() => setOpen(false)} />
      </div>
    </div>
  )
}
