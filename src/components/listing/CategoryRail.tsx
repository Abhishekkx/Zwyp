import { SquaresFourIcon } from '@phosphor-icons/react'
import { CATEGORIES } from '@/lib/constants'
import { TONES } from '@/lib/tones'
import { cn } from '@/lib/cn'
import type { CategoryId } from '@/types'

interface CategoryRailProps {
  value: CategoryId | null
  onChange: (value: CategoryId | null) => void
}

export function CategoryRail({ value, onChange }: CategoryRailProps) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6">
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-pressed={value === null}
        className={cn(
          'press flex h-11 shrink-0 snap-start items-center gap-2 rounded-full border-[1.5px] pr-4 pl-2 text-[14px] font-semibold',
          value === null ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink-soft hover:border-line-strong',
        )}
      >
        <span className={cn('flex size-7 items-center justify-center rounded-full', value === null ? 'bg-white/15' : 'bg-iris-50')}>
          <SquaresFourIcon size={16} weight="bold" />
        </span>
        Everything
      </button>
      {CATEGORIES.map((category) => {
        const active = value === category.id
        const tone = TONES[category.tone]
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onChange(active ? null : category.id)}
            aria-pressed={active}
            className={cn(
              'press flex h-11 shrink-0 snap-start items-center gap-2 rounded-full border-[1.5px] pr-4 pl-2 text-[14px] font-semibold',
              active ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink-soft hover:border-line-strong',
            )}
          >
            <span className={cn('flex size-7 items-center justify-center rounded-full', tone.soft, tone.ink)}>
              <category.icon size={16} weight="bold" />
            </span>
            {category.short}
          </button>
        )
      })}
    </div>
  )
}
