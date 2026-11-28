import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '@/providers/AuthProvider'
import { AuthLayout, GoogleMark, OrDivider } from '@/components/layout/AuthLayout'
import { safeNext } from '@/components/layout/RequireAuth'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { PasswordInput } from '@/pages/auth/PasswordInput'
import { authErrorMessage } from '@/lib/format'

export default function Login() {
  const { user, ready, signIn, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'email' | 'google' | null>(null)

  if (ready && user) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password) return setError('Enter your email and password.')
    setBusy('email')
    try {
      await signIn(email, password)
      navigate(next, { replace: true, viewTransition: true })
    } catch (err) {
      setError(authErrorMessage(err) || null)
    } finally {
      setBusy(null)
    }
  }

  const google = async () => {
    setError(null)
    setBusy('google')
    try {
      await signInWithGoogle()
      navigate(next, { replace: true, viewTransition: true })
    } catch (err) {
      setError(authErrorMessage(err) || null)
    } finally {
      setBusy(null)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your offers and pick up where you left off."
      footer={
        <>
          New to Zwyp?{' '}
          <Link to={`/signup?next=${encodeURIComponent(next)}`} viewTransition className="font-semibold text-iris-700 underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Button variant="secondary" size="lg" block onClick={google} loading={busy === 'google'} disabled={busy !== null} icon={<GoogleMark />}>
        Continue with Google
      </Button>
      <OrDivider />
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Email">
          <input className="field" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        <div className="-mt-1 flex justify-end">
          <Link to="/reset" viewTransition className="rounded-md text-[14px] font-semibold text-iris-700 underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>
        {error && (
          <p role="alert" className="rounded-[14px] bg-rose-100 px-3.5 py-2.5 text-[14px] font-medium text-rose-600">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" block loading={busy === 'email'} disabled={busy !== null}>
          Log in
        </Button>
      </form>
    </AuthLayout>
  )
}
