import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeftIcon, CheckIcon, PackageIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { createListing, getListing, newListingId, updateListing } from '@/services/listings'
import { deleteFiles, uploadListingImages } from '@/services/storage'
import { PhotoPicker, type Photo } from '@/components/listing/PhotoPicker'
import { Button, ButtonLink, IconButton } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field } from '@/components/ui/Field'
import { PageSpinner } from '@/components/ui/Spinner'
import { CATEGORIES, CITIES, CONDITIONS, LIMITS } from '@/lib/constants'
import { TONES } from '@/lib/tones'
import { errorMessage } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { CategoryId, Condition, Listing, ListingDraft } from '@/types'

type Errors = Partial<Record<'photos' | 'title' | 'category' | 'wants' | 'city', string>>

export default function PostListing() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()
  const { user, profile } = useAuth()

  const [original, setOriginal] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(editing)
  const [forbidden, setForbidden] = useState(false)

  const [photos, setPhotos] = useState<Photo[]>([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [condition, setCondition] = useState<Condition>('good')
  const [description, setDescription] = useState('')
  const [wants, setWants] = useState('')
  const [wantCategories, setWantCategories] = useState<CategoryId[]>([])
  const [openToAnything, setOpenToAnything] = useState(false)
  const [city, setCity] = useState(profile?.city ?? '')

  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!editing && profile?.city && !city) setCity(profile.city)
  }, [editing, profile?.city, city])

  useEffect(() => {
    if (!id || !user) return
    getListing(id)
      .then((l) => {
        if (!l || l.ownerId !== user.uid) return setForbidden(true)
        setOriginal(l)
        setPhotos(l.images.map((image) => ({ key: image.path, kind: 'existing', image, preview: image.thumbUrl })))
        setTitle(l.title)
        setCategory(l.category)
        setCondition(l.condition)
        setDescription(l.description)
        setWants(l.wants)
        setWantCategories(l.wantCategories)
        setOpenToAnything(l.openToAnything)
        setCity(l.city)
      })
      .catch(() => setForbidden(true))
      .finally(() => setLoading(false))
  }, [id, user])

  const validate = (): Errors => {
    const next: Errors = {}
    if (photos.length === 0) next.photos = 'Add at least one photo.'
    if (title.trim().length < 3) next.title = 'Give it a name of at least 3 characters.'
    if (!category) next.category = 'Pick the closest category.'
    if (!openToAnything && wants.trim().length < 2 && wantCategories.length === 0)
      next.wants = 'Say what you want, pick a category, or switch on “Open to any offer”.'
    if (!city) next.city = 'Choose your city.'
    return next
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !profile) return
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) {
      const first = document.querySelector('[aria-invalid="true"], [data-invalid="true"]') as HTMLElement | null
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setSaving(true)
    setProgress(0)
    const listingId = original?.id ?? newListingId()
    try {
      const fresh = photos.filter((p): p is Extract<Photo, { kind: 'new' }> => p.kind === 'new')
      const uploaded = await uploadListingImages(user.uid, listingId, fresh.map((p) => p.data), setProgress)
      const byKey = new Map(fresh.map((p, i) => [p.key, uploaded[i]]))
      const images = photos.map((p) => (p.kind === 'existing' ? p.image : byKey.get(p.key)!))

      const draft: ListingDraft = {
        title,
        description,
        category: category!,
        condition,
        city,
        wants: openToAnything ? '' : wants,
        wantCategories: openToAnything ? [] : wantCategories,
        openToAnything,
      }

      if (original) {
        await updateListing(listingId, draft, images)
        const kept = new Set(images.map((img) => img.path))
        await deleteFiles(original.images.filter((img) => !kept.has(img.path)).flatMap((img) => [img.path, img.thumbPath]))
        toast.success('Changes saved')
      } else {
        await createListing(listingId, user.uid, { name: profile.name, photoURL: profile.photoURL }, draft, images)
        toast.success('Your item is live')
      }
      navigate(`/item/${listingId}`, { replace: true, viewTransition: true })
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save. Check your connection and try again.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageSpinner />
  if (forbidden) {
    return (
      <div className="wrap pt-10">
        <EmptyState
          icon={PackageIcon}
          title="You can’t edit this item"
          body="It may have been removed, or it belongs to someone else."
          action={<ButtonLink to="/me">Go to your items</ButtonLink>}
        />
      </div>
    )
  }

  const toggleWant = (c: CategoryId) =>
    setWantCategories((list) =>
      list.includes(c) ? list.filter((x) => x !== c) : list.length >= LIMITS.wantCategories ? list : [...list, c],
    )

  return (
    <form onSubmit={submit} noValidate className="pb-[calc(110px+var(--safe-b))] md:pb-16">
      <div className="wrap max-w-[720px] pt-3 md:pt-8">
        <div className="mb-6 flex items-center gap-2">
          <IconButton label="Go back" onClick={() => navigate(-1)} className="-ml-2">
            <ArrowLeftIcon size={20} weight="bold" />
          </IconButton>
          <div>
            <h1 className="text-[28px] font-semibold md:text-[36px]">{editing ? 'Edit your item' : 'Post an item'}</h1>
            <p className="text-[14px] text-muted">{editing ? 'Changes show up right away.' : 'Takes about a minute.'}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Block step="1" title="Photos" note="Daylight, plain background, the whole item in frame.">
            <div data-invalid={errors.photos ? 'true' : undefined}>
              <PhotoPicker
                photos={photos}
                max={LIMITS.images}
                onChange={(next) => {
                  setPhotos(next)
                  if (next.length) setErrors((e) => ({ ...e, photos: undefined }))
                }}
                onError={(m) => toast.error(m)}
                invalid={Boolean(errors.photos)}
              />
              {errors.photos && <p className="mt-2 text-[13px] font-medium text-rose-600">{errors.photos}</p>}
            </div>
          </Block>

          <Block step="2" title="What are you offering?">
            <div className="flex flex-col gap-5">
              <Field label="Name" error={errors.title} count={{ value: title.length, max: LIMITS.title }}>
                <input
                  className="field"
                  value={title}
                  maxLength={LIMITS.title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Hero Sprint road bike, 21 gears"
                  autoComplete="off"
                />
              </Field>

              <fieldset data-invalid={errors.category ? 'true' : undefined}>
                <legend className="mb-2 text-[14px] font-semibold">Category</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CATEGORIES.map((c) => {
                    const active = category === c.id
                    const tone = TONES[c.tone]
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setCategory(c.id)
                          setErrors((e) => ({ ...e, category: undefined }))
                        }}
                        className={cn(
                          'press flex min-h-12 items-center gap-2.5 rounded-[14px] border-[1.5px] px-2.5 text-left text-[14px] font-semibold',
                          active ? 'border-iris-500 bg-iris-50 text-ink' : 'border-line bg-surface text-ink-soft hover:border-line-strong',
                        )}
                      >
                        <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-[10px]', tone.soft, tone.ink)}>
                          <c.icon size={17} weight="bold" />
                        </span>
                        <span className="leading-tight">{c.label}</span>
                      </button>
                    )
                  })}
                </div>
                {errors.category && <p className="mt-2 text-[13px] font-medium text-rose-600">{errors.category}</p>}
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-[14px] font-semibold">Condition</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {CONDITIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={condition === c.id}
                      onClick={() => setCondition(c.id)}
                      className={cn(
                        'press rounded-[14px] border-[1.5px] px-3 py-2.5 text-left',
                        condition === c.id ? 'border-iris-500 bg-iris-50' : 'border-line bg-surface hover:border-line-strong',
                      )}
                    >
                      <span className="block text-[14px] font-semibold">{c.label}</span>
                      <span className="block text-[12px] leading-snug text-muted">{c.hint}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <Field label="Details" hint="Optional. Size, age, what is included, any flaws." count={{ value: description.length, max: LIMITS.description }}>
                <textarea
                  className="field min-h-[120px] resize-y"
                  value={description}
                  maxLength={LIMITS.description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Bought in 2023, serviced last month. Comes with a lock and bottle holder."
                />
              </Field>
            </div>
          </Block>

          <Block step="3" title="What do you want for it?" tone="apricot">
            <div className="flex flex-col gap-5" data-invalid={errors.wants ? 'true' : undefined}>
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[16px] bg-surface p-3.5 ring-1 ring-apricot-200">
                <span>
                  <span className="block text-[15px] font-semibold">Open to any offer</span>
                  <span className="block text-[13px] text-muted">Let people surprise you.</span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={openToAnything}
                  onChange={(e) => {
                    setOpenToAnything(e.target.checked)
                    setErrors((er) => ({ ...er, wants: undefined }))
                  }}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="relative h-7 w-12 shrink-0 rounded-full bg-line-strong transition-colors peer-checked:bg-apricot-500 peer-focus-visible:ring-2 peer-focus-visible:ring-iris-500 peer-focus-visible:ring-offset-2 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-300 after:ease-[var(--ease-spring)] peer-checked:after:translate-x-5"
                />
              </label>

              {!openToAnything && (
                <>
                  <Field label="I’d swap it for" error={errors.wants} count={{ value: wants.length, max: LIMITS.wants }}>
                    <textarea
                      className="field min-h-[84px] resize-none bg-surface"
                      value={wants}
                      maxLength={LIMITS.wants}
                      onChange={(e) => setWants(e.target.value)}
                      placeholder="e.g. A Kindle, or a pair of running shoes size 9"
                    />
                  </Field>
                  <fieldset>
                    <legend className="mb-1 text-[14px] font-semibold">Also happy with</legend>
                    <p className="mb-2 text-[13px] text-muted">Pick up to {LIMITS.wantCategories}. We use these to find you matches.</p>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((c) => {
                        const active = wantCategories.includes(c.id)
                        return (
                          <button
                            key={c.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleWant(c.id)}
                            className={cn(
                              'press inline-flex h-10 items-center gap-1.5 rounded-full border-[1.5px] px-3 text-[13px] font-semibold',
                              active ? 'border-apricot-500 bg-apricot-500 text-white' : 'border-apricot-200 bg-surface text-apricot-700 hover:border-apricot-300',
                            )}
                          >
                            {active && <CheckIcon size={14} weight="bold" />}
                            {c.short}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                </>
              )}
            </div>
          </Block>

          <Block step="4" title="Where are you?">
            <Field label="City" error={errors.city} hint="People nearby see your item first.">
              <select
                className="field select"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value)
                  setErrors((er) => ({ ...er, city: undefined }))
                }}
              >
                <option value="" disabled>
                  Choose a city
                </option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          </Block>
        </div>

        <div className="mt-6 hidden md:block">
          <SubmitButton saving={saving} progress={progress} editing={editing} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 pt-3 pb-[calc(12px+var(--safe-b))] backdrop-blur-xl md:hidden">
        <SubmitButton saving={saving} progress={progress} editing={editing} />
      </div>
    </form>
  )
}

