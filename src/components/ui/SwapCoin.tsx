import { ArrowsLeftRightIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

export function SwapCoin({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border-[3px] border-paper bg-ink text-white shadow-soft',
        className,
      )}
    >
      <ArrowsLeftRightIcon weight="bold" className="spin" size={Math.round(size * 0.45)} />
    </span>
  )
}
