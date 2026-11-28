import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import { isUnread, watchMyOffers } from '@/services/offers'
import type { Offer } from '@/types'

interface TradesContextValue {
  offers: Offer[]
  loading: boolean
  error: boolean
  unread: number
}

const TradesContext = createContext<TradesContextValue>({ offers: [], loading: true, error: false, unread: 0 })

export function TradesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    setOffers([])
    setError(false)
    if (!user) {
      setLoading(false)
      return
    }
    setLoading(true)
    return watchMyOffers(
      user.uid,
      (list) => {
        setOffers(list)
        setLoading(false)
      },
      () => {
        setError(true)
        setLoading(false)
      },
    )
  }, [user])

  const value = useMemo(
    () => ({ offers, loading, error, unread: user ? offers.filter((o) => isUnread(o, user.uid)).length : 0 }),
    [offers, loading, error, user],
  )

  return <TradesContext.Provider value={value}>{children}</TradesContext.Provider>
}

export const useTrades = () => useContext(TradesContext)
