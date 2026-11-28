import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { ProfileForm } from '@/components/ProfileForm'
import { safeNext } from '@/components/layout/RequireAuth'
import { Logo } from '@/components/ui/Logo'
import { PageSpinner } from '@/components/ui/Spinner'
import { firstName } from '@/lib/format'

export default function Welcome() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))

  if (!profile) return <PageSpinner />
  if (profile.onboarded) return <Navigate to={next} replace />

  return (
    <div className="min-h-dvh bg-[radial-gradient(70%_40%_at_50%_0%,#ebe4ff_0%,transparent_70%)] px-4 pt-[calc(20px+var(--safe-t))] pb-10">
      <div className="mx-auto w-full max-w-[460px]">
        <Logo />
        <div className="mt-10 animate-rise">
          <h1 className="text-[32px] font-semibold">Nice to meet you{profile.name ? `, ${firstName(profile.name)}` : ''}.</h1>
          <p className="mt-2 text-[15px] text-muted">Two quick things so people know who they’re swapping with.</p>
        </div>
        <div className="mt-8 rounded-[28px] bg-surface p-5 shadow-soft ring-1 ring-line sm:p-7">
          <ProfileForm
            profile={profile}
            submitLabel="Start swapping"
            onSaved={() => {
              toast.success('You’re all set')
              navigate(next, { replace: true, viewTransition: true })
            }}
          />
        </div>
      </div>
    </div>
  )
}
