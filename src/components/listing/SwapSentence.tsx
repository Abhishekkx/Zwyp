import { useState, type FormEvent } from 'react'
import { ArrowRightIcon, ArrowsDownUpIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

interface SwapSentenceProps {
  onSubmit: (have: string, want: string) => void
}

function Blank({
  value,
  onChange,
  placeholder,
  label,
  tone,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  label: string
  tone: 'iris' | 'apricot'
}) {
  return (
    <span
      className={cn(
        'relative inline-grid max-w-full align-baseline',
        'rounded-[0.28em] px-[0.22em] pb-[0.04em] transition-shadow focus-within:shadow-[0_0_0_4px_var(--color-surface),0_0_0_7px_currentColor]',
        tone === 'iris' ? 'bg-iris-100 text-iris-600' : 'bg-apricot-100 text-apricot-500',
      )}
    >
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre">
        {value || placeholder}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        size={1}
        maxLength={28}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(
          'col-start-1 row-start-1 w-full min-w-[2ch] bg-transparent outline-none',
          tone === 'iris' ? 'placeholder:text-iris-300' : 'placeholder:text-apricot-300',
        )}
        style={{ font: 'inherit', letterSpacing: 'inherit' }}
      />
    </span>
  )
}

export function SwapSentence({ onSubmit }: SwapSentenceProps) {
  const [have, setHave] = useState('')
  const [want, setWant] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit(have.trim(), want.trim())
  }

  return (
    <form onSubmit={submit} className="flex flex-col items-center text-center">
      <p className="font-display text-[clamp(40px,8.4vw,112px)] leading-[1.04] font-bold tracking-[-0.045em] text-ink">
        <span className="whitespace-nowrap">I have </span>
        <Blank value={have} onChange={setHave} placeholder="a guitar" label="What you have" tone="iris" />
        <span className="mx-auto my-[0.12em] flex w-fit items-center gap-3 text-[0.26em] font-semibold tracking-normal text-muted">
          <span className="h-px w-10 bg-line-strong" />
          <span className="flex size-[1.9em] items-center justify-center rounded-full bg-ink text-white">
            <ArrowsDownUpIcon weight="bold" className="size-[0.95em]" />
          </span>
          <span className="h-px w-10 bg-line-strong" />
        </span>
        <span className="whitespace-nowrap">I want </span>
        <Blank value={want} onChange={setWant} placeholder="a camera" label="What you want" tone="apricot" />
      </p>
      <button
        type="submit"
        className="press group mt-9 inline-flex h-14 items-center gap-2 rounded-full bg-ink pr-3 pl-6 text-[16px] font-semibold text-white shadow-lift hover:bg-ink-soft"
      >
        Find my swaps
        <span className="flex size-9 items-center justify-center rounded-full bg-white/12 transition-transform duration-300 group-hover:translate-x-0.5">
          <ArrowRightIcon size={18} weight="bold" />
        </span>
      </button>
    </form>
  )
}
