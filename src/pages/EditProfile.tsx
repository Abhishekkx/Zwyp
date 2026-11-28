import { useNavigate } from 'react-router'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { ProfileForm } from '@/components/ProfileForm'
import { IconButton } from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'

export default function EditProfile() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  if (!profile) return <PageSpinner />

  return (
    <div className="wrap pb-tab max-w-[560px] pt-3 md:pt-8">
      <div className="mb-6 flex items-center gap-2">
        <IconButton label="Go back" onClick={() => navigate(-1)} className="-ml-2">
          <ArrowLeftIcon size={20} weight="bold" />
        </IconButton>
        <h1 className="text-[28px] font-semibold md:text-[34px]">Edit profile</h1>
      </div>
      <div className="rounded-[28px] bg-surface p-5 ring-1 ring-line sm:p-7">
        <ProfileForm
          profile={profile}
          submitLabel="Save profile"
          onSaved={() => {
            toast.success('Profile saved')
            navigate('/me', { replace: true, viewTransition: true })
          }}
        />
      </div>
    </div>
  )
}
