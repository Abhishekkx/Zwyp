import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useParams } from 'react-router'
import { HeartIcon, MapPinIcon, PackageIcon, PencilSimpleIcon, PlusIcon, SealCheckIcon, SignOutIcon, UserIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useSaved } from '@/providers/SavedProvider'
import { fetchListingsByIds, fetchUserListings, watchUserListings } from '@/services/listings'
import { getProfile } from '@/services/users'
import { rememberListings } from '@/lib/listingCache'
import { ListingCard, ListingCardSkeleton, ListingGrid } from '@/components/listing/ListingCard'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Segmented } from '@/components/ui/Segmented'
import { PageSpinner } from '@/components/ui/Spinner'
import { memberSince } from '@/lib/format'
import type { Listing, UserProfile } from '@/types'

type Tab = 'active' | 'swapped' | 'saved'

export function MyProfile() {
  const { user, profile, signOut } = useAuth()
  const { ids } = useSaved()
  const [listings, setListings] = useState<Listing[] | null>(null)
  const [saved, setSaved] = useState<Listing[] | null>(null)
  const [tab, setTab] = useState<Tab>('active')

  useEffect(() => {
    if (!user) return
    return watchUserListings(
      user.uid,
      (list) => {
        rememberListings(list)
        setListings(list)
      },
      () => setListings([]),
    )
  }, [user])

  const idsKey = ids.join(',')
  useEffect(() => {
    if (tab !== 'saved') return
    if (!idsKey) return setSaved([])
    fetchListingsByIds(idsKey.split(',')).then(
      (list) => {
        rememberListings(list)
        setSaved(list)
      },
      () => setSaved([]),
    )
  }, [tab, idsKey])

  if (!profile) return <PageSpinner />

  return (
    <ProfileLayout
      profile={profile}
      listings={listings}
      actions={
        <div className="flex flex-wrap gap-2">
          <ButtonLink to="/me/edit" variant="secondary" size="sm" icon={<PencilSimpleIcon size={16} weight="bold" />}>
            Edit profile
          </ButtonLink>
          <Button variant="ghost" size="sm" onClick={signOut} icon={<SignOutIcon size={16} weight="bold" />}>
            Log out
          </Button>
        </div>
      }
      tab={tab}
      onTab={setTab}
      tabs={['active', 'swapped', 'saved']}
      saved={saved}
      own
    />
  )
}

export function PublicProfile() {
  const { uid } = useParams()
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined)
  const [listings, setListings] = useState<Listing[] | null>(null)
  const [tab, setTab] = useState<Tab>('active')

  useEffect(() => {
    if (!uid) return
    getProfile(uid).then(setProfile, () => setProfile(null))
    fetchUserListings(uid).then(
      (list) => {
        rememberListings(list)
        setListings(list)
      },
      () => setListings([]),
    )
  }, [uid])

  if (user && uid === user.uid) return <Navigate to="/me" replace />
  if (profile === undefined) return <PageSpinner />
  if (profile === null) {
    return (
      <div className="wrap pt-10">
        <EmptyState icon={UserIcon} title="Member not found" body="This profile does not exist anymore." action={<ButtonLink to="/">Back to Explore</ButtonLink>} />
      </div>
    )
  }

  return <ProfileLayout profile={profile} listings={listings} tab={tab} onTab={setTab} tabs={['active', 'swapped']} saved={null} />
}

interface LayoutProps {
  profile: UserProfile
  listings: Listing[] | null
  saved: Listing[] | null
  actions?: ReactNode
  tab: Tab
  onTab: (tab: Tab) => void
  tabs: Tab[]
  own?: boolean
}

function ProfileLayout({ profile, listings, saved, actions, tab, onTab, tabs, own }: LayoutProps) {
  const active = listings?.filter((l) => l.status === 'active') ?? []
  const swapped = listings?.filter((l) => l.status === 'swapped') ?? []
  const labels: Record<Tab, string> = { active: 'On offer', swapped: 'Swapped', saved: 'Saved' }
  const shown = tab === 'active' ? active : tab === 'swapped' ? swapped : (saved ?? [])
  const loading = tab === 'saved' ? saved === null : listings === null

  return (
    <div className="wrap pb-tab pt-5 md:pt-8">
      <section className="relative overflow-hidden rounded-[28px] bg-surface p-5 ring-1 ring-line sm:p-7">
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-iris-100/70 blur-2xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 right-24 size-56 rounded-full bg-apricot-100/80 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={profile.name} src={profile.photoURL} size={88} className="ring-4 ring-paper" />
          <div className="min-w-0 flex-1">
            <h1 className="text-[28px] font-semibold md:text-[34px]">{profile.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted">
              {profile.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon size={15} weight="fill" className="text-apricot-500" />
                  {profile.city}
                </span>
              )}
              <span>{memberSince(profile.createdAt)}</span>
            </p>
            {profile.bio && <p className="mt-3 max-w-[560px] text-[15px] text-ink-soft">{profile.bio}</p>}
          </div>
          <dl className="flex gap-2">
            <Stat label="On offer" value={listings ? active.length : '–'} />
            <Stat label="Swaps" value={profile.swapCount} />
          </dl>
        </div>
        {actions && <div className="relative mt-5">{actions}</div>}
      </section>

      <Segmented
        label="Items"
        className="mt-6 max-w-[460px]"
        value={tab}
        onChange={onTab}
        options={tabs.map((t) => ({ value: t, label: labels[t] }))}
      />

      <div className="mt-5">
        {loading ? (
          <ListingGrid>
            {Array.from({ length: 4 }, (_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </ListingGrid>
        ) : shown.length === 0 ? (
          tab === 'active' ? (
            <EmptyState
              icon={PackageIcon}
              title={own ? 'Nothing on offer' : 'Nothing on offer right now'}
              body={own ? 'Post something you don’t use and see what people offer.' : 'Check back later.'}
              action={own ? <ButtonLink to="/post" icon={<PlusIcon size={18} weight="bold" />}>Post an item</ButtonLink> : undefined}
            />
          ) : tab === 'swapped' ? (
            <EmptyState icon={SealCheckIcon} title="No swaps yet" body={own ? 'Finished swaps show up here.' : undefined} />
          ) : (
            <EmptyState icon={HeartIcon} title="Nothing saved" body="Tap the heart on any item to keep it here." />
          )
        ) : (
          <ListingGrid>
            {shown.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </ListingGrid>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="min-w-[92px] rounded-[18px] bg-paper px-4 py-3 ring-1 ring-line">
      <dt className="text-[12px] font-semibold text-muted">{label}</dt>
      <dd className="font-display text-[26px] leading-none font-semibold">{value}</dd>
    </div>
  )
}
