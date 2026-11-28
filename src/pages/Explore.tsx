import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowDownIcon, CaretDownIcon, MagnifyingGlassIcon, MapPinIcon, PackageIcon, PlusIcon, XIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useFeed } from '@/hooks/useFeed'
import { CategoryRail } from '@/components/listing/CategoryRail'
import { CitySheet } from '@/components/listing/CitySheet'
import { ListingCard, ListingCardSkeleton, ListingGrid } from '@/components/listing/ListingCard'
import { SwapSentence } from '@/components/listing/SwapSentence'
import { HAVE_TICKETS, TicketMarquee, WANT_TICKETS } from '@/components/listing/TicketMarquee'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { CATEGORY_BY_ID, CATEGORY_IDS } from '@/lib/constants'
import { firstName } from '@/lib/format'
import { tokenize } from '@/lib/keywords'
import type { CategoryId } from '@/types'

export default function Explore() {
  const { user, profile } = useAuth()
  const [params, setParams] = useSearchParams()
  const [citySheet, setCitySheet] = useState(false)

  const rawCat = params.get('cat')
  const category = rawCat && (CATEGORY_IDS as string[]).includes(rawCat) ? (rawCat as CategoryId) : null
  const city = params.get('city')
  const search = params.get('q') ?? ''
  const have = params.get('have') ?? ''
  const haveTokens = tokenize(have)
  const [draft, setDraft] = useState(search)

  useEffect(() => setDraft(search), [search])

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (draft.trim() !== search) update({ q: draft.trim() || null })
    }, 380)
    return () => window.clearTimeout(id)
  }, [draft])

  function update(patch: Record<string, string | null>) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(patch)) {
          if (v) next.set(k, v)
          else next.delete(k)
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  const feed = useFeed({ category, city, search })
  const visible = feed.items.filter((l) => l.ownerId !== user?.uid)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = sentinel.current
    if (!node || !feed.hasMore) return
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && feed.loadMore(), {
      rootMargin: '600px',
    })
    io.observe(node)
    return () => io.disconnect()
  }, [feed.hasMore, feed.loadMore])

  const heading = search
    ? `Results for “${search}”`
    : category
      ? CATEGORY_BY_ID[category].label
      : city
        ? `Fresh in ${city}`
        : 'Fresh on Zwyp'

  return (
    <div className="pb-tab">
      {!user && (
        <Intro
          onSentence={(h, w) => {
            setDraft(w)
            update({ q: w || null, have: h || null })
            requestAnimationFrame(() => document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
          }}
        />
      )}

      <section className="wrap pt-5 md:pt-8" aria-labelledby="feed-title">
        {user && (
          <div className="mb-5 animate-rise">
            <p className="text-[15px] text-muted">Hi {firstName(profile?.name ?? 'there')},</p>
            <h1 className="text-[30px] font-semibold md:text-[40px]">What are you swapping today?</h1>
          </div>
        )}

        <div id="browse" className="flex scroll-mt-24 gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search items</span>
            <MagnifyingGlassIcon
              size={20}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search a cycle, camera, books…"
              enterKeyHint="search"
              className="field h-[52px] rounded-full pr-12 pl-12 shadow-soft"
            />
            {draft && (
              <button
                type="button"
                onClick={() => setDraft('')}
                aria-label="Clear search"
                className="press absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-iris-50"
              >
                <XIcon size={16} weight="bold" />
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={() => setCitySheet(true)}
            className="press flex h-[52px] shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-line bg-surface px-4 text-[14px] font-semibold shadow-soft hover:border-line-strong"
          >
            <MapPinIcon size={18} weight="fill" className="text-apricot-500" />
            <span className="max-w-[92px] truncate sm:max-w-none">{city ?? 'All cities'}</span>
            <CaretDownIcon size={14} weight="bold" className="text-muted" />
          </button>
        </div>

        <div className="mt-3">
          <CategoryRail value={category} onChange={(c) => update({ cat: c })} />
        </div>

        <div className="mt-6 mb-4 flex items-end justify-between gap-4">
          <h2 id="feed-title" className="text-[22px] font-semibold md:text-[26px]">
            {heading}
          </h2>
          {(category || city || search) && (
            <button
              type="button"
              onClick={() => {
                setDraft('')
                setParams(new URLSearchParams(), { replace: true })
              }}
              className="press shrink-0 rounded-full px-3 py-2 text-[14px] font-semibold text-iris-700 hover:bg-iris-50"
            >
              Clear filters
            </button>
          )}
        </div>

        {feed.error ? (
          <EmptyState
            icon={PackageIcon}
            title="Could not load items"
            body="Check your connection and try again."
            action={<Button variant="secondary" onClick={() => location.reload()}>Try again</Button>}
          />
        ) : feed.loading ? (
          <ListingGrid>
            {Array.from({ length: 8 }, (_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </ListingGrid>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={PackageIcon}
            title={search || category || city ? 'Nothing matches yet' : 'The shelf is empty'}
            body={
              search || category || city
                ? 'Try another word or widen the city. New items arrive every day.'
                : 'Be the first to put something up for a swap.'
            }
            action={
              <ButtonLink to="/post" icon={<PlusIcon size={18} weight="bold" />}>
                Post an item
              </ButtonLink>
            }
          />
        ) : (
          <>
            <ListingGrid>
              {visible.map((listing, i) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  priority={i < 4}
                  ribbon={
                    haveTokens.length > 0 && listing.wantKeywords.some((k) => haveTokens.includes(k)) ? (
                      <p className="truncate rounded-full bg-iris-600 px-2 py-0.5 text-[11.5px] font-semibold text-white">
                        Wants your {have}
                      </p>
                    ) : undefined
                  }
                />
              ))}
            </ListingGrid>
            <div ref={sentinel} className="flex justify-center pt-8">
              {feed.loadingMore && <Spinner className="text-iris-500" />}
              {!feed.loadingMore && feed.hasMore && (
                <Button variant="secondary" onClick={feed.loadMore} icon={<ArrowDownIcon size={16} weight="bold" />}>
                  Show more
                </Button>
              )}
            </div>
          </>
        )}
      </section>

      <CitySheet open={citySheet} value={city} onClose={() => setCitySheet(false)} onChange={(c) => update({ city: c })} />
    </div>
  )
}

function Intro({ onSentence }: { onSentence: (have: string, want: string) => void }) {
  const [paused, setPaused] = useState(false)
  return (
    <section
      className="relative flex flex-col justify-center gap-8 overflow-hidden border-b border-line/70 py-8 md:min-h-[calc(100dvh-var(--top-h))] md:gap-12 md:py-10"
      aria-labelledby="intro-title"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_40%_at_50%_45%,#efe9ff_0%,transparent_75%)]" />
      <TicketMarquee tickets={HAVE_TICKETS} kind="have" paused={paused} />

      <div className="wrap animate-rise">
        <h1 id="intro-title" className="mb-6 flex items-center justify-center gap-2 text-center font-sans text-[14px] font-semibold tracking-normal text-ink-soft">
          <span className="size-2 rounded-full bg-apricot-500" />
          Zwyp is a barter site for Indian cities. Nobody pays.
        </h1>
        <SwapSentence onSubmit={onSentence} />
        <p className="mt-5 text-center text-[14px] text-muted">
          Or{' '}
          <Link to="/signup" viewTransition className="font-semibold text-iris-700 underline decoration-iris-200 decoration-2 underline-offset-4 hover:decoration-iris-500">
            post what you have
          </Link>{' '}
          and let offers come to you.
        </p>
      </div>

      <TicketMarquee tickets={WANT_TICKETS} kind="want" reverse paused={paused} />

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="press absolute right-3 bottom-3 rounded-full px-3 py-2 text-[12px] font-semibold text-muted hover:bg-iris-50 hover:text-ink md:right-6"
      >
        {paused ? 'Play motion' : 'Pause motion'}
      </button>
    </section>
  )
}
