import { cn } from '@/lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#6743e3" />
      <path d="M32 18v4c0 5.5-4.5 10-10 10h-4z" fill="#ffb38e" />
      <path
        d="M8.5 10.5H22.5L9.5 21.5H23.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.5 7.5 8.5 10.5l3 3M20.5 18.5l3 3-3 3" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span className="font-display text-[22px] font-bold tracking-[-0.04em] text-ink">zwyp</span>
    </span>
  )
}
