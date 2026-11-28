import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { CATEGORY_BY_ID, PAGE_SIZE } from '@/lib/constants'
import { buildKeywords, buildWantKeywords, primarySearchToken } from '@/lib/keywords'
import { deleteFiles } from '@/services/storage'
import type { CategoryId, Listing, ListingDraft, ListingImage, ListingStatus, Person } from '@/types'

const listingsCol = () => collection(db, 'listings')

export function toListing(snap: DocumentSnapshot<DocumentData>): Listing {
  return { id: snap.id, ...(snap.data() as Omit<Listing, 'id'>) }
}

export function newListingId(): string {
  return doc(listingsCol()).id
}

function searchable(draft: ListingDraft) {
  return {
    keywords: buildKeywords({
      title: draft.title,
      description: draft.description,
      category: CATEGORY_BY_ID[draft.category].label,
    }),
    wantKeywords: draft.openToAnything ? [] : buildWantKeywords(draft.wants),
  }
}

function clean(draft: ListingDraft): ListingDraft {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    wants: draft.wants.trim(),
    city: draft.city.trim(),
  }
}

export async function createListing(id: string, ownerId: string, owner: Person, draft: ListingDraft, images: ListingImage[]) {
  const data = clean(draft)
  await setDoc(doc(db, 'listings', id), {
    ...data,
    ...searchable(data),
    ownerId,
    owner,
    images,
    status: 'active' satisfies ListingStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateListing(id: string, draft: ListingDraft, images: ListingImage[]) {
  const data = clean(draft)
  await updateDoc(doc(db, 'listings', id), {
    ...data,
    ...searchable(data),
    images,
    updatedAt: serverTimestamp(),
  })
}

export async function setListingStatus(id: string, status: ListingStatus) {
  await updateDoc(doc(db, 'listings', id), { status, updatedAt: serverTimestamp() })
}

export async function deleteListing(listing: Listing) {
  const pending = await getDocs(
    query(
      collection(db, 'offers'),
      where('listingId', '==', listing.id),
      where('ownerId', '==', listing.ownerId),
      where('status', '==', 'pending'),
    ),
  )
  const batch = writeBatch(db)
  pending.forEach((offer) =>
    batch.update(offer.ref, { status: 'declined', updatedAt: serverTimestamp(), updatedBy: listing.ownerId }),
  )
  batch.delete(doc(db, 'listings', listing.id))
  await batch.commit()
  await deleteFiles(listing.images.flatMap((img) => [img.path, img.thumbPath]))
}

export async function getListing(id: string): Promise<Listing | null> {
  const snap = await getDoc(doc(db, 'listings', id))
  return snap.exists() ? toListing(snap) : null
}

export function watchListing(id: string, onChange: (listing: Listing | null) => void, onError?: (e: Error) => void) {
  return onSnapshot(
    doc(db, 'listings', id),
    (snap) => onChange(snap.exists() ? toListing(snap) : null),
    onError,
  )
}

export interface FeedFilters {
  category?: CategoryId | null
  city?: string | null
  search?: string | null
}

export interface FeedPage {
  items: Listing[]
  cursor: QueryDocumentSnapshot<DocumentData> | null
  hasMore: boolean
}

export async function fetchFeed(filters: FeedFilters, cursor: QueryDocumentSnapshot<DocumentData> | null = null): Promise<FeedPage> {
  const constraints: QueryConstraint[] = [where('status', '==', 'active')]
  if (filters.category) constraints.push(where('category', '==', filters.category))
  if (filters.city) constraints.push(where('city', '==', filters.city))
  const token = filters.search ? primarySearchToken(filters.search) : null
  if (token) constraints.push(where('keywords', 'array-contains', token))
  constraints.push(orderBy('createdAt', 'desc'))
  if (cursor) constraints.push(startAfter(cursor))
  constraints.push(limit(PAGE_SIZE))

  const snap = await getDocs(query(listingsCol(), ...constraints))
  return {
    items: snap.docs.map(toListing),
    cursor: snap.docs.at(-1) ?? null,
    hasMore: snap.docs.length === PAGE_SIZE,
  }
}

export async function fetchUserListings(uid: string): Promise<Listing[]> {
  const snap = await getDocs(query(listingsCol(), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(100)))
  return snap.docs.map(toListing)
}

export function watchUserListings(uid: string, onChange: (listings: Listing[]) => void, onError?: (e: Error) => void) {
  return onSnapshot(
    query(listingsCol(), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(100)),
    (snap) => onChange(snap.docs.map(toListing)),
    onError,
  )
}

export async function fetchSimilar(listing: Listing): Promise<Listing[]> {
  const snap = await getDocs(
    query(
      listingsCol(),
      where('status', '==', 'active'),
      where('category', '==', listing.category),
      orderBy('createdAt', 'desc'),
      limit(9),
    ),
  )
  return snap.docs.map(toListing).filter((l) => l.id !== listing.id).slice(0, 8)
}

export async function fetchListingsByIds(ids: string[]): Promise<Listing[]> {
  const chunks: string[][] = []
  for (let i = 0; i < ids.length; i += 30) chunks.push(ids.slice(i, i + 30))
  const results = await Promise.all(
    chunks.map((chunk) => getDocs(query(listingsCol(), where(documentId(), 'in', chunk)))),
  )
  const byId = new Map(results.flatMap((snap) => snap.docs.map((d) => [d.id, toListing(d)] as const)))
  return ids.map((id) => byId.get(id)).filter((l): l is Listing => Boolean(l))
}

export interface Match {
  listing: Listing
  forItem: Listing
  twoWay: boolean
}

export async function fetchMatches(uid: string, mine: Listing[]): Promise<Match[]> {
  const active = mine.filter((l) => l.status === 'active')
  if (active.length === 0) return []

  const wantCategories = [...new Set(active.flatMap((l) => l.wantCategories))].slice(0, 10)
  const wantKeywords = [...new Set(active.flatMap((l) => l.wantKeywords))].slice(0, 30)

  const queries = []
  if (wantCategories.length) {
    queries.push(
      getDocs(
        query(
          listingsCol(),
          where('status', '==', 'active'),
          where('category', 'in', wantCategories),
          orderBy('createdAt', 'desc'),
          limit(60),
        ),
      ),
    )
  }
  if (wantKeywords.length) {
    queries.push(
      getDocs(
        query(
          listingsCol(),
          where('status', '==', 'active'),
          where('keywords', 'array-contains-any', wantKeywords),
          orderBy('createdAt', 'desc'),
          limit(60),
        ),
      ),
    )
  }
  if (queries.length === 0) return []

  const snaps = await Promise.all(queries)
  const candidates = new Map<string, Listing>()
  snaps.forEach((snap) => snap.docs.forEach((d) => candidates.set(d.id, toListing(d))))

  const matches: Match[] = []
  candidates.forEach((theirs) => {
    if (theirs.ownerId === uid) return
    let best: Match | null = null
    for (const item of active) {
      const iWantIt =
        item.wantCategories.includes(theirs.category) || item.wantKeywords.some((k) => theirs.keywords.includes(k))
      if (!iWantIt) continue
      const theyWantMine =
        theirs.openToAnything ||
        theirs.wantCategories.includes(item.category) ||
        theirs.wantKeywords.some((k) => item.keywords.includes(k))
      if (!best || (theyWantMine && !best.twoWay)) best = { listing: theirs, forItem: item, twoWay: theyWantMine }
    }
    if (best) matches.push(best)
  })

  return matches.sort((a, b) => Number(b.twoWay) - Number(a.twoWay))
}
