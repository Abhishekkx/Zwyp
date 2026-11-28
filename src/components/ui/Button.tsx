import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/lib/cn'
import { Spinner } from '@/components/ui/Spinner'

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'dark'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary:
    'bg-iris-600 text-white shadow-[0_8px_20px_-10px_rgb(103_67_227/0.8)] hover:bg-iris-700 disabled:bg-iris-300 disabled:shadow-none',
  dark: 'bg-ink text-white hover:bg-ink-soft disabled:opacity-50',
  secondary: 'bg-surface text-ink border-[1.5px] border-line hover:border-line-strong hover:bg-iris-50/60 disabled:opacity-50',
  soft: 'bg-iris-50 text-iris-700 hover:bg-iris-100 disabled:opacity-50',
  ghost: 'text-ink-soft hover:bg-iris-50 hover:text-ink disabled:opacity-50',
  danger: 'bg-rose-100 text-rose-600 hover:bg-[#ffd0de] disabled:opacity-50',
}

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-[14px] gap-1.5 rounded-full',
  md: 'h-12 px-5 text-[15px] gap-2 rounded-full',
  lg: 'h-14 px-6 text-[16px] gap-2 rounded-full',
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', block = false) {
  return cn(
    'press inline-flex select-none items-center justify-center font-semibold whitespace-nowrap disabled:cursor-not-allowed',
    variants[variant],
    sizes[size],
    block && 'w-full',
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  block?: boolean
  loading?: boolean
  icon?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', block, loading, icon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClass(variant, size, block), className)}
      {...rest}
    >
      {loading ? <Spinner className="size-[18px]" /> : icon}
      {children}
    </button>
  )
})

interface ButtonLinkProps extends LinkProps {
  variant?: Variant
  size?: Size
  block?: boolean
  icon?: ReactNode
}

export function ButtonLink({ variant = 'primary', size = 'md', block, icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link viewTransition className={cn(buttonClass(variant, size, block), className)} {...rest}>
      {icon}
      {children}
    </Link>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  tone?: 'plain' | 'glass' | 'soft'
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, tone = 'plain', className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'press inline-flex size-11 shrink-0 items-center justify-center rounded-full',
        tone === 'plain' && 'text-ink-soft hover:bg-iris-50 hover:text-ink',
        tone === 'soft' && 'bg-iris-50 text-iris-700 hover:bg-iris-100',
        tone === 'glass' && 'bg-white/85 text-ink shadow-soft backdrop-blur-md hover:bg-white',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
})
