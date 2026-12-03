import { useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { ImageOff, FlaskConical } from 'lucide-react'
import { cx } from '../../lib/format'
import { useEvora } from '../../store/useEvora'

/* ───────── Card ───────── */
export function Card({ className, children, as: As = 'div', ...rest }: { className?: string; children: ReactNode; as?: 'div' | 'section' | 'article' } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <As className={cx('rounded-2xl border border-cream-300/70 shadow-card', !/(^|\s)bg-/.test(className ?? '') && 'bg-white', className)} {...rest}>
      {children}
    </As>
  )
}

export function CardHeader({ title, subtitle, action, icon, className }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div className={cx('flex items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cream-100 text-burgundy">{icon}</div>}
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold tracking-tight text-charcoal">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-charcoal-500">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/* ───────── Button ───────── */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'gold' | 'danger' | 'green' | 'dark'
const btnStyles: Record<BtnVariant, string> = {
  primary: 'bg-burgundy text-white hover:bg-wine shadow-sm',
  secondary: 'bg-white text-charcoal border border-cream-300 hover:border-beige hover:bg-cream-50',
  ghost: 'text-charcoal-600 hover:bg-cream-100 hover:text-charcoal',
  gold: 'bg-gold-50 text-gold-700 border border-gold/30 hover:bg-gold-100',
  danger: 'bg-[#B3261E] text-white hover:bg-[#981F19] shadow-sm',
  green: 'bg-forest text-white hover:bg-forest-600 shadow-sm',
  dark: 'bg-charcoal text-white hover:bg-charcoal-700',
}
export function Button({ variant = 'primary', size = 'md', className, children, icon, iconRight, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; icon?: ReactNode; iconRight?: ReactNode }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 active:scale-[0.98]',
        size === 'sm' && 'h-9 px-3 text-[13px]',
        size === 'md' && 'h-11 px-4 text-sm',
        size === 'lg' && 'h-12 px-5 text-[15px]',
        btnStyles[variant],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  )
}

export function IconButton({ label, className, children, active, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'grid h-10 w-10 place-items-center rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
        active ? 'bg-burgundy text-white' : 'text-charcoal-600 hover:bg-cream-100 hover:text-charcoal',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ───────── Badge ───────── */
type Tone = 'neutral' | 'burgundy' | 'green' | 'gold' | 'red' | 'amber' | 'dark'
const badgeTone: Record<Tone, string> = {
  neutral: 'bg-cream-100 text-charcoal-600 border-cream-300',
  burgundy: 'bg-burgundy-50 text-burgundy border-burgundy-100',
  green: 'bg-forest-50 text-forest border-forest-100',
  gold: 'bg-gold-50 text-gold-700 border-gold-100',
  red: 'bg-[#FDECEA] text-[#A3221B] border-[#F6C9C4]',
  amber: 'bg-[#FFF5E0] text-[#8A5A00] border-[#F5DFAE]',
  dark: 'bg-charcoal text-white border-charcoal',
}
export function Badge({ tone = 'neutral', children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[12px] font-semibold', badgeTone[tone], className)}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', tone === 'green' ? 'bg-forest-500' : tone === 'red' ? 'bg-[#C4321F]' : tone === 'amber' ? 'bg-[#D08A00]' : 'bg-current')} />}
      {children}
    </span>
  )
}

/** Marks illustrative / simulated content. Hidden when the user turns badges off in Settings. */
export function SimTag({ label = 'Simulated', className }: { label?: string; className?: string }) {
  const show = useEvora(s => s.settings.app.showSimulationBadges)
  if (!show) return null
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-dashed border-beige bg-cream-50 px-1.5 py-0.5 text-[12px] font-semibold text-charcoal-500', className)} title="Simulated demo data — not a real measurement or service">
      <FlaskConical size={11} /> {label}
    </span>
  )
}

/* ───────── Toggle ───────── */
export function Toggle({ checked, onChange, label, disabled, tone = 'burgundy', size = 'md' }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; tone?: 'burgundy' | 'green'; size?: 'sm' | 'md' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={e => { e.stopPropagation(); onChange(!checked) }}
      className={cx(
        'relative shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:opacity-40',
        size === 'md' ? 'h-7 w-12' : 'h-6 w-10',
        checked ? (tone === 'green' ? 'bg-forest' : 'bg-burgundy') : 'bg-[#DCD2C4]',
      )}
    >
      <span className={cx('absolute top-0.5 rounded-full bg-white shadow transition-all duration-200', size === 'md' ? 'h-6 w-6' : 'h-5 w-5', checked ? (size === 'md' ? 'left-[22px]' : 'left-[18px]') : 'left-0.5')} />
    </button>
  )
}

/* ───────── Slider ───────── */
export function Slider({ value, min, max, step = 1, onChange, label, disabled, className, track }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; label: string; disabled?: boolean; className?: string; track?: string }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <input
      type="range"
      aria-label={label}
      className={cx('evora-range', className)}
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={e => onChange(Number(e.target.value))}
      style={{ ['--pct' as string]: `${pct}%`, ...(track ? { ['--track' as string]: track } : {}) }}
    />
  )
}

