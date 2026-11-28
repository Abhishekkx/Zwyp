import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '@/providers/AuthProvider'
import { AuthLayout, GoogleMark, OrDivider } from '@/components/layout/AuthLayout'
import { safeNext } from '@/components/layout/RequireAuth'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { PasswordInput } from '@/pages/auth/PasswordInput'
import { authErrorMessage } from '@/lib/format'

type Errors = Partial<Record<'name' | 'email' | 'password', string>>

export default function Signup() {
  const { user, ready, signUp, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const welcome = `/welcome?next=${encodeURIComponent(next)}`
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'email' | 'google' | null>(null)

  if (ready && user && !busy) return <Navigate to={welcome} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const found: Errors = {}
    if (name.trim().length < 2) found.name = 'Tell us what to call you.'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = 'Enter a valid email address.'
    if (password.length < 6) found.password = 'Use at least 6 characters.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy('email')
    try {
      await signUp(name, email, password)
      navigate(welcome, { replace: true, viewTransition: true })
    } catch (err) {
      setError(authErrorMessage(err) || null)
      setBusy(null)
    }
  }

  const google = async () => {
    setError(null)
    setBusy('google')
    try {
      await signInWithGoogle()
      navigate(welcome, { replace: true, viewTransition: true })
    } catch (err) {
      setError(authErrorMessage(err) || null)
      setBusy(null)
    }
  }

  return (
    <AuthLayout
      title="Join Zwyp"
      subtitle="Free, and it takes a minute. Then post what you have."
      footer={
        <>
          Already have an account?{' '}
          <Link to={`/login?next=${encodeURIComponent(next)}`} viewTransition className="font-semibold text-iris-700 underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <Button variant="secondary" size="lg" block onClick={google} loading={busy === 'google'} disabled={busy !== null} icon={<GoogleMark />}>
        Sign up with Google
      </Button>
      <OrDivider />
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Your name" error={errors.name}>
          <input className="field" autoComplete="name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className="field" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" error={errors.password} hint="At least 6 characters.">
          <PasswordInput value={password} onChange={setPassword} autoComplete="new-password" />
        </Field>
        {error && (
          <p role="alert" className="rounded-[14px] bg-rose-100 px-3.5 py-2.5 text-[14px] font-medium text-rose-600">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" block loading={busy === 'email'} disabled={busy !== null}>
          Create account
        </Button>
        <p className="text-center text-[12.5px] text-muted">
          By joining you agree to swap honestly and meet safely.
        </p>
      </form>
    </AuthLayout>
  )
}
