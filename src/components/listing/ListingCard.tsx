import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowsLeftRightIcon, HeartIcon, SealCheckIcon } from '@phosphor-icons/react'
import { useSaved } from '@/providers/SavedProvider'
import { rememberListings } from '@/lib/listingCache'
import { CATEGORY_BY_ID } from '@/lib/constants'
import { TONES } from '@/lib/tones'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { Listing } from '@/types'

export const HERO_TRANSITION = 'listing-hero'

interface ListingCardProps {
  listing: Listing
  ribbon?: ReactNode
  priority?: boolean
}

export function ListingCard({ listing, ribbon, priority }: ListingCardProps) {
  const { isSaved, toggle } = useSaved()
  const saved = isSaved(listing.id)
  const category = CATEGORY_BY_ID[listing.category]
  const tone = TONES[category.tone]
  const cover = listing.images[0]

  const onOpen = (e: MouseEvent<HTMLAnchorElement>) => {
    rememberListings([listing])
    const img = e.currentTarget.querySelector('img')
    if (img) img.style.viewTransitionName = HERO_TRANSITION
  }

  return (
    <article className="zoom-host lift group relative flex flex-col rounded-card bg-surface p-1.5 shadow-soft ring-1 ring-line/70">
      <Link to={`/item/${listing.id}`} viewTransition onClick={onOpen} className="flex flex-1 flex-col rounded-[18px]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[17px] bg-iris-50">
          {cover && (
            <img
              src={cover.thumbUrl}
              alt={listing.title}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="zoom size-full object-cover"
            />
          )}
          <span
            className={cn(
              'absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full py-1 pr-2.5 pl-1.5 text-[11.5px] font-semibold backdrop-blur-md',
              tone.soft,
              tone.ink,
            )}
          >
            <category.icon size={14} weight="bold" />
            {category.short}
          </span>
          {listing.status === 'swapped' && (
            <span className="absolute inset-0 flex items-center justify-center bg-ink/45 backdrop-blur-[1px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink">
                <SealCheckIcon size={16} weight="fill" className="text-mint-600" />
                Swapped
              </span>
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 px-2 pt-2.5 pb-1.5">
          {ribbon}
          <div className="min-w-0">
            <h3 className="truncate font-sans text-[15px] leading-snug font-semibold tracking-normal">{listing.title}</h3>
            <p className="truncate text-[12.5px] text-muted">
              {listing.city} · {timeAgo(listing.createdAt)}
            </p>
          </div>
          <p className="ticket mt-auto flex items-center gap-1.5 rounded-[10px] px-2 py-1.5 text-[12.5px] text-apricot-700">
            <ArrowsLeftRightIcon size={14} weight="bold" className="shrink-0" />
            <span className="truncate">
              {listing.openToAnything ? (
                'Open to offers'
              ) : (
                <>
                  <span className="font-semibold">Wants</span> {listing.wants || wantCategoryText(listing)}
                </>
              )}
            </span>
          </p>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggle(listing.id)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
        className="press absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-white/85 text-ink shadow-soft backdrop-blur-md hover:bg-white"
      >
        <HeartIcon size={19} weight={saved ? 'fill' : 'bold'} className={cn(saved && 'text-rose-600')} />
      </button>
    </article>
  )
}

function wantCategoryText(listing: Listing) {
  return listing.wantCategories.map((id) => CATEGORY_BY_ID[id].short.toLowerCase()).join(', ')
}

export function ListingCardSkeleton() {
  return (
    <div className="rounded-card bg-surface p-1.5 ring-1 ring-line/70" aria-hidden="true">
      <div className="skeleton aspect-[4/5] rounded-[17px]" />
      <div className="space-y-2 px-2 pt-3 pb-2">
        <div className="skeleton h-4 w-3/4 rounded-full" />
        <div className="skeleton h-3 w-1/2 rounded-full" />
        <div className="skeleton h-7 rounded-[10px]" />
      </div>
    </div>
  )
}

export function ListingGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4', className)}>{children}</div>
  )
}
