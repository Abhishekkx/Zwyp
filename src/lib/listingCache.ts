import type { Listing } from '@/types'

const cache = new Map<string, Listing>()

export function rememberListings(listings: Listing[]) {
  for (const listing of listings) cache.set(listing.id, listing)
  if (cache.size > 400) {
    const overflow = cache.size - 400
    let i = 0
    for (const key of cache.keys()) {
      if (i++ >= overflow) break
      cache.delete(key)
    }
  }
}

export function cachedListing(id: string | undefined): Listing | null {
  return id ? (cache.get(id) ?? null) : null
}
