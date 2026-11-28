import {
  BicycleIcon,
  BooksIcon,
  CameraIcon,
  DiceFiveIcon,
  GameControllerIcon,
  GuitarIcon,
  HeadphonesIcon,
  HoodieIcon,
  KeyboardIcon,
  LampIcon,
  PlantIcon,
  SneakerIcon,
  TentIcon,
  WatchIcon,
  type Icon,
} from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

type Ticket = [label: string, city: string, icon: Icon]

export const HAVE_TICKETS: Ticket[] = [
  ['Film camera', 'Pune', CameraIcon],
  ['Road bike', 'Bengaluru', BicycleIcon],
  ['Acoustic guitar', 'Kochi', GuitarIcon],
  ['Winter hoodie', 'Delhi', HoodieIcon],
  ['PS4 controller', 'Hyderabad', GameControllerIcon],
  ['Monstera plant', 'Mumbai', PlantIcon],
  ['Camping tent', 'Chennai', TentIcon],
]

export const WANT_TICKETS: Ticket[] = [
  ['Desk lamp', 'Pune', LampIcon],
  ['Mechanical keyboard', 'Bengaluru', KeyboardIcon],
  ['Stack of novels', 'Kochi', BooksIcon],
  ['Board games', 'Delhi', DiceFiveIcon],
  ['Running shoes', 'Jaipur', SneakerIcon],
  ['Headphones', 'Kolkata', HeadphonesIcon],
  ['A wristwatch', 'Noida', WatchIcon],
]

interface TicketMarqueeProps {
  tickets: Ticket[]
  kind: 'have' | 'want'
  reverse?: boolean
  paused?: boolean
  className?: string
}

export function TicketMarquee({ tickets, kind, reverse, paused, className }: TicketMarqueeProps) {
  const row = [...tickets, ...tickets]
  return (
    <div
      aria-hidden="true"
      className={cn(
        'group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]',
        className,
      )}
    >
      <div
        className={cn(
          'flex w-max gap-3 py-2 group-hover:[animation-play-state:paused]',
          reverse ? 'animate-[marquee_46s_linear_infinite_reverse]' : 'animate-[marquee_40s_linear_infinite]',
          paused && '[animation-play-state:paused]',
        )}
      >
        {row.map(([label, city, IconCmp], i) => (
          <div
            key={i}
            className={cn(
              'flex shrink-0 items-center gap-3 rounded-[18px] py-2 pr-5 pl-2',
              kind === 'have' ? 'bg-surface shadow-soft ring-1 ring-line' : 'ticket',
            )}
          >
            <span
              className={cn(
                'flex size-11 items-center justify-center rounded-[13px]',
                kind === 'have' ? 'bg-iris-100 text-iris-700' : 'bg-apricot-100 text-apricot-700',
              )}
            >
              <IconCmp size={24} weight="duotone" />
            </span>
            <span className="leading-tight">
              <span
                className={cn(
                  'block text-[10.5px] font-bold tracking-[0.14em] uppercase',
                  kind === 'have' ? 'text-iris-600' : 'text-apricot-700',
                )}
              >
                {kind === 'have' ? 'Has' : 'Wants'} · {city}
              </span>
              <span className="block text-[15px] font-semibold whitespace-nowrap text-ink">{label}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
