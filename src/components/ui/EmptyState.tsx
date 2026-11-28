import type { ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

interface EmptyStateProps {
  icon: Icon
  title: string
  body?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: IconCmp, title, body, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-14 text-center', className)}>
      <div className="relative mb-5">
        <span className="absolute -top-1 -right-2 size-6 rounded-full bg-apricot-200" aria-hidden="true" />
        <span className="relative flex size-16 items-center justify-center rounded-[20px] bg-iris-100 text-iris-700">
          <IconCmp size={30} weight="duotone" />
        </span>
      </div>
      <h3 className="text-[20px] font-semibold">{title}</h3>
      {body && <p className="mt-2 max-w-[340px] text-[15px] text-muted">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
