import { useState } from 'react'
import { cn } from '@/lib/cn'
import { initials } from '@/lib/format'
import { TONES, toneFor } from '@/lib/tones'

interface AvatarProps {
  name: string
  src?: string | null
  size?: number
  className?: string
}

export function Avatar({ name, src, size = 40, className }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const tone = TONES[toneFor(name || '?')]
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.38) }

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        style={style}
        onError={() => setFailed(true)}
        referrerPolicy="no-referrer"
        className={cn('shrink-0 rounded-full bg-iris-50 object-cover', className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold',
        tone.soft,
        tone.ink,
        className,
      )}
    >
      {initials(name) || '?'}
    </span>
  )
}
