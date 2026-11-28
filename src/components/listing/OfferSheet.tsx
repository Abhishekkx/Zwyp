import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { CheckIcon, NotePencilIcon, PaperPlaneTiltIcon, PlusIcon } from '@phosphor-icons/react'
import { Sheet } from '@/components/ui/Sheet'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Spinner } from '@/components/ui/Spinner'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { fetchUserListings } from '@/services/listings'
import { createOffer } from '@/services/offers'
import { LIMITS } from '@/lib/constants'
import { errorMessage } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { Listing } from '@/types'

interface OfferSheetProps {
  listing: Listing
  open: boolean
  onClose: () => void
}

type Choice = { kind: 'listing'; id: string } | { kind: 'custom' } | null

export function OfferSheet({ listing, open, onClose }: OfferSheetProps) {
  const { user, profile } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [mine, setMine] = useState<Listing[] | null>(null)
  const [choice, setChoice] = useState<Choice>(null)
  const [custom, setCustom] = useState('')
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !user || mine) return
    fetchUserListings(user.uid)
      .then((list) => {
        const active = list.filter((l) => l.status === 'active')
        setMine(active)
        if (active.length === 0) setChoice({ kind: 'custom' })
      })
      .catch(() => setMine([]))
  }, [open, user, mine])

  const send = async () => {
    if (!user || !profile) return
    setError(null)
    if (!choice) return setError('Pick something to offer.')
    const offeredListing = choice.kind === 'listing' ? (mine?.find((l) => l.id === choice.id) ?? null) : null
    if (choice.kind === 'custom' && custom.trim().length < 2) return setError('Say what you would give in return.')
    setSending(true)
    try {
      const id = await createOffer({
        listing,
        fromId: user.uid,
        from: { name: profile.name, photoURL: profile.photoURL },
        offeredListing,
        offeredText: custom,
        note,
      })
      toast.success(`Offer sent to ${listing.owner.name}`)
      onClose()
      navigate(`/trades/${id}`, { viewTransition: true })
    } catch (e) {
      setError(errorMessage(e, 'Could not send the offer. Try again.'))
    } finally {
      setSending(false)
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Offer a swap"
      description={`What would you give ${listing.owner.name} for “${listing.title}”?`}
      footer={
        <>
          {error && (
            <p role="alert" className="mb-2 text-[13px] font-medium text-rose-600">
              {error}
            </p>
          )}
          <Button block size="lg" loading={sending} onClick={send} icon={<PaperPlaneTiltIcon size={20} weight="fill" />}>
            Send offer
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <p className="mb-2 text-[14px] font-semibold">From your items</p>
          {mine === null ? (
            <div className="flex justify-center py-8 text-iris-500">
              <Spinner />
            </div>
          ) : (
            <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 py-1 md:-mx-6 md:px-6">
              {mine.map((item) => {
                const active = choice?.kind === 'listing' && choice.id === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChoice({ kind: 'listing', id: item.id })}
                    aria-pressed={active}
                    className={cn(
                      'press relative w-[132px] shrink-0 rounded-[18px] p-1.5 text-left ring-2',
                      active ? 'bg-iris-50 ring-iris-500' : 'bg-surface ring-line hover:ring-line-strong',
                    )}
                  >
                    <img
                      src={item.images[0]?.thumbUrl}
                      alt=""
                      className="aspect-square w-full rounded-[13px] bg-iris-50 object-cover"
                    />
                    <span className="mt-1.5 block truncate px-1 text-[13px] font-semibold">{item.title}</span>
                    {active && (
                      <span className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-iris-600 text-white">
                        <CheckIcon size={14} weight="bold" />
                      </span>
                    )}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => setChoice({ kind: 'custom' })}
                aria-pressed={choice?.kind === 'custom'}
                className={cn(
                  'press flex w-[132px] shrink-0 flex-col items-center justify-center gap-2 rounded-[18px] border-2 border-dashed p-3 text-center text-[13px] font-semibold',
                  choice?.kind === 'custom'
                    ? 'border-iris-500 bg-iris-50 text-iris-800'
                    : 'border-line-strong text-muted hover:text-ink',
                )}
              >
                <NotePencilIcon size={26} weight="duotone" />
                Something not listed
              </button>
            </div>
          )}
          {mine?.length === 0 && (
            <p className="mt-3 text-[13px] text-muted">
              You have no items up yet. Describe what you would give, or{' '}
              <ButtonLink to="/post" variant="ghost" size="sm" className="-ml-2 h-8 px-2 text-iris-700" icon={<PlusIcon size={14} weight="bold" />}>
                post one first
              </ButtonLink>
            </p>
          )}
        </div>

        {choice?.kind === 'custom' && (
          <Field label="What will you give?" count={{ value: custom.length, max: 120 }}>
            <input
              className="field"
              value={custom}
              maxLength={120}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="e.g. A pair of Bluetooth earbuds, barely used"
            />
          </Field>
        )}

        <Field label="Note for the owner" hint="Optional. Condition, timing, where you could meet." count={{ value: note.length, max: LIMITS.note }}>
          <textarea
            className="field min-h-[96px] resize-none"
            value={note}
            maxLength={LIMITS.note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Hi! I can meet near the metro on weekends."
          />
        </Field>
      </div>
    </Sheet>
  )
}
