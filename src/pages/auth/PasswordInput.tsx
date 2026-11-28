import { useState } from 'react'
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'

interface PasswordInputProps {
  id?: string
  value: string
  onChange: (value: string) => void
  autoComplete: 'current-password' | 'new-password'
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

export function PasswordInput({ value, onChange, autoComplete, ...aria }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input
        {...aria}
        className="field pr-12"
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="press absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-ink"
      >
        {visible ? <EyeSlashIcon size={20} /> : <EyeIcon size={20} />}
      </button>
    </div>
  )
}
