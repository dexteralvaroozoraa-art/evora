import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cx } from '../../lib/format'
import { Button } from './primitives'

export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', tone }: {
  open: boolean; onClose: () => void; title?: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl'; tone?: 'danger'
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-charcoal/45 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            className={cx(
              'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-lift sm:rounded-3xl',
              size === 'sm' && 'sm:max-w-md', size === 'md' && 'sm:max-w-lg', size === 'lg' && 'sm:max-w-2xl', size === 'xl' && 'sm:max-w-4xl',
              tone === 'danger' && 'ring-1 ring-[#F6C9C4]',
            )}
            initial={{ y: 28, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 340 }}
          >
            {(title || subtitle) && (
              <div className="flex items-start justify-between gap-4 border-b border-cream-300/70 px-6 pb-4 pt-5">
                <div className="min-w-0">
                  {title && <h2 className="text-lg font-bold tracking-tight text-charcoal">{title}</h2>}
                  {subtitle && <p className="mt-0.5 text-[13px] text-charcoal-500">{subtitle}</p>}
                </div>
                <button type="button" aria-label="Close" onClick={onClose} className="-mr-2 grid h-10 w-10 shrink-0 place-items-center rounded-xl text-charcoal-500 hover:bg-cream-100 hover:text-charcoal">
                  <X size={18} />
                </button>
              </div>
            )}
            <div className="overflow-y-auto px-6 py-5">{children}</div>
            {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-cream-300/70 bg-cream-50 px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, body, confirmLabel = 'Confirm', tone = 'primary', icon }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: ReactNode; confirmLabel?: string; tone?: 'primary' | 'danger'; icon?: ReactNode
}) {
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="pt-2 text-center">
        {icon && <div className={cx('mx-auto grid h-14 w-14 place-items-center rounded-2xl', tone === 'danger' ? 'bg-[#FDECEA] text-[#B3261E]' : 'bg-burgundy-50 text-burgundy')}>{icon}</div>}
        <h2 className="mt-4 text-lg font-bold text-charcoal">{title}</h2>
        <div className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-charcoal-500">{body}</div>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  )
}
