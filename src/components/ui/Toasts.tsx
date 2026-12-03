import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, AlertTriangle, ShieldAlert, X } from 'lucide-react'
import { useToast } from '../../store/useToast'
import { cx } from '../../lib/format'

export function Toasts() {
  const { toasts, dismiss } = useToast()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:right-6 lg:left-auto lg:items-end" aria-live="polite">
      <AnimatePresence>
        {toasts.map(t => {
          const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'warning' ? AlertTriangle : t.tone === 'danger' ? ShieldAlert : Info
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-cream-300 bg-white/95 p-3.5 pr-2 shadow-lift backdrop-blur"
            >
              <Icon size={19} className={cx('mt-0.5 shrink-0', t.tone === 'success' ? 'text-forest-500' : t.tone === 'warning' ? 'text-gold-600' : t.tone === 'danger' ? 'text-[#B3261E]' : 'text-burgundy')} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-charcoal">{t.title}</p>
                {t.body && <p className="mt-0.5 text-[13px] text-charcoal-500">{t.body}</p>}
              </div>
              <button aria-label="Dismiss" onClick={() => dismiss(t.id)} className="grid h-7 w-7 place-items-center rounded-lg text-charcoal-400 hover:bg-cream-100"><X size={14} /></button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
