import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '@/providers/AuthProvider'
import { PageSpinner } from '@/components/ui/Spinner'

export function RequireAuth({ children, allowUnboarded }: { children: ReactNode; allowUnboarded?: boolean }) {
  const { user, profile, ready } = useAuth()
  const location = useLocation()
  const here = encodeURIComponent(location.pathname + location.search)

  if (!ready) return <PageSpinner />
  if (!user) return <Navigate to={`/login?next=${here}`} replace />
  if (!allowUnboarded && profile && !profile.onboarded) return <Navigate to={`/welcome?next=${here}`} replace />
  return <>{children}</>
}

export function safeNext(raw: string | null, fallback = '/'): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return fallback
  return raw
}
