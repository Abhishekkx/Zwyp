import { Link, NavLink } from 'react-router'
import { PlusIcon, SignOutIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useTrades } from '@/providers/TradesProvider'
import { Logo } from '@/components/ui/Logo'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

const LINKS = [
  { to: '/', label: 'Explore', end: true },
  { to: '/matches', label: 'Matches' },
  { to: '/trades', label: 'Trades' },
]

export function TopBar({ hideOnMobile }: { hideOnMobile?: boolean }) {
  const { user, profile, signOut } = useAuth()
  const { unread } = useTrades()

  return (
    <header
      style={{ viewTransitionName: 'top-bar' }}
      className={cn(
        'sticky top-0 z-40 border-b border-line/70 bg-paper/85 pt-[var(--safe-t)] backdrop-blur-xl',
        hideOnMobile && 'max-md:hidden',
      )}
    >
      <div className="wrap flex h-[var(--top-h)] items-center gap-6">
        <Link to="/" viewTransition aria-label="Zwyp home" className="press -ml-1 rounded-xl p-1">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              viewTransition
              className={({ isActive }) =>
                cn(
                  'press relative flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold',
                  isActive ? 'bg-iris-100 text-iris-800' : 'text-muted hover:bg-iris-50 hover:text-ink',
                )
              }
            >
              {link.label}
              {link.to === '/trades' && unread > 0 && (
                <span className="rounded-full bg-apricot-500 px-1.5 text-[11px] leading-5 text-white">{unread}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <ButtonLink to="/post" size="sm" className="max-md:hidden" icon={<PlusIcon size={18} weight="bold" />}>
                Post an item
              </ButtonLink>
              <Button variant="ghost" size="sm" onClick={() => void signOut()} icon={<SignOutIcon size={16} weight="bold" />}>
                Log out
              </Button>
              <Link
                to="/me"
                viewTransition
                aria-label="Your profile"
                className="press flex size-11 items-center justify-center rounded-full hover:bg-iris-50"
              >
                <Avatar name={profile?.name ?? user.displayName ?? 'You'} src={profile?.photoURL} size={36} className="ring-2 ring-surface" />
              </Link>
            </>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink to="/signup" size="sm" className="max-sm:hidden">
                Join Zwyp
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
