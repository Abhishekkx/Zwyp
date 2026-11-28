import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react'
import { useAuth } from '@/providers/AuthProvider'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { authErrorMessage } from '@/lib/format'

export default function ResetPassword() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    setBusy(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (err) {
      const message = authErrorMessage(err)
      if (message === 'That email and password do not match.') setSent(true)
      else setError(message || null)
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <AuthLayout title="Check your inbox" subtitle={`If an account exists for ${email.trim()}, a reset link is on its way.`}>
        <div className="flex items-center gap-3 rounded-[18px] bg-iris-50 p-4 text-[14px] text-iris-800">
          <EnvelopeSimpleIcon size={24} weight="duotone" className="shrink-0" />
          The link expires in an hour. Look in spam if it does not show up.
        </div>
        <ButtonLink to="/login" size="lg" block className="mt-6">
          Back to log in
        </ButtonLink>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We’ll email you a link to set a new one."
      footer={
        <Link to="/login" viewTransition className="font-semibold text-iris-700 underline-offset-4 hover:underline">
          Back to log in
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Email" error={error}>
          <input className="field" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Button type="submit" size="lg" block loading={busy}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}
