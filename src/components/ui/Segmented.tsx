import { useId } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'

interface SegmentedProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; badge?: number }[]
  className?: string
  label: string
}

export function Segmented<T extends string>({ value, onChange, options, className, label }: SegmentedProps<T>) {
  const group = useId()
  return (
    <div role="tablist" aria-label={label} className={cn('flex rounded-full bg-iris-50 p-1', className)}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-semibold transition-colors',
              active ? 'text-ink' : 'text-muted hover:text-ink',
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${group}`}
                className="absolute inset-0 rounded-full bg-surface shadow-soft"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{option.label}</span>
            {option.badge ? (
              <span className="relative min-w-5 rounded-full bg-apricot-500 px-1.5 text-[11px] leading-5 text-white">
                {option.badge}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
