import { useCallback, useEffect, useRef, useState } from 'react'
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore'
import { fetchFeed, type FeedFilters } from '@/services/listings'
import { rememberListings } from '@/lib/listingCache'
import type { Listing } from '@/types'

export function useFeed(filters: FeedFilters) {
  const [items, setItems] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cursor = useRef<QueryDocumentSnapshot<DocumentData> | null>(null)
  const generation = useRef(0)
  const key = JSON.stringify(filters)

  useEffect(() => {
    const run = ++generation.current
    setLoading(true)
    setError(null)
    fetchFeed(JSON.parse(key) as FeedFilters)
      .then((page) => {
        if (run !== generation.current) return
        rememberListings(page.items)
        setItems(page.items)
        setHasMore(page.hasMore)
        cursor.current = page.cursor
      })
      .catch((e: Error) => run === generation.current && setError(e.message))
      .finally(() => run === generation.current && setLoading(false))
  }, [key])

  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore || !cursor.current) return
    const run = generation.current
    setLoadingMore(true)
    fetchFeed(JSON.parse(key) as FeedFilters, cursor.current)
      .then((page) => {
        if (run !== generation.current) return
        rememberListings(page.items)
        setItems((list) => [...list, ...page.items.filter((i) => !list.some((x) => x.id === i.id))])
        setHasMore(page.hasMore)
        cursor.current = page.cursor
      })
      .catch(() => run === generation.current && setHasMore(false))
      .finally(() => setLoadingMore(false))
  }, [key, loadingMore, hasMore])

  return { items, loading, loadingMore, hasMore, error, loadMore }
}
