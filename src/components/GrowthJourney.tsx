import { ArrowRight } from 'lucide-react'
import { GROWTH_STAGES } from '../data/ecosystem'
import { FloorPlan } from './FloorPlan'
import { cx } from '../lib/format'

/** Visual "Start Small. Grow Home." journey: 36 → 45 → 60 m². */
export function GrowthJourney({ current = 1, onSelect, selected }: { current?: number; onSelect?: (stage: number) => void; selected?: number }) {
  return (
    <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
      {GROWTH_STAGES.map((s, i) => {
        const isCurrent = s.stage === current
        const sel = selected === s.stage
        const Wrapper = onSelect ? 'button' : 'div'
        return (
          <div key={s.stage} className="contents">
            <Wrapper
              {...(onSelect ? { onClick: () => onSelect(s.stage), 'aria-pressed': sel, type: 'button' as const } : {})}
              className={cx('flex flex-col rounded-2xl p-4 text-left transition-colors', sel ? 'bg-burgundy-50 outline outline-2 -outline-offset-2 outline-burgundy' : 'bg-cream-100', onSelect && !sel && 'hover:bg-cream-200/70')}
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-gold-700">Stage {s.stage} · {s.year}</span>
                {isCurrent && <span className="rounded-full bg-forest px-2 py-0.5 text-[12px] font-semibold text-white">You are here</span>}
              </div>
              <p className="mt-1 text-[17px] font-bold text-charcoal">{s.size} m² <span className="font-semibold text-charcoal-500">· {s.title}</span></p>
              <div className="my-3 flex h-[150px] items-center justify-center rounded-xl bg-white/80 p-3">
                <FloorPlan modules={s.modules} compact className="h-full w-full" showTerrace={false} />
              </div>
              <p className="text-[12.5px] leading-relaxed text-charcoal-500">{s.desc}</p>
            </Wrapper>
            {i < GROWTH_STAGES.length - 1 && (
              <div className="hidden items-center justify-center md:flex"><ArrowRight size={20} className="text-gold" /></div>
            )}
          </div>
        )
      })}
    </div>
  )
}
