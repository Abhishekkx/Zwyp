import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { isFirebaseConfigured } from '@/lib/firebase'
import Setup from '@/pages/Setup'
import './index.css'

const App = lazy(() => import('@/App'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isFirebaseConfigured ? (
      <Suspense fallback={null}>
        <App />
      </Suspense>
    ) : (
      <Setup />
    )}
  </StrictMode>,
)
