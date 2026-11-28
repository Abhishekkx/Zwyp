import { useEffect, useState } from 'react'
import { ArrowsLeftRightIcon, IntersectIcon, PlusIcon, TargetIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { fetchMatches, fetchUserListings, type Match } from '@/services/listings'
import { rememberListings } from '@/lib/listingCache'
import { ListingCard, ListingCardSkeleton, ListingGrid } from '@/components/listing/ListingCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { Listing } from '@/types'

export default function Matches() {
  const { user } = useAuth()
  const [mine, setMine] = useState<Listing[] | null>(null)
  const [matches, setMatches] = useState<Match[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!user) return
    let alive = true
    fetchUserListings(user.uid)
      .then(async (list) => {
        if (!alive) return
        setMine(list)
        const found = await fetchMatches(user.uid, list)
        if (!alive) return
        rememberListings(found.map((m) => m.listing))
        setMatches(found)
      })
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [user])

  const active = mine?.filter((l) => l.status === 'active') ?? []
  const allOpen = active.length > 0 && active.every((l) => l.openToAnything)
  const twoWay = matches?.filter((m) => m.twoWay) ?? []
  const oneWay = matches?.filter((m) => !m.twoWay) ?? []

  return (
    <div className="wrap pb-tab pt-5 md:pt-8">
      <h1 className="text-[30px] font-semibold md:text-[40px]">Matches</h1>
      <p className="mt-1 max-w-[560px] text-[15px] text-muted">
        Items from people who have what your listings ask for. When they also want what you have, it shows up first.
      </p>

      {error ? (
        <EmptyState icon={IntersectIcon} title="Could not load matches" body="Check your connection and reopen this page." />
      ) : mine === null || (active.length > 0 && !allOpen && matches === null) ? (
        <ListingGrid className="mt-6">
          {Array.from({ length: 4 }, (_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </ListingGrid>
      ) : active.length === 0 ? (
        <EmptyState
          icon={PlusIcon}
          title="Post an item to get matches"
          body="Tell us what you have and what you want. We look for people whose items fit."
          action={<ButtonLink to="/post">Post an item</ButtonLink>}
        />
      ) : allOpen ? (
        <EmptyState
          icon={TargetIcon}
          title="Say what you’re after"
          body="Your items are open to any offer, so there is nothing to match against. Add a want or a category to one of them."
          action={<ButtonLink to={`/item/${active[0].id}/edit`}>Add a want</ButtonLink>}
        />
      ) : matches!.length === 0 ? (
        <EmptyState
          icon={IntersectIcon}
          title="No matches yet"
          body="Nothing fits your wants right now. New items land every day, so check back, or widen what you’d accept."
          action={<ButtonLink to="/" variant="secondary">Browse everything</ButtonLink>}
        />
      ) : (
        <div className="mt-6 flex flex-col gap-10">
          {twoWay.length > 0 && (
            <MatchSection
              title="Both sides fit"
              note="They have what you want, and they want what you have."
              matches={twoWay}
              strong
            />
          )}
          {oneWay.length > 0 && (
            <MatchSection title="They have what you want" note="Make them an offer they can’t refuse." matches={oneWay} />
          )}
        </div>
      )}
    </div>
  )
}

function MatchSection({ title, note, matches, strong }: { title: string; note: string; matches: Match[]; strong?: boolean }) {
  return (
    <section aria-label={title}>
      <div className="mb-4 flex items-center gap-3">
        <span
          className={cn(
            'flex size-10 items-center justify-center rounded-[14px]',
            strong ? 'bg-iris-600 text-white' : 'bg-apricot-100 text-apricot-700',
          )}
        >
          {strong ? <IntersectIcon size={22} weight="bold" /> : <ArrowsLeftRightIcon size={20} weight="bold" />}
        </span>
        <div>
          <h2 className="text-[21px] font-semibold">{title}</h2>
          <p className="text-[14px] text-muted">{note}</p>
        </div>
      </div>
      <ListingGrid>
        {matches.map((m) => (
          <ListingCard
            key={m.listing.id}
            listing={m.listing}
            ribbon={
              <p
                className={cn(
                  'truncate rounded-full px-2 py-0.5 text-[11.5px] font-semibold',
                  strong ? 'bg-iris-100 text-iris-800' : 'bg-iris-50 text-iris-700',
                )}
              >
                For your {m.forItem.title}
              </p>
            }
          />
        ))}
      </ListingGrid>
    </section>
  )
}
