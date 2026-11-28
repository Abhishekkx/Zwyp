import { useRef, useState } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { HERO_TRANSITION } from '@/components/listing/ListingCard'
import { cn } from '@/lib/cn'
import type { ListingImage } from '@/types'

interface GalleryProps {
  images: ListingImage[]
  title: string
  className?: string
}

export function Gallery({ images, title, className }: GalleryProps) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const go = (i: number) => {
    const node = track.current
    if (!node) return
    const next = Math.max(0, Math.min(images.length - 1, i))
    node.scrollTo({ left: next * node.clientWidth, behavior: 'smooth' })
  }

  const onScroll = () => {
    const node = track.current
    if (!node) return
    setIndex(Math.round(node.scrollLeft / node.clientWidth))
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="relative overflow-hidden bg-iris-50 md:rounded-[28px]">
        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[4/5] max-h-[72dvh] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain md:max-h-[calc(100dvh-140px)]"
          aria-label={`Photos of ${title}`}
          role="region"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(index + 1)
            if (e.key === 'ArrowLeft') go(index - 1)
          }}
        >
          {images.map((img, i) => (
            <img
              key={img.path}
              src={img.url}
              alt={i === 0 ? title : `${title}, photo ${i + 1}`}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              style={{
                backgroundImage: `url(${img.thumbUrl})`,
                viewTransitionName: i === 0 ? HERO_TRANSITION : undefined,
              }}
              className="size-full shrink-0 snap-center bg-cover bg-center object-cover"
            />
          ))}
        </div>

        {images.length > 1 && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5 max-md:bottom-10">
              {images.map((img, i) => (
                <span
                  key={img.path}
                  className={cn(
                    'h-1.5 rounded-full bg-white shadow transition-all duration-300',
                    i === index ? 'w-5' : 'w-1.5 opacity-60',
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="press absolute top-1/2 left-3 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-soft backdrop-blur disabled:opacity-0 md:flex"
            >
              <CaretLeftIcon size={18} weight="bold" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => go(index + 1)}
              disabled={index === images.length - 1}
              className="press absolute top-1/2 right-3 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-soft backdrop-blur disabled:opacity-0 md:flex"
            >
              <CaretRightIcon size={18} weight="bold" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="hidden gap-2 md:flex">
          {images.map((img, i) => (
            <button
              key={img.path}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'press size-16 overflow-hidden rounded-[14px] ring-2 ring-offset-2 ring-offset-paper',
                i === index ? 'ring-iris-500' : 'ring-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img src={img.thumbUrl} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
