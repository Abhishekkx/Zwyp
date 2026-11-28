import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'

interface ConfirmSheetProps {
  open: boolean
  onClose: () => void
  title: string
  body: string
  confirmLabel: string
  tone?: 'primary' | 'danger'
  onConfirm: () => Promise<void> | void
}

export function ConfirmSheet({ open, onClose, title, body, confirmLabel, tone = 'primary', onConfirm }: ConfirmSheetProps) {
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    try {
      await onConfirm()
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" block onClick={onClose} disabled={busy}>
            Not now
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} block loading={busy} onClick={run}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="text-[15px] text-muted">{body}</p>
    </Sheet>
  )
}
