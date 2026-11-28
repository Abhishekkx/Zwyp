import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { setSaved, watchSavedIds } from '@/services/users'

interface SavedContextValue {
  ids: string[]
  isSaved: (id: string) => boolean
  toggle: (id: string) => void
}

const SavedContext = createContext<SavedContextValue>({ ids: [], isSaved: () => false, toggle: () => {} })

export function SavedProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [ids, setIds] = useState<string[]>([])

  useEffect(() => {
    setIds([])
    if (!user) return
    return watchSavedIds(user.uid, setIds)
  }, [user])

  const toggle = useCallback(
    (id: string) => {
      if (!user) {
        navigate(`/login?next=${encodeURIComponent(location.pathname)}`, { viewTransition: true })
        return
      }
      const next = !ids.includes(id)
      setIds((list) => (next ? [id, ...list] : list.filter((x) => x !== id)))
      setSaved(user.uid, id, next).then(
        () => next && toast.success('Saved to your list'),
        () => {
          setIds((list) => (next ? list.filter((x) => x !== id) : [id, ...list]))
          toast.error('Could not update your saved list.')
        },
      )
    },
    [user, ids, navigate, toast],
  )

  const value = useMemo(() => ({ ids, isSaved: (id: string) => ids.includes(id), toggle }), [ids, toggle])

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
}

export const useSaved = () => useContext(SavedContext)
