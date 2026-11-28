import { Link } from 'react-router'
import { ArrowsLeftRightIcon, PackageIcon } from '@phosphor-icons/react'
import { StatusPill, isClosed } from '@/components/trade/StatusPill'
import { isUnread } from '@/services/offers'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { ItemSnapshot, Offer } from '@/types'

function Thumb({ item, className }: { item: ItemSnapshot; className?: string }) {
  return item.image ? (
    <img src={item.image} alt="" className={cn('size-12 rounded-[14px] object-cover ring-[3px] ring-surface', className)} />
  ) : (
    <span className={cn('flex size-12 items-center justify-center rounded-[14px] bg-apricot-100 text-apricot-700 ring-[3px] ring-surface', className)}>
      <PackageIcon size={22} weight="duotone" />
    </span>
  )
}

export function PairThumbs({ offer }: { offer: Offer }) {
  return (
    <span className="relative flex shrink-0 items-center">
      <Thumb item={offer.listing} />
      <span className="z-10 -mx-2.5 flex size-6 items-center justify-center rounded-full bg-ink text-white ring-2 ring-surface">
        <ArrowsLeftRightIcon size={12} weight="bold" />
      </span>
      <Thumb item={offer.offered} />
    </span>
  )
}

export function TradeRow({ offer, uid }: { offer: Offer; uid: string }) {
  const incoming = offer.ownerId === uid
  const other = incoming ? offer.from : offer.owner
  const unread = isUnread(offer, uid)
  const closed = isClosed(offer.status)

  const preview = offer.lastMessage
    ? `${offer.lastMessage.senderId === uid ? 'You: ' : ''}${offer.lastMessage.text}`
    : incoming
      ? `${other.name} offers ${offer.offered.title}`
      : `You offered ${offer.offered.title}`

  return (
    <Link
      to={`/trades/${offer.id}`}
      viewTransition
      className={cn(
        'lift flex items-center gap-3 rounded-[22px] bg-surface p-3 ring-1 ring-line',
        closed && 'opacity-70',
      )}
    >
      <PairThumbs offer={offer} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={cn('truncate text-[15px]', unread ? 'font-bold' : 'font-semibold')}>{offer.listing.title}</p>
          <span className="ml-auto shrink-0 text-[12px] text-faint">{timeAgo(offer.updatedAt)}</span>
        </div>
        <p className={cn('truncate text-[13.5px]', unread ? 'font-semibold text-ink' : 'text-muted')}>{preview}</p>
        <div className="mt-1 flex items-center gap-2">
          <StatusPill status={offer.status} />
          <span className="truncate text-[12px] text-faint">with {other.name}</span>
          {unread && <span className="ml-auto size-2.5 shrink-0 rounded-full bg-apricot-500" aria-label="New" />}
        </div>
      </div>
    </Link>
  )
}
