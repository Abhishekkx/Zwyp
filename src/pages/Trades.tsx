import { useState } from 'react'
import { ChatsCircleIcon, CompassIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useTrades } from '@/providers/TradesProvider'
import { isUnread } from '@/services/offers'
import { TradeRow } from '@/components/trade/TradeRow'
import { isClosed } from '@/components/trade/StatusPill'
import { Segmented } from '@/components/ui/Segmented'
import { EmptyState } from '@/components/ui/EmptyState'
import { ButtonLink } from '@/components/ui/Button'
import type { Offer } from '@/types'

type Tab = 'incoming' | 'sent'

export default function Trades() {
  const { user } = useAuth()
  const { offers, loading, error } = useTrades()
  const uid = user!.uid
  const incoming = offers.filter((o) => o.ownerId === uid)
  const sent = offers.filter((o) => o.fromId === uid)
  const [tab, setTab] = useState<Tab>(() => (incoming.length === 0 && sent.length > 0 ? 'sent' : 'incoming'))
  const list = tab === 'incoming' ? incoming : sent
  const open = list.filter((o) => !isClosed(o.status) && o.status !== 'completed')
  const done = list.filter((o) => isClosed(o.status) || o.status === 'completed')

  return (
    <div className="wrap pb-tab max-w-[760px] pt-5 md:pt-8">
      <h1 className="text-[30px] font-semibold md:text-[40px]">Trades</h1>
      <p className="mt-1 text-[15px] text-muted">Offers you got, offers you made, and the chats that follow.</p>

      <Segmented
        label="Trade type"
        className="mt-5"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'incoming', label: 'Received', badge: incoming.filter((o) => isUnread(o, uid)).length },
          { value: 'sent', label: 'Sent', badge: sent.filter((o) => isUnread(o, uid)).length },
        ]}
      />

      {loading ? (
        <div className="mt-5 flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-[92px] rounded-[22px]" />
          ))}
        </div>
      ) : error ? (
        <EmptyState icon={ChatsCircleIcon} title="Could not load trades" body="Check your connection and reopen this page." />
      ) : list.length === 0 ? (
        tab === 'incoming' ? (
          <EmptyState
            icon={ChatsCircleIcon}
            title="No offers yet"
            body="When someone wants to swap for one of your items, it lands here."
            action={<ButtonLink to="/post">Post an item</ButtonLink>}
          />
        ) : (
          <EmptyState
            icon={CompassIcon}
            title="You haven’t offered anything"
            body="Find something you like and offer one of your things for it."
            action={<ButtonLink to="/">Explore items</ButtonLink>}
          />
        )
      ) : (
        <div className="mt-5 flex flex-col gap-6">
          {open.length > 0 && <Group title="In progress" offers={open} uid={uid} />}
          {done.length > 0 && <Group title="Closed" offers={done} uid={uid} />}
        </div>
      )}
    </div>
  )
}

function Group({ title, offers, uid }: { title: string; offers: Offer[]; uid: string }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 font-sans text-[13px] font-bold tracking-[0.08em] text-faint uppercase">{title}</h2>
      <ul className="flex flex-col gap-2">
        {offers.map((offer) => (
          <li key={offer.id} className="animate-rise">
            <TradeRow offer={offer} uid={uid} />
          </li>
        ))}
      </ul>
    </section>
  )
}
