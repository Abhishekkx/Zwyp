import type { ComponentType } from 'react'
import { Navigate, Outlet, RouterProvider, ScrollRestoration, createBrowserRouter, useLocation } from 'react-router'
import { AuthProvider, useAuth } from '@/providers/AuthProvider'
import { ToastProvider } from '@/providers/ToastProvider'
import { TradesProvider } from '@/providers/TradesProvider'
import { SavedProvider } from '@/providers/SavedProvider'
import { AppShell, type RouteHandle } from '@/components/layout/AppShell'
import { RequireAuth } from '@/components/layout/RequireAuth'
import { PageSpinner } from '@/components/ui/Spinner'
import Explore from '@/pages/Explore'

const PUBLIC_WHEN_UNBOARDED = ['/welcome', '/login', '/signup', '/reset']

function OnboardingGate() {
  const { profile } = useAuth()
  const location = useLocation()
  if (profile && !profile.onboarded && !PUBLIC_WHEN_UNBOARDED.includes(location.pathname)) {
    return <Navigate to={`/welcome?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  }
  return <Outlet />
}

function Root() {
  return (
    <ToastProvider>
      <AuthProvider>
        <TradesProvider>
          <SavedProvider>
            <OnboardingGate />
            <ScrollRestoration />
          </SavedProvider>
        </TradesProvider>
      </AuthProvider>
    </ToastProvider>
  )
}

function page(loader: () => Promise<{ default: ComponentType }>, guarded = false) {
  return async () => {
    const { default: Page } = await loader()
    return {
      Component: guarded
        ? () => (
            <RequireAuth>
              <Page />
            </RequireAuth>
          )
        : Page,
    }
  }
}

const hideAll: RouteHandle = { hideTabs: true, hideTopOnMobile: true }

const router = createBrowserRouter([
  {
    element: <Root />,
    hydrateFallbackElement: <PageSpinner />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Explore /> },
          { path: 'item/:id', lazy: page(() => import('@/pages/ListingPage')), handle: hideAll },
          { path: 'item/:id/edit', lazy: page(() => import('@/pages/PostListing'), true), handle: { hideTabs: true } },
          { path: 'post', lazy: page(() => import('@/pages/PostListing'), true), handle: { hideTabs: true } },
          { path: 'matches', lazy: page(() => import('@/pages/Matches'), true) },
          { path: 'trades', lazy: page(() => import('@/pages/Trades'), true) },
          { path: 'trades/:id', lazy: page(() => import('@/pages/TradeRoom'), true), handle: hideAll },
          { path: 'me', lazy: page(() => import('@/pages/Profile').then((m) => ({ default: m.MyProfile })), true) },
          { path: 'me/edit', lazy: page(() => import('@/pages/EditProfile'), true), handle: { hideTabs: true } },
          { path: 'u/:uid', lazy: page(() => import('@/pages/Profile').then((m) => ({ default: m.PublicProfile }))) },
          { path: '*', lazy: page(() => import('@/pages/NotFound')) },
        ],
      },
      { path: 'login', lazy: page(() => import('@/pages/auth/Login')) },
      { path: 'signup', lazy: page(() => import('@/pages/auth/Signup')) },
      { path: 'reset', lazy: page(() => import('@/pages/auth/ResetPassword')) },
      {
        path: 'welcome',
        lazy: async () => {
          const { default: Welcome } = await import('@/pages/Welcome')
          return {
            Component: () => (
              <RequireAuth allowUnboarded>
                <Welcome />
              </RequireAuth>
            ),
          }
        },
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