/* ───────── Segmented ───────── */
export function Segmented<T extends string>({ value, options, onChange, size = 'md', className, disabled, full }: { value: T; options: { value: T; label: ReactNode; icon?: ReactNode }[]; onChange: (v: T) => void; size?: 'sm' | 'md'; className?: string; disabled?: boolean; full?: boolean }) {
  return (
    <div className={cx(full ? 'flex w-full' : 'inline-flex flex-wrap', 'gap-1 rounded-xl bg-cream-100 p-1', className)} role="radiogroup">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          disabled={disabled}
          onClick={() => onChange(o.value)}
          className={cx(
            'inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-all disabled:opacity-40',
            full && 'min-w-0 flex-1 px-1.5',
            size === 'md' ? 'h-9 px-3.5 text-[13px]' : 'h-8 px-2.5 text-[12px]',
            value === o.value ? 'bg-white text-burgundy shadow-sm' : 'text-charcoal-500 hover:text-charcoal',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ───────── Page header ───────── */
export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 flex flex-wrap items-center gap-2 text-[13px] font-semibold text-gold-700">{eyebrow}</div>}
        <h1 className="text-[28px] font-bold leading-[1.1] tracking-tight text-charcoal sm:text-[34px]" style={{ textWrap: 'balance' }}>{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-charcoal-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ───────── Stat ───────── */
export function Stat({ label, value, unit, icon, hint, tone = 'burgundy', className }: { label: string; value: ReactNode; unit?: string; icon?: ReactNode; hint?: ReactNode; tone?: 'burgundy' | 'green' | 'gold' | 'charcoal'; className?: string }) {
  const toneCls = { burgundy: 'bg-burgundy-50 text-burgundy', green: 'bg-forest-50 text-forest', gold: 'bg-gold-50 text-gold-700', charcoal: 'bg-cream-100 text-charcoal' }[tone]
  return (
    <Card className={cx('p-4 sm:p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-charcoal-500">{label}</span>
        {icon && <span className={cx('grid h-8 w-8 place-items-center rounded-lg', toneCls)}>{icon}</span>}
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-[26px] font-bold leading-none tracking-tight text-charcoal tabular-nums">{value}</span>
        {unit && <span className="text-sm font-semibold text-charcoal-500">{unit}</span>}
      </div>
      {hint && <div className="mt-2 text-[12.5px] text-charcoal-500">{hint}</div>}
    </Card>
  )
}

/* ───────── Image with graceful fallback ───────── */
export function Img({ src, alt, className, overlay }: { src: string; alt: string; className?: string; overlay?: boolean }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={cx(className?.includes('absolute') ? '' : 'relative', 'overflow-hidden bg-gradient-to-br from-beige-200 via-cream-200 to-beige', className)}>
      {!failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <div className="grid h-full w-full place-items-center text-charcoal-400"><ImageOff size={22} /></div>
      )}
      {overlay && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/10 to-transparent" />}
    </div>
  )
}

/* ───────── Empty state ───────── */
export function Empty({ icon, title, body, action }: { icon: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-cream-100 px-6 py-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-burgundy shadow-card">{icon}</div>
      <p className="mt-3 text-[15px] font-semibold text-charcoal">{title}</p>
      {body && <p className="mt-1 max-w-sm text-[13px] text-charcoal-500">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ───────── Form fields ───────── */
export function Field({ label, error, hint, children, required, className }: { label: string; error?: string; hint?: string; children: ReactNode; required?: boolean; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-charcoal-600">
        {label}{required && <span className="text-wine"> *</span>}
      </span>
      {children}
      {error ? <span className="mt-1 block text-[12.5px] font-medium text-[#B3261E]">{error}</span> : hint ? <span className="mt-1 block text-[12.5px] text-charcoal-400">{hint}</span> : null}
    </label>
  )
}

const inputBase = 'w-full rounded-xl border bg-white px-3.5 text-[15px] text-charcoal placeholder:text-charcoal-400 transition focus:outline-none focus:ring-4 focus:ring-gold/20'
export function Input({ invalid, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input className={cx(inputBase, 'h-11', invalid ? 'border-[#D9534F]' : 'border-cream-300 focus:border-gold', className)} {...rest} />
}
export function Select({ invalid, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select className={cx(inputBase, 'h-11 appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236B6366%22%20stroke-width%3D%222.5%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22/%3E%3C/svg%3E")] bg-[length:12px] bg-[right_14px_center] bg-no-repeat pr-9', invalid ? 'border-[#D9534F]' : 'border-cream-300 focus:border-gold', className)} {...rest}>
      {children}
    </select>
  )
}
export function Textarea({ invalid, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea className={cx(inputBase, 'min-h-[96px] py-2.5', invalid ? 'border-[#D9534F]' : 'border-cream-300 focus:border-gold', className)} {...rest} />
}

/* ───────── Progress bar ───────── */
export function Bar({ value, max = 100, tone = 'burgundy', className }: { value: number; max?: number; tone?: 'burgundy' | 'green' | 'gold' | 'red'; className?: string }) {
  const c = { burgundy: 'bg-burgundy', green: 'bg-forest-500', gold: 'bg-gold', red: 'bg-[#C4321F]' }[tone]
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-cream-200', className)}>
      <div className={cx('h-full rounded-full transition-all duration-500', c)} style={{ width: `${Math.min(100, Math.max(0, (value / max) * 100))}%` }} />
    </div>
  )
}

export function Divider({ className }: { className?: string }) {
  return <div className={cx('h-px w-full bg-cream-300/70', className)} />
}
