import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowsLeftRightIcon,
  ChatsCircleIcon,
  ExportIcon,
  HeartIcon,
  MapPinIcon,
  PackageIcon,
  PencilSimpleIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useSaved } from '@/providers/SavedProvider'
import { useToast } from '@/providers/ToastProvider'
import { deleteListing, fetchSimilar, setListingStatus, watchListing } from '@/services/listings'
import { fetchOffersForListing, getExistingOffer } from '@/services/offers'
import { getProfile } from '@/services/users'
import { Gallery } from '@/components/listing/Gallery'
import { OfferSheet } from '@/components/listing/OfferSheet'
import { ListingCard } from '@/components/listing/ListingCard'
import { StatusPill } from '@/components/trade/StatusPill'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink, IconButton } from '@/components/ui/Button'
import { ConfirmSheet } from '@/components/ui/ConfirmSheet'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { SwapCoin } from '@/components/ui/SwapCoin'
import { cachedListing, rememberListings } from '@/lib/listingCache'
import { CATEGORY_BY_ID, CONDITION_LABEL } from '@/lib/constants'
import { TONES } from '@/lib/tones'
import { errorMessage, memberSince, timeAgo } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { Listing, Offer, UserProfile } from '@/types'

export default function ListingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { isSaved, toggle } = useSaved()
  const [listing, setListing] = useState<Listing | null>(() => cachedListing(id))
  const [missing, setMissing] = useState(false)
  const [owner, setOwner] = useState<UserProfile | null>(null)
  const [similar, setSimilar] = useState<Listing[]>([])
  const [myOffer, setMyOffer] = useState<Offer | null>(null)
  const [received, setReceived] = useState<Offer[] | null>(null)
  const [offerOpen, setOfferOpen] = useState(false)
  const [confirm, setConfirm] = useState<'delete' | 'swapped' | null>(null)

  useEffect(() => {
    if (!id) return
    setMissing(false)
    return watchListing(
      id,
      (l) => {
        if (l) {
          setListing(l)
          rememberListings([l])
        } else {
          setMissing(true)
        }
      },
      () => setMissing(true),
    )
  }, [id])

  const ownerId = listing?.ownerId
  const isOwner = Boolean(user && ownerId === user.uid)

  useEffect(() => {
    if (!ownerId) return
    getProfile(ownerId).then(setOwner, () => setOwner(null))
  }, [ownerId])

  useEffect(() => {
    if (!listing?.id) return
    fetchSimilar(listing).then(setSimilar, () => setSimilar([]))
  }, [listing?.id])

  useEffect(() => {
    if (!user || !listing || isOwner) return setMyOffer(null)
    getExistingOffer(listing.id, user.uid).then(setMyOffer, () => setMyOffer(null))
  }, [user, listing?.id, isOwner])

  useEffect(() => {
    if (!user || !listing || !isOwner) return setReceived(null)
    fetchOffersForListing(listing.id, user.uid).then(setReceived, () => setReceived([]))
  }, [user, listing?.id, isOwner])

  if (missing && !listing) {
    return (
      <div className="wrap pb-tab pt-10">
        <EmptyState
          icon={PackageIcon}
          title="This item is gone"
          body="The owner may have taken it down. There is plenty more on the shelf."
          action={<ButtonLink to="/">Back to Explore</ButtonLink>}
        />
      </div>
    )
  }
  if (!listing) return <PageSpinner />

  const category = CATEGORY_BY_ID[listing.category]
  const tone = TONES[category.tone]
  const saved = isSaved(listing.id)
  const swapped = listing.status === 'swapped'

  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { viewTransition: true }))

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: listing.title, text: `Swap for ${listing.title} on Zwyp`, url })
      else {
        await navigator.clipboard.writeText(url)
        toast.success('Link copied')
      }
    } catch {
      return
    }
  }

  const onDelete = async () => {
    try {
      await deleteListing(listing)
      toast.success('Item removed')
      navigate('/me', { replace: true, viewTransition: true })
    } catch (e) {
      toast.error(errorMessage(e, 'Could not remove this item.'))
    }
  }

  const onToggleSwapped = async () => {
    try {
      await setListingStatus(listing.id, swapped ? 'active' : 'swapped')
      toast.success(swapped ? 'Back on the shelf' : 'Marked as swapped')
    } catch (e) {
      toast.error(errorMessage(e, 'Could not update this item.'))
    }
  }

  const action = (() => {
    if (isOwner) {
      return (
        <div className="flex gap-2">
          <ButtonLink to={`/item/${listing.id}/edit`} variant="secondary" size="lg" className="flex-1" icon={<PencilSimpleIcon size={18} weight="bold" />}>
            Edit
          </ButtonLink>
          {swapped ? (
            <Button size="lg" className="flex-[1.4]" onClick={onToggleSwapped} icon={<ArrowCounterClockwiseIcon size={18} weight="bold" />}>
              Put back up
            </Button>
          ) : (
            <Button size="lg" variant="dark" className="flex-[1.4]" onClick={() => setConfirm('swapped')} icon={<SealCheckIcon size={18} weight="fill" />}>
              Mark swapped
            </Button>
          )}
        </div>
      )
    }
    if (myOffer) {
      return (
        <ButtonLink to={`/trades/${myOffer.id}`} size="lg" block variant="secondary" icon={<ChatsCircleIcon size={20} weight="bold" />}>
          See your offer <StatusPill status={myOffer.status} className="ml-1" />
        </ButtonLink>
      )
    }
    if (swapped) {
      return (
        <Button size="lg" block disabled>
          Already swapped
        </Button>
      )
    }
    if (!user) {
      return (
        <ButtonLink to={`/login?next=/item/${listing.id}`} size="lg" block icon={<ArrowsLeftRightIcon size={20} weight="bold" />}>
          Log in to offer a swap
        </ButtonLink>
      )
    }
    return (
      <Button size="lg" block onClick={() => setOfferOpen(true)} icon={<ArrowsLeftRightIcon size={20} weight="bold" />}>
        Offer a swap
      </Button>
    )
  })()

  return (
    <div className="pb-[calc(110px+var(--safe-b))] md:pb-16">
      <div className="md:wrap md:pt-6">
        <div className="hidden md:mb-5 md:flex">
          <Button variant="ghost" size="sm" onClick={back} icon={<ArrowLeftIcon size={18} weight="bold" />}>
            Back
          </Button>
        </div>

        <div className="md:grid md:grid-cols-[1.05fr_1fr] md:items-start md:gap-10 lg:gap-14">
          <div className="relative md:sticky md:top-[calc(var(--top-h)+24px)]">
            <Gallery images={listing.images} title={listing.title} />
            <div className="absolute inset-x-0 top-0 flex justify-between p-3 pt-[calc(12px+var(--safe-t))] md:hidden">
              <IconButton label="Go back" tone="glass" onClick={back}>
                <ArrowLeftIcon size={20} weight="bold" />
              </IconButton>
              <div className="flex gap-2">
                <IconButton label="Share" tone="glass" onClick={share}>
                  <ExportIcon size={20} weight="bold" />
                </IconButton>
                <IconButton label={saved ? 'Remove from saved' : 'Save'} tone="glass" aria-pressed={saved} onClick={() => toggle(listing.id)}>
                  <HeartIcon size={20} weight={saved ? 'fill' : 'bold'} className={cn(saved && 'text-rose-600')} />
                </IconButton>
              </div>
            </div>
          </div>

          <div className="relative -mt-7 rounded-t-[28px] bg-paper px-4 pt-6 sm:px-6 md:mt-0 md:rounded-none md:px-0 md:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/?cat=${listing.category}`}
                viewTransition
                className={cn('press inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold', tone.soft, tone.ink)}
              >
                <category.icon size={15} weight="bold" />
                {category.label}
              </Link>
              <span className="inline-flex h-8 items-center rounded-full bg-surface px-3 text-[13px] font-semibold text-ink-soft ring-1 ring-line">
                {CONDITION_LABEL[listing.condition]}
              </span>
              {swapped && (
                <span className="inline-flex h-8 items-center gap-1 rounded-full bg-mint-100 px-3 text-[13px] font-semibold text-mint-600">
                  <SealCheckIcon size={15} weight="fill" />
                  Swapped
                </span>
              )}
            </div>

            <div className="mt-4 flex items-start justify-between gap-4">
              <h1 className="text-[30px] font-semibold md:text-[40px]">{listing.title}</h1>
              <div className="hidden shrink-0 gap-1 md:flex">
                <IconButton label="Share" tone="soft" onClick={share}>
                  <ExportIcon size={20} weight="bold" />
                </IconButton>
                <IconButton label={saved ? 'Remove from saved' : 'Save'} tone="soft" aria-pressed={saved} onClick={() => toggle(listing.id)}>
                  <HeartIcon size={20} weight={saved ? 'fill' : 'bold'} className={cn(saved && 'text-rose-600')} />
                </IconButton>
              </div>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[14px] text-muted">
              <MapPinIcon size={16} weight="fill" className="text-apricot-500" />
              {listing.city} · posted {timeAgo(listing.createdAt)}
            </p>

            <section aria-label="The trade" className="relative mt-6 grid grid-cols-2 gap-2">
              <div className="rounded-[22px] bg-iris-50 p-4 pr-7 ring-1 ring-iris-100">
                <p className="text-[11px] font-bold tracking-[0.12em] text-iris-600 uppercase">Offering</p>
                <p className="mt-1 font-display text-[18px] leading-tight font-semibold">{listing.title}</p>
                <p className="mt-1 text-[13px] text-muted">{CONDITION_LABEL[listing.condition]} condition</p>
              </div>
              <div className="ticket rounded-[22px] p-4 pl-7">
                <p className="text-[11px] font-bold tracking-[0.12em] text-apricot-700 uppercase">Wants</p>
                <p className="mt-1 font-display text-[18px] leading-tight font-semibold">
                  {listing.openToAnything ? 'Open to offers' : listing.wants || 'See categories'}
                </p>
                {listing.wantCategories.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {listing.wantCategories.map((c) => (
                      <span key={c} className="rounded-full bg-surface px-2 py-0.5 text-[12px] font-semibold text-apricot-700">
                        {CATEGORY_BY_ID[c].short}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <SwapCoin size={44} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </section>

            {listing.description && (
              <section className="mt-7" aria-labelledby="about-title">
                <h2 id="about-title" className="text-[18px] font-semibold">
                  About this item
                </h2>
                <p className="mt-2 text-[15px] whitespace-pre-line text-ink-soft">{listing.description}</p>
              </section>
            )}

            <Link
              to={isOwner ? '/me' : `/u/${listing.ownerId}`}
              viewTransition
              className="lift mt-7 flex items-center gap-3 rounded-[22px] bg-surface p-3 pr-4 ring-1 ring-line"
            >
              <Avatar name={listing.owner.name} src={listing.owner.photoURL} size={48} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{isOwner ? 'You' : listing.owner.name}</p>
                <p className="text-[13px] text-muted">
                  {memberSince(owner?.createdAt)}
                  {owner && owner.swapCount > 0 && ` · ${owner.swapCount} swap${owner.swapCount === 1 ? '' : 's'}`}
                </p>
              </div>
              <span className="text-[13px] font-semibold text-iris-700">Profile</span>
            </Link>

            {!isOwner && (
              <p className="mt-4 flex gap-2 text-[13px] text-muted">
                <ShieldCheckIcon size={18} weight="duotone" className="shrink-0 text-mint-600" />
                Chat opens once the owner accepts. Meet in a busy public place and check the item before you hand
                yours over.
              </p>
            )}

            {isOwner && (
              <section className="mt-8" aria-labelledby="offers-title">
                <h2 id="offers-title" className="text-[18px] font-semibold">
                  Offers on this item
                </h2>
                {received === null ? (
                  <div className="skeleton mt-3 h-16 rounded-[18px]" />
                ) : received.length === 0 ? (
                  <p className="mt-2 text-[14px] text-muted">No offers yet. Share the link to get it seen.</p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {received.map((offer) => (
                      <li key={offer.id}>
                        <Link
                          to={`/trades/${offer.id}`}
                          viewTransition
                          className="lift flex items-center gap-3 rounded-[18px] bg-surface p-2.5 pr-3 ring-1 ring-line"
                        >
                          {offer.offered.image ? (
                            <img src={offer.offered.image} alt="" className="size-12 rounded-[12px] object-cover" />
                          ) : (
                            <Avatar name={offer.from.name} src={offer.from.photoURL} size={48} />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold">{offer.offered.title}</p>
                            <p className="truncate text-[13px] text-muted">from {offer.from.name}</p>
                          </div>
                          <StatusPill status={offer.status} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => setConfirm('delete')}
                  className="press mt-6 inline-flex h-11 items-center gap-2 rounded-full px-3 text-[14px] font-semibold text-rose-600 hover:bg-rose-100"
                >
                  <TrashIcon size={18} weight="bold" />
                  Delete this item
                </button>
              </section>
            )}

            <div className="mt-8 hidden md:block">{action}</div>
          </div>
        </div>

        {similar.length > 0 && (
          <section className="mt-12 px-4 sm:px-6 md:px-0" aria-labelledby="similar-title">
            <h2 id="similar-title" className="mb-4 text-[22px] font-semibold">
              More in {category.label.toLowerCase()}
            </h2>
            <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0">
              {similar.slice(0, 8).map((item) => (
                <div key={item.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] md:w-auto">
                  <ListingCard listing={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 pt-3 pb-[calc(12px+var(--safe-b))] backdrop-blur-xl md:hidden">
        {action}
      </div>

      {user && !isOwner && <OfferSheet listing={listing} open={offerOpen} onClose={() => setOfferOpen(false)} />}
      <ConfirmSheet
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        title="Delete this item?"
        body="It disappears from Zwyp along with its photos. Waiting offers on it are declined. This cannot be undone."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={onDelete}
      />
      <ConfirmSheet
        open={confirm === 'swapped'}
        onClose={() => setConfirm(null)}
        title="Swapped it?"
        body="The item leaves Explore and gets a swapped badge. You can put it back up any time."
        confirmLabel="Mark swapped"
        onConfirm={onToggleSwapped}
      />
    </div>
  )
}
