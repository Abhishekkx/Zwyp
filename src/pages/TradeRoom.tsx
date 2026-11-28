import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeftIcon,
  ChatsCircleIcon,
  CheckIcon,
  HandshakeIcon,
  HourglassMediumIcon,
  PackageIcon,
  PaperPlaneRightIcon,
  ProhibitIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  XIcon,
} from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import {
  cancelTrade,
  confirmSwap,
  markRead,
  respondToOffer,
  sendMessage,
  watchMessages,
  watchOffer,
  withdrawOffer,
} from '@/services/offers'
import { StatusPill, isClosed } from '@/components/trade/StatusPill'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink, IconButton } from '@/components/ui/Button'
import { ConfirmSheet } from '@/components/ui/ConfirmSheet'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { SwapCoin } from '@/components/ui/SwapCoin'
import { clockTime, errorMessage, firstName } from '@/lib/format'
import { LIMITS } from '@/lib/constants'
import { cn } from '@/lib/cn'
import type { ItemSnapshot, Message, Offer } from '@/types'

type Pending = 'decline' | 'withdraw' | 'cancel' | 'done' | null

export default function TradeRoom() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const uid = user!.uid
  const [offer, setOffer] = useState<Offer | null>(null)
  const [missing, setMissing] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<Pending>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!id) return
    return watchOffer(
      id,
      (o) => (o ? setOffer(o) : setMissing(true)),
      () => setMissing(true),
    )
  }, [id])

  const chatOpen = offer?.status === 'accepted' || offer?.status === 'completed'

  useEffect(() => {
    if (!id || !chatOpen) return
    return watchMessages(id, setMessages, () => setMessages([]))
  }, [id, chatOpen])

  const stamp = offer?.updatedAt?.toMillis()
  useEffect(() => {
    if (!offer || offer.updatedBy === uid) return
    const seen = offer.readAt?.[uid]?.toMillis() ?? 0
    if (seen < (stamp ?? 0)) markRead(offer.id, uid).catch(() => undefined)
  }, [offer, stamp, uid])

  useLayoutEffect(() => {
    const node = scroller.current
    if (node) node.scrollTo({ top: node.scrollHeight, behavior: messages.length > 1 ? 'smooth' : 'auto' })
  }, [messages.length, offer?.status])

  if (missing) {
    return (
      <div className="wrap pt-10">
        <EmptyState
          icon={ChatsCircleIcon}
          title="Trade not found"
          body="It may have been removed, or you are not part of it."
          action={<ButtonLink to="/trades">Back to trades</ButtonLink>}
        />
      </div>
    )
  }
  if (!offer) return <PageSpinner />

  const isOwner = offer.ownerId === uid
  const other = isOwner ? offer.from : offer.owner
  const otherId = isOwner ? offer.fromId : offer.ownerId
  const iConfirmed = Boolean(offer.doneBy?.[uid])
  const theyConfirmed = Boolean(offer.doneBy?.[otherId])

  const run = async (task: () => Promise<void>, success?: string) => {
    setBusy(true)
    try {
      await task()
      if (success) toast.success(success)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const send = async () => {
    const body = text.trim()
    if (!body || sending) return
    setSending(true)
    setText('')
    try {
      await sendMessage(offer.id, uid, body)
    } catch (e) {
      setText(body)
      toast.error(errorMessage(e, 'Message not sent. Try again.'))
    } finally {
      setSending(false)
      textarea.current?.focus()
    }
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(min-width: 768px)').matches) {
      e.preventDefault()
      send()
    }
  }

  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/trades', { viewTransition: true }))

  return (
    <div className="md:wrap md:max-w-[820px] md:py-6">
      <div className="flex h-dvh flex-col bg-paper md:h-[calc(100dvh-var(--top-h)-48px)] md:overflow-hidden md:rounded-[28px] md:bg-surface md:ring-1 md:ring-line">
        <header className="flex shrink-0 items-center gap-2 border-b border-line bg-surface/90 px-2 pt-[var(--safe-t)] backdrop-blur-xl md:px-4">
          <div className="flex h-16 w-full items-center gap-2">
            <IconButton label="Back to trades" onClick={back}>
              <ArrowLeftIcon size={20} weight="bold" />
            </IconButton>
            <Link to={`/u/${otherId}`} viewTransition className="press flex min-w-0 flex-1 items-center gap-2.5 rounded-full py-1 pr-2">
              <Avatar name={other.name} src={other.photoURL} size={40} />
              <span className="min-w-0">
                <span className="block truncate font-semibold">{other.name}</span>
                <span className="block truncate text-[12.5px] text-muted">
                  {isOwner ? 'Wants your item' : 'Owner of the item'}
                </span>
              </span>
            </Link>
            <StatusPill status={offer.status} className="mr-2" />
          </div>
        </header>

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 md:px-6">
          <div className="relative grid grid-cols-2 gap-2">
            <ItemTile item={offer.listing} label={isOwner ? 'Your item' : `${firstName(offer.owner.name)}’s item`} tone="iris" />
            <ItemTile item={offer.offered} label={isOwner ? `${firstName(offer.from.name)} offers` : 'You offer'} tone="apricot" />
            <SwapCoin size={36} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>

          {offer.note && (
            <figure className="mt-5 rounded-[20px] bg-surface p-4 ring-1 ring-line md:bg-paper">
              <figcaption className="mb-1 text-[12px] font-bold tracking-[0.08em] text-faint uppercase">
                Note from {offer.fromId === uid ? 'you' : firstName(offer.from.name)}
              </figcaption>
              <blockquote className="text-[15px] whitespace-pre-line">{offer.note}</blockquote>
            </figure>
          )}

          <StatusBanner offer={offer} isOwner={isOwner} otherName={firstName(other.name)} iConfirmed={iConfirmed} theyConfirmed={theyConfirmed} />

          {chatOpen && (
            <ol className="mt-4 flex flex-col gap-1.5" aria-label="Messages">
              {messages.length === 0 && (
                <li className="py-6 text-center text-[14px] text-muted">Say hi and agree on a time and place.</li>
              )}
              <AnimatePresence initial={false}>
                {messages.map((m, i) => {
                  const mine = m.senderId === uid
                  const tail = messages[i + 1]?.senderId !== m.senderId
                  return (
                    <motion.li
                      key={m.id}
                      layout="position"
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 34 }}
                      className={cn('flex', mine ? 'justify-end' : 'justify-start', tail && 'mb-2')}
                    >
                      <div
                        className={cn(
                          'max-w-[78%] px-3.5 py-2 text-[15px] leading-snug whitespace-pre-wrap break-words',
                          mine ? 'rounded-[20px] bg-iris-600 text-white' : 'rounded-[20px] bg-surface text-ink ring-1 ring-line md:bg-iris-50 md:ring-0',
                          tail && (mine ? 'rounded-br-[6px]' : 'rounded-bl-[6px]'),
                        )}
                      >
                        {m.text}
                        {tail && (
                          <span className={cn('mt-0.5 block text-right text-[11px]', mine ? 'text-white/70' : 'text-faint')}>
                            {clockTime(m.createdAt) || 'Sending…'}
                          </span>
                        )}
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
          )}
        </div>

        <footer className="shrink-0 border-t border-line bg-surface px-3 pt-3 pb-[calc(12px+var(--safe-b))] md:px-5 md:pb-4">
          {offer.status === 'pending' && isOwner && (
            <div className="flex gap-2">
              <Button variant="secondary" size="lg" className="flex-1" disabled={busy} onClick={() => setPending('decline')} icon={<XIcon size={18} weight="bold" />}>
                Decline
              </Button>
              <Button
                size="lg"
                className="flex-[1.5]"
                loading={busy}
                onClick={() => run(() => respondToOffer(offer, uid, true), 'Offer accepted. Chat is open.')}
                icon={<CheckIcon size={18} weight="bold" />}
              >
                Accept offer
              </Button>
            </div>
          )}

          {offer.status === 'pending' && !isOwner && (
            <Button variant="secondary" size="lg" block disabled={busy} onClick={() => setPending('withdraw')}>
              Withdraw offer
            </Button>
          )}

          {chatOpen && (
            <>
              {offer.status === 'accepted' && (
                <div className="mb-3 flex gap-2">
                  <Button
                    variant={iConfirmed ? 'soft' : 'dark'}
                    size="sm"
                    className="flex-1"
                    disabled={iConfirmed || busy}
                    onClick={() => setPending('done')}
                    icon={<HandshakeIcon size={18} weight="bold" />}
                  >
                    {iConfirmed ? 'You confirmed' : 'We swapped'}
                  </Button>
                  {!iConfirmed && (
                    <Button variant="ghost" size="sm" disabled={busy} onClick={() => setPending('cancel')}>
                      Call it off
                    </Button>
                  )}
                </div>
              )}
              <form
                className="flex items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  send()
                }}
              >
                <label className="sr-only" htmlFor="composer">
                  Message
                </label>
                <textarea
                  id="composer"
                  ref={textarea}
                  rows={1}
                  value={text}
                  maxLength={LIMITS.message}
                  onChange={(e) => {
                    setText(e.target.value)
                    e.target.style.height = 'auto'
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`
                    e.target.style.overflowY = e.target.scrollHeight > 140 ? 'auto' : 'hidden'
                  }}
                  onKeyDown={onKey}
                  placeholder={`Message ${firstName(other.name)}`}
                  className="field max-h-[140px] min-h-12 flex-1 resize-none overflow-y-hidden rounded-[24px] py-3"
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  aria-label="Send message"
                  className="press flex size-12 shrink-0 items-center justify-center rounded-full bg-iris-600 text-white hover:bg-iris-700 disabled:bg-iris-200"
                >
                  <PaperPlaneRightIcon size={20} weight="fill" />
                </button>
              </form>
            </>
          )}

          {isClosed(offer.status) && (
            <ButtonLink to="/" variant="secondary" size="lg" block>
              Find something else
            </ButtonLink>
          )}
        </footer>
      </div>

      <ConfirmSheet
        open={pending === 'decline'}
        onClose={() => setPending(null)}
        title="Decline this offer?"
        body={`${firstName(other.name)} will see that you passed. Your item stays up for other offers.`}
        confirmLabel="Decline"
        tone="danger"
        onConfirm={() => run(() => respondToOffer(offer, uid, false), 'Offer declined')}
      />
      <ConfirmSheet
        open={pending === 'withdraw'}
        onClose={() => setPending(null)}
        title="Withdraw your offer?"
        body="The owner will no longer be able to accept it, and you can’t send a new one for this item."
        confirmLabel="Withdraw"
        tone="danger"
        onConfirm={() => run(() => withdrawOffer(offer, uid), 'Offer withdrawn')}
      />
      <ConfirmSheet
        open={pending === 'cancel'}
        onClose={() => setPending(null)}
        title="Call off this swap?"
        body="The chat closes and both items stay up for other people."
        confirmLabel="Call it off"
        tone="danger"
        onConfirm={() => run(() => cancelTrade(offer, uid), 'Swap called off')}
      />
      <ConfirmSheet
        open={pending === 'done'}
        onClose={() => setPending(null)}
        title="Did the swap happen?"
        body={
          theyConfirmed
            ? `${firstName(other.name)} already confirmed. Your item will be marked as swapped and the trade closes.`
            : `Your item will be marked as swapped. The trade closes once ${firstName(other.name)} confirms too.`
        }
        confirmLabel="Yes, we swapped"
        onConfirm={() => run(() => confirmSwap(offer, uid), theyConfirmed ? 'Swap complete!' : 'Confirmed. Waiting on the other side.')}
      />
    </div>
  )
}

function ItemTile({ item, label, tone }: { item: ItemSnapshot; label: string; tone: 'iris' | 'apricot' }) {
  const body = (
    <>
      <span className="size-14 shrink-0 overflow-hidden rounded-[14px] bg-apricot-100 sm:size-16">
        {item.image ? (
          <img src={item.image} alt="" className="zoom size-full object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center text-apricot-700">
            <PackageIcon size={26} weight="duotone" />
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className={cn('block text-[10.5px] font-bold tracking-[0.1em] uppercase', tone === 'iris' ? 'text-iris-600' : 'text-apricot-700')}>
          {label}
        </span>
        <span className="line-clamp-2 text-[14px] leading-snug font-semibold">{item.title}</span>
      </span>
    </>
  )
  const className = cn(
    'zoom-host flex items-center gap-3 rounded-[20px] p-2 pr-3',
    tone === 'iris' ? 'bg-iris-50 ring-1 ring-iris-100' : 'ticket flex-row-reverse text-right sm:flex-row sm:text-left',
  )
  return item.id ? (
    <Link to={`/item/${item.id}`} viewTransition className={cn(className, 'lift')}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}

function StatusBanner({
  offer,
  isOwner,
  otherName,
  iConfirmed,
  theyConfirmed,
}: {
  offer: Offer
  isOwner: boolean
  otherName: string
  iConfirmed: boolean
  theyConfirmed: boolean
}) {
  const content = (() => {
    switch (offer.status) {
      case 'pending':
        return isOwner
          ? { icon: HourglassMediumIcon, tone: 'butter', text: `${otherName} wants to swap. Accept to open a chat and plan the handover.` }
          : { icon: HourglassMediumIcon, tone: 'butter', text: `Waiting for ${otherName} to reply. You’ll see it here the moment they do.` }
      case 'accepted':
        if (iConfirmed) return { icon: HandshakeIcon, tone: 'iris', text: `You confirmed the swap. Waiting for ${otherName} to confirm too.` }
        if (theyConfirmed) return { icon: HandshakeIcon, tone: 'iris', text: `${otherName} says the swap happened. Confirm below to close it.` }
        return { icon: ShieldCheckIcon, tone: 'iris', text: 'Offer accepted. Meet somewhere busy, check the item, then both tap “We swapped”.' }
      case 'completed':
        return { icon: SealCheckIcon, tone: 'mint', text: 'Swap done. Both items are marked as swapped.' }
      case 'declined':
        return { icon: ProhibitIcon, tone: 'mist', text: isOwner ? 'You declined this offer.' : `${otherName} passed on this one.` }
      case 'withdrawn':
        return { icon: ProhibitIcon, tone: 'mist', text: isOwner ? `${otherName} withdrew the offer.` : 'You withdrew this offer.' }
      case 'cancelled':
        return { icon: ProhibitIcon, tone: 'mist', text: 'This swap was called off.' }
    }
  })()

  const tones: Record<string, string> = {
    butter: 'bg-butter-100 text-butter-700',
    iris: 'bg-iris-100 text-iris-800',
    mint: 'bg-mint-100 text-mint-600',
    mist: 'bg-[#eeebf4] text-muted',
  }
  const IconCmp = content.icon

  return (
    <motion.div
      key={offer.status + String(iConfirmed) + String(theyConfirmed)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('mt-4 flex items-start gap-2.5 rounded-[18px] px-3.5 py-3 text-[14px] font-medium', tones[content.tone])}
      role="status"
    >
      <IconCmp size={20} weight="duotone" className="mt-px shrink-0" />
      <p>{content.text}</p>
    </motion.div>
  )
}
