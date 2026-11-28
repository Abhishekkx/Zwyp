import { useMemo, useState } from 'react'
import { CheckIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Sheet } from '@/components/ui/Sheet'
import { CITIES } from '@/lib/constants'
import { cn } from '@/lib/cn'

interface CitySheetProps {
  open: boolean
  value: string | null
  onClose: () => void
  onChange: (city: string | null) => void
}

export function CitySheet({ open, value, onClose, onChange }: CitySheetProps) {
  const [filter, setFilter] = useState('')
  const options = useMemo(
    () => CITIES.filter((c) => c.toLowerCase().includes(filter.trim().toLowerCase())),
    [filter],
  )

  const pick = (city: string | null) => {
    onChange(city)
    setFilter('')
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Choose a city" description="Swaps happen in person, so stay close.">
      <label className="relative mb-3 block">
        <span className="sr-only">Find a city</span>
        <MagnifyingGlassIcon size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-faint" />
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Find a city"
          className="field pl-11"
          autoComplete="off"
        />
      </label>
      <ul className="flex flex-col">
        {!filter && (
          <CityRow label="All cities" active={value === null} onClick={() => pick(null)} />
        )}
        {options.map((city) => (
          <CityRow key={city} label={city} active={value === city} onClick={() => pick(city)} />
        ))}
        {options.length === 0 && <li className="py-8 text-center text-muted">No city by that name yet.</li>}
      </ul>
    </Sheet>
  )
}

function CityRow({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'press flex min-h-12 w-full items-center justify-between rounded-[14px] px-3 text-left text-[15px]',
          active ? 'bg-iris-50 font-semibold text-iris-800' : 'hover:bg-iris-50/60',
        )}
      >
        {label}
        {active && <CheckIcon size={18} weight="bold" className="text-iris-600" />}
      </button>
    </li>
  )
}
