import { useRef, useState, type FormEvent } from 'react'
import { CameraIcon } from '@phosphor-icons/react'
import { useToast } from '@/providers/ToastProvider'
import { saveProfile } from '@/services/users'
import { uploadAvatar } from '@/services/cloudinary'
import { compressAvatar } from '@/lib/image'
import { CITIES, LIMITS } from '@/lib/constants'
import { errorMessage } from '@/lib/format'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import type { UserProfile } from '@/types'

interface ProfileFormProps {
  profile: UserProfile
  submitLabel: string
  onSaved: () => void
}

export function ProfileForm({ profile, submitLabel, onSaved }: ProfileFormProps) {
  const toast = useToast()
  const fileInput = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(profile.name)
  const [city, setCity] = useState(profile.city)
  const [bio, setBio] = useState(profile.bio)
  const [avatar, setAvatar] = useState<{ blob: Blob; preview: string } | null>(null)
  const [errors, setErrors] = useState<{ name?: string; city?: string }>({})
  const [saving, setSaving] = useState(false)

  const pickAvatar = async (file: File | undefined) => {
    if (!file) return
    try {
      const blob = await compressAvatar(file)
      setAvatar({ blob, preview: URL.createObjectURL(blob) })
    } catch (e) {
      toast.error(errorMessage(e, 'Could not use that photo.'))
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (name.trim().length < 2) next.name = 'Use at least 2 characters.'
    if (!city) next.city = 'Choose your city.'
    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    try {
      let photoURL = profile.photoURL
      let photoPath = profile.photoPath
      if (avatar) {
        const uploaded = await uploadAvatar(profile.uid, avatar.blob)
        photoURL = uploaded.url
        photoPath = uploaded.path
      }
      await saveProfile(profile, { name, city, bio, photoURL, photoPath })
      onSaved()
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save your profile.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="press group relative rounded-full"
          aria-label="Change profile photo"
        >
          <Avatar name={name || profile.name} src={avatar?.preview ?? profile.photoURL} size={84} className="ring-4 ring-iris-50" />
          <span className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full bg-ink text-white ring-[3px] ring-surface">
            <CameraIcon size={16} weight="bold" />
          </span>
        </button>
        <div className="text-[14px] text-muted">
          <p className="font-semibold text-ink">Profile photo</p>
          A clear face helps people trust the swap.
        </div>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => pickAvatar(e.target.files?.[0])} />
      </div>

      <Field label="Your name" error={errors.name} count={{ value: name.length, max: LIMITS.name }}>
        <input className="field" value={name} maxLength={LIMITS.name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
      </Field>

      <Field label="City" error={errors.city} hint="Used to show you items nearby.">
        <select className="field select" value={city} onChange={(e) => setCity(e.target.value)}>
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

      <Field label="About you" hint="Optional. What you usually swap, when you’re free to meet." count={{ value: bio.length, max: LIMITS.bio }}>
        <textarea
          className="field min-h-[96px] resize-none"
          value={bio}
          maxLength={LIMITS.bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Weekend swapper. Mostly books and board games."
        />
      </Field>

      <Button type="submit" size="lg" block loading={saving}>
        {submitLabel}
      </Button>
    </form>
  )
}
