import { cn } from '@/lib/cn'
import type { OfferStatus } from '@/types'

const STYLES: Record<OfferStatus, { label: string; className: string }> = {
  pending: { label: 'Waiting', className: 'bg-butter-100 text-butter-700' },
  accepted: { label: 'Accepted', className: 'bg-iris-100 text-iris-800' },
  completed: { label: 'Swapped', className: 'bg-mint-100 text-mint-600' },
  declined: { label: 'Declined', className: 'bg-[#eeebf4] text-muted' },
  withdrawn: { label: 'Withdrawn', className: 'bg-[#eeebf4] text-muted' },
  cancelled: { label: 'Called off', className: 'bg-[#eeebf4] text-muted' },
}

export function StatusPill({ status, className }: { status: OfferStatus; className?: string }) {
  const style = STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[12px] font-semibold',
        style.className,
        className,
      )}
    >
      {style.label}
    </span>
  )
}

export const isClosed = (status: OfferStatus) => ['declined', 'withdrawn', 'cancelled'].includes(status)
