import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CameraPlusIcon, StarIcon, XIcon } from '@phosphor-icons/react'
import { compressImage, type CompressedImage } from '@/lib/image'
import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/lib/cn'
import type { ListingImage } from '@/types'

export type Photo =
  | { key: string; kind: 'existing'; image: ListingImage; preview: string }
  | { key: string; kind: 'new'; data: CompressedImage; preview: string }

interface PhotoPickerProps {
  photos: Photo[]
  max: number
  onChange: (photos: Photo[]) => void
  onError: (message: string) => void
  invalid?: boolean
}

export function PhotoPicker({ photos, max, onChange, onError, invalid }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(0)

  const add = async (files: FileList | null) => {
    if (!files?.length) return
    const room = max - photos.length
    const picked = Array.from(files).slice(0, room)
    if (files.length > room) onError(`You can add up to ${max} photos.`)
    setBusy(picked.length)
    const added: Photo[] = []
    for (const file of picked) {
      try {
        const data = await compressImage(file)
        added.push({ key: crypto.randomUUID(), kind: 'new', data, preview: data.previewUrl })
      } catch (e) {
        onError(e instanceof Error ? e.message : 'Could not read that photo.')
      }
    }
    setBusy(0)
    onChange([...photos, ...added])
    if (input.current) input.current.value = ''
  }

  const remove = (key: string) => onChange(photos.filter((p) => p.key !== key))
  const makeCover = (key: string) => {
    const target = photos.find((p) => p.key === key)
    if (target) onChange([target, ...photos.filter((p) => p.key !== key)])
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        <AnimatePresence initial={false}>
          {photos.map((photo, i) => (
            <motion.div
              key={photo.key}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={cn(
                'group relative aspect-square overflow-hidden rounded-[16px] bg-iris-50',
                i === 0 && 'col-span-2 row-span-2',
              )}
            >
              <img src={photo.preview} alt={`Photo ${i + 1}`} className="size-full object-cover" />
              {i === 0 ? (
                <span className="absolute bottom-2 left-2 rounded-full bg-ink/80 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur">
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeCover(photo.key)}
                  aria-label={`Make photo ${i + 1} the cover`}
                  className="press absolute bottom-1.5 left-1.5 flex size-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft"
                >
                  <StarIcon size={16} weight="bold" />
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(photo.key)}
                aria-label={`Remove photo ${i + 1}`}
                className="press absolute top-1.5 right-1.5 flex size-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft"
              >
                <XIcon size={16} weight="bold" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {photos.length < max && (
          <motion.button
            layout
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy > 0}
            className={cn(
              'press flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[16px] border-2 border-dashed text-center text-[13px] font-semibold',
              photos.length === 0 && 'col-span-3 aspect-[16/9] sm:col-span-4 sm:aspect-[16/7]',
              invalid ? 'border-rose-600 bg-rose-100/40 text-rose-600' : 'border-iris-200 bg-iris-50/60 text-iris-700 hover:border-iris-400 hover:bg-iris-50',
            )}
          >
            {busy > 0 ? (
              <Spinner />
            ) : (
              <>
                <CameraPlusIcon size={photos.length === 0 ? 34 : 26} weight="duotone" />
                {photos.length === 0 ? (
                  <span>
                    Add photos
                    <span className="block text-[12px] font-medium text-muted">Up to {max}. The first one is the cover.</span>
                  </span>
                ) : (
                  'Add'
                )}
              </>
            )}
          </motion.button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => add(e.target.files)}
      />
    </div>
  )
}
