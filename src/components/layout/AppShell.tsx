import { Outlet, useMatches } from 'react-router'
import { TopBar } from '@/components/layout/TopBar'
import { TabBar } from '@/components/layout/TabBar'

export interface RouteHandle {
  hideTabs?: boolean
  hideTopOnMobile?: boolean
}

export function AppShell() {
  const matches = useMatches()
  const handle = matches.reduce<RouteHandle>((acc, m) => ({ ...acc, ...((m.handle as RouteHandle) ?? {}) }), {})

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar hideOnMobile={handle.hideTopOnMobile} />
      <main className="flex-1">
        <Outlet />
      </main>
      {!handle.hideTabs && <TabBar />}
    </div>
  )
}
