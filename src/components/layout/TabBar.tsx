import { NavLink } from 'react-router'
import { motion } from 'motion/react'
import { ChatsCircleIcon, CompassIcon, IntersectIcon, PlusIcon, UserCircleIcon, type Icon } from '@phosphor-icons/react'
import { useTrades } from '@/providers/TradesProvider'
import { cn } from '@/lib/cn'

const TABS: { to: string; label: string; icon: Icon; end?: boolean }[] = [
  { to: '/', label: 'Explore', icon: CompassIcon, end: true },
  { to: '/matches', label: 'Matches', icon: IntersectIcon },
  { to: '/trades', label: 'Trades', icon: ChatsCircleIcon },
  { to: '/me', label: 'You', icon: UserCircleIcon },
]

function Tab({ to, label, icon: IconCmp, end, badge }: (typeof TABS)[number] & { badge?: number }) {
  return (
    <NavLink
      to={to}
      end={end}
      viewTransition
      className="press relative flex h-full flex-1 flex-col items-center justify-center gap-0.5"
    >
      {({ isActive }) => (
        <>
          <span className="relative flex h-8 w-14 items-center justify-center">
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-full bg-iris-100"
                transition={{ type: 'spring', stiffness: 520, damping: 36 }}
              />
            )}
            <IconCmp
              size={23}
              weight={isActive ? 'fill' : 'regular'}
              className={cn('relative transition-colors', isActive ? 'text-iris-700' : 'text-muted')}
            />
            {badge ? (
              <span className="absolute -top-0.5 right-2 flex min-w-[18px] items-center justify-center rounded-full border-2 border-surface bg-apricot-500 px-1 text-[10px] leading-[14px] font-bold text-white">
                {badge > 9 ? '9+' : badge}
              </span>
            ) : null}
          </span>
          <span className={cn('text-[11px] font-semibold', isActive ? 'text-ink' : 'text-muted')}>{label}</span>
        </>
      )}
    </NavLink>
  )
}

export function TabBar() {
  const { unread } = useTrades()
  const [explore, matches, trades, me] = TABS

  return (
    <nav
      aria-label="Main"
      style={{ viewTransitionName: 'tab-bar' }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/92 pb-[var(--safe-b)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex h-[var(--tab-h)] max-w-[520px] items-stretch px-1">
        <Tab {...explore} />
        <Tab {...matches} />
        <div className="flex flex-1 items-center justify-center">
          <NavLink
            to="/post"
            viewTransition
            aria-label="Post an item"
            className="press flex size-[52px] items-center justify-center rounded-[18px] bg-iris-600 text-white shadow-[0_10px_22px_-10px_rgb(103_67_227/0.9)] hover:bg-iris-700"
          >
            <PlusIcon size={26} weight="bold" />
          </NavLink>
        </div>
        <Tab {...trades} badge={unread} />
        <Tab {...me} />
      </div>
    </nav>
  )
}
