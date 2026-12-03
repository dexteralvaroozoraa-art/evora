import { cx } from '../../lib/format'

// Picked up automatically at build time when the official files are placed in src/assets/brand/.
const files = import.meta.glob('../../assets/brand/evora-logo*.{png,svg,webp,jpg,jpeg}', { eager: true, import: 'default' }) as Record<string, string>
const find = (light: boolean) =>
  Object.entries(files).find(([k]) => (light ? /evora-logo-light\./.test(k) : /evora-logo\.(png|svg|webp|jpe?g)$/.test(k)))?.[1]
const LOGO = find(false)
const LOGO_LIGHT = find(true) ?? LOGO

/**
 * Official EVORA logo slot — the supplied image is shown exactly as provided (object-contain, never recoloured).
 * Until the file exists, a neutral typographic placeholder is shown.
 */
export function Logo({ className, onDark = false, compact = false }: { className?: string; onDark?: boolean; compact?: boolean }) {
  const src = onDark ? LOGO_LIGHT : LOGO
  if (src)
    return (
      // The official file has its own white ground, so it sits on a white plate: never recoloured, cropped or stretched.
      <span className={cx('flex items-center justify-center overflow-hidden rounded-xl bg-white', onDark && 'shadow-[0_1px_0_rgba(255,255,255,0.08),0_8px_24px_-12px_rgba(0,0,0,0.45)]', className ?? 'h-10')}>
        <img src={src} alt="EVORA · Start Small. Grow Home" draggable={false} className="h-full w-auto max-w-full object-contain" />
      </span>
    )
  return (
    <div className={cx('flex items-center gap-2.5', className)} aria-label="EVORA">
      <span className={cx('grid h-9 w-9 place-items-center rounded-xl text-[15px] font-extrabold', onDark ? 'bg-white/10 text-gold' : 'bg-burgundy text-gold')}>E</span>
      {!compact && (
        <span className="leading-none">
          <span className={cx('block text-[17px] font-extrabold tracking-[0.18em]', onDark ? 'text-white' : 'text-burgundy')}>EVORA</span>
          <span className={cx('mt-1 block text-[12px] font-medium', onDark ? 'text-white/75' : 'text-charcoal-400')}>Start Small. Grow Home.</span>
        </span>
      )}
    </div>
  )
}
