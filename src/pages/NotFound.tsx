import { CompassIcon } from '@phosphor-icons/react'
import { EmptyState } from '@/components/ui/EmptyState'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="wrap pb-tab pt-10">
      <EmptyState
        icon={CompassIcon}
        title="This page wandered off"
        body="The link may be old or mistyped."
        action={<ButtonLink to="/">Back to Explore</ButtonLink>}
      />
    </div>
  )
}