function SubmitButton({ saving, progress, editing }: { saving: boolean; progress: number; editing: boolean }) {
  return (
    <Button type="submit" size="lg" block loading={saving} className="relative overflow-hidden">
      {saving && (
        <span
          className="absolute inset-y-0 left-0 bg-white/20 transition-[width] duration-300"
          style={{ width: `${Math.round(progress * 100)}%` }}
          aria-hidden="true"
        />
      )}
      <span className="relative">
        {saving ? (progress < 1 ? `Uploading ${Math.round(progress * 100)}%` : 'Saving…') : editing ? 'Save changes' : 'Publish item'}
      </span>
    </Button>
  )
}

function Block({
  step,
  title,
  note,
  tone = 'iris',
  children,
}: {
  step: string
  title: string
  note?: string
  tone?: 'iris' | 'apricot'
  children: ReactNode
}) {
  return (
    <section
      className={cn(
        'rounded-[26px] p-4 sm:p-6',
        tone === 'iris' ? 'bg-surface ring-1 ring-line' : 'bg-apricot-50 ring-1 ring-apricot-100',
      )}
    >
      <div className="mb-4 flex items-start gap-3">
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full font-display text-[14px] font-bold',
            tone === 'iris' ? 'bg-iris-100 text-iris-700' : 'bg-apricot-200 text-apricot-700',
          )}
        >
          {step}
        </span>
        <div>
          <h2 className="text-[19px] font-semibold">{title}</h2>
          {note && <p className="text-[13px] text-muted">{note}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}
