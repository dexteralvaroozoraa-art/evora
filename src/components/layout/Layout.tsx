import { useEffect, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { LayoutDashboard, SlidersHorizontal, Workflow, Zap, ShieldCheck, LockOpen } from 'lucide-react'
import { Sidebar, MobileDrawer } from './Sidebar'
import { Header } from './Header'
import { Toasts } from '../ui/Toasts'
import { ConfirmDialog } from '../ui/Modal'
import { SosModal } from '../SosModal'
import { useEvora } from '../../store/useEvora'
import { useUi } from '../../store/useUi'
import { navigate, useRoute, type Route } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { cx } from '../../lib/format'
import { toast } from '../../store/useToast'

const TABS: { route: Route; icon: typeof Zap; short: string }[] = [
  { route: 'overview', icon: LayoutDashboard, short: 'Home' },
  { route: 'smart-control', icon: SlidersHorizontal, short: 'Control' },
  { route: 'automation', icon: Workflow, short: 'Routines' },
  { route: 'energy', icon: Zap, short: 'Energy' },
  { route: 'safety', icon: ShieldCheck, short: 'Safety' },
]

function MobileTabBar() {
  const route = useRoute()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-300 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Quick navigation">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {TABS.map(t => {
          const active = route === t.route
          return (
            <li key={t.route}>
              <button onClick={() => navigate(t.route)} aria-current={active ? 'page' : undefined} className={cx('flex h-16 w-full flex-col items-center justify-center gap-1 text-[12px] font-semibold transition', active ? 'text-burgundy' : 'text-charcoal-400')}>
                <span className={cx('grid h-8 w-12 place-items-center rounded-full transition', active && 'bg-burgundy-50')}><t.icon size={19} strokeWidth={active ? 2.3 : 1.9} /></span>
                {t.short}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function UnlockConfirm() {
  const pending = useUi(s => s.pendingUnlock)
  const request = useUi(s => s.requestUnlock)
  const lock = useEvora(s => s.devices.find(d => d.id === pending))
  const setLock = useEvora(s => s.setLock)
  const mins = useEvora(s => s.settings.security.autoLockMinutes)
  return (
    <ConfirmDialog
      open={!!pending}
      onClose={() => request(null)}
      onConfirm={() => { if (lock) { setLock(lock.id, false); toast(`${lock.name} unlocked`, mins ? `Auto-locks in ${mins} min` : undefined, 'warning') } }}
      title={`Unlock ${lock?.name ?? 'door'}?`}
      body={<>Anyone at the door will be able to enter. {mins ? <>It will lock again automatically after <b>{mins} min</b>.</> : 'Auto-lock is off.'}</>}
      confirmLabel="Unlock"
      icon={<LockOpen size={26} />}
    />
  )
}

/** Background simulation: indoor climate drift + auto-lock. */
function useSimulation() {
  const tick = useEvora(s => s.tickClimate)
  useEffect(() => {
    const a = window.setInterval(tick, 6000)
    const b = window.setInterval(() => {
      const s = useEvora.getState()
      const mins = s.settings.security.autoLockMinutes
      if (!mins) return
      for (const d of s.devices) {
        if (d.type === 'lock' && d.online && !d.locked && Date.now() - d.lastChange > mins * 60_000) {
          s.updateDevice(d.id, { locked: true })
          useEvora.setState(st => ({ lockLog: [{ id: `l_${Date.now()}`, action: 'Auto-locked', by: `Auto-lock (${mins} min)`, time: Date.now() }, ...st.lockLog] }))
          s.log(`${d.name} auto-locked`, 'security')
          toast(`${d.name} auto-locked`)
        }
      }
    }, 10_000)
    return () => { clearInterval(a); clearInterval(b) }
  }, [tick])
}

export function Layout({ children }: { children: ReactNode }) {
  const reduce = useEvora(s => s.settings.app.reduceMotion)
  const lang = useEvora(s => s.settings.language)
  const t = useT()
  const route = useRoute()
  useSimulation()
  useEffect(() => { document.documentElement.lang = lang === 'id' ? 'id' : 'en' }, [lang])
  useEffect(() => { document.title = `${t(route)} · EVORA` }, [route, t])

  return (
    <MotionConfig reducedMotion={reduce ? 'always' : 'user'}>
      <div className={cx('flex min-h-screen bg-cream-100', reduce && 'reduce-motion')}>
        <Sidebar />
        <MobileDrawer />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main id="main" className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pb-14">
            {children}
          </main>
        </div>
        <MobileTabBar />
        <SosModal />
        <UnlockConfirm />
        <Toasts />
      </div>
    </MotionConfig>
  )
}
