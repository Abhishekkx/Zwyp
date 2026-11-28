import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { XIcon } from '@phosphor-icons/react'
import { useIsDesktop } from '@/hooks/useMediaQuery'
import { IconButton } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  className?: string
}

let openSheets = 0

export function Sheet({ open, onClose, title, description, children, footer, className }: SheetProps) {
  const desktop = useIsDesktop()
  const drag = useDragControls()
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    openSheets += 1
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', onKey)
    requestAnimationFrame(() => panelRef.current?.focus())
    return () => {
      openSheets -= 1
      if (openSheets === 0) document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [open])

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center md:items-center md:p-6">
          <motion.div
            className="absolute inset-0 bg-[#1d1530]/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={cn(
              'relative flex max-h-[92dvh] w-full flex-col bg-surface outline-none',
              'rounded-t-[28px] shadow-[0_-20px_60px_-20px_rgb(40_20_90/0.35)]',
              'md:max-h-[86dvh] md:max-w-[520px] md:rounded-[28px]',
              className,
            )}
            initial={desktop ? { opacity: 0, scale: 0.96, y: 12 } : { y: '100%' }}
            animate={desktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={desktop ? { opacity: 0, scale: 0.97, y: 8 } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.9 }}
            drag={desktop ? false : 'y'}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) onClose()
            }}
          >
            <div
              className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 pb-1 md:hidden"
              onPointerDown={(e) => drag.start(e)}
            >
              <span className="h-1.5 w-11 rounded-full bg-line-strong" />
            </div>
            <div className="flex shrink-0 items-start gap-3 px-5 pt-2 pb-3 md:px-6 md:pt-5">
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-[21px] font-semibold">
                  {title}
                </h2>
                {description && <p className="mt-1 text-[14px] text-muted">{description}</p>}
              </div>
              <IconButton label="Close" onClick={onClose} className="-mt-1 -mr-2">
                <XIcon size={20} weight="bold" />
              </IconButton>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 md:px-6">{children}</div>
            {footer && (
              <div className="shrink-0 border-t border-line px-5 pt-3 pb-[calc(12px+var(--safe-b))] md:px-6 md:pb-5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
