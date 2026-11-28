import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface FieldProps {
  label: string
  hint?: ReactNode
  error?: string | null
  count?: { value: number; max: number }
  children: ReactElement<Record<string, unknown>>
  className?: string
}

export function Field({ label, hint, error, count, children, className }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })
    : children

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-semibold text-ink">
          {label}
        </label>
        {count && (
          <span className={cn('text-[12px] tabular-nums', count.value > count.max ? 'text-rose-600' : 'text-faint')}>
            {count.value}/{count.max}
          </span>
        )}
      </div>
      {control}
      {hint && !error && (
        <p id={hintId} className="text-[13px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-[13px] font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  )
}
